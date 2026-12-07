import { test, expect } from '@playwright/test';
import { chromium, firefox, webkit, type BrowserType } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

type ProbeResult = {
  userAgent: string;
  secureContext: boolean;
  indexedDb: {
    supported: boolean;
    writeRead: boolean;
    existingValueFound: boolean;
    survivesReload: boolean;
  };
  opfs: {
    supported: boolean;
    writeRead: boolean;
    existingValueFound: boolean;
    survivesReload: boolean;
  };
  persistentStorage: { supported: boolean; granted: boolean | null };
  quota: { supported: boolean; quotaBytes: number | null; usageBytes: number | null };
  saveFilePicker: { supported: boolean };
  isolatedProfile: { storageWorks: boolean; caveat: string };
};

async function runProbe(page: import('@playwright/test').Page) {
  return page.evaluate(async () => {
    const result = {
      userAgent: navigator.userAgent,
      secureContext: window.isSecureContext,
      indexedDb: {
        supported: typeof indexedDB !== 'undefined',
        writeRead: false,
        existingValueFound: false,
        survivesReload: false,
      },
      opfs: {
        supported: typeof navigator.storage?.getDirectory === 'function',
        writeRead: false,
        existingValueFound: false,
        survivesReload: false,
      },
      persistentStorage: {
        supported: typeof navigator.storage?.persist === 'function',
        granted: null as boolean | null,
      },
      quota: {
        supported: typeof navigator.storage?.estimate === 'function',
        quotaBytes: null as number | null,
        usageBytes: null as number | null,
      },
      saveFilePicker: {
        supported:
          typeof (window as Window & { showSaveFilePicker?: unknown }).showSaveFilePicker ===
          'function',
      },
      isolatedProfile: {
        storageWorks: false,
        caveat: 'A separate browser profile is not proof of private/incognito-mode behaviour.',
      },
    };
    const dbName = 'zd-quarantine-feasibility';
    const value = 'indexeddb-probe-value';
    const openDb = () =>
      new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('probe');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    if (result.indexedDb.supported) {
      try {
        const db = await openDb();
        const existing = await new Promise<unknown>((resolve, reject) => {
          const tx = db.transaction('probe', 'readonly');
          const req = tx.objectStore('probe').get('value');
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        result.indexedDb.existingValueFound = existing === value;
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction('probe', 'readwrite');
          tx.objectStore('probe').put(value, 'value');
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        const read = await new Promise<unknown>((resolve, reject) => {
          const tx = db.transaction('probe', 'readonly');
          const req = tx.objectStore('probe').get('value');
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        result.indexedDb.writeRead = read === value;
        db.close();
      } catch {
        /* capability is recorded as unavailable on failure */
      }
    }
    if (result.opfs.supported) {
      try {
        const opfsResult = await Promise.race([
          (async () => {
            const root = await navigator.storage.getDirectory();
            const handle = await root.getFileHandle('zd-quarantine-feasibility.txt', {
              create: true,
            });
            const existing = (await (await handle.getFile()).text()) === 'opfs-probe-value';
            const writable = await handle.createWritable();
            await writable.write('opfs-probe-value');
            await writable.close();
            return {
              existingValueFound: existing,
              writeRead: (await (await handle.getFile()).text()) === 'opfs-probe-value',
            };
          })(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
        ]);
        if (opfsResult) {
          result.opfs.existingValueFound = opfsResult.existingValueFound;
          result.opfs.writeRead = opfsResult.writeRead;
        }
      } catch {
        /* quota/private-mode/provider errors are recorded as failure */
      }
    }
    if (result.persistentStorage.supported) {
      try {
        result.persistentStorage.granted = await Promise.race([
          navigator.storage.persist(),
          new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 5000)),
        ]);
      } catch {
        result.persistentStorage.granted = false;
      }
    }
    if (result.quota.supported) {
      try {
        const estimate = await navigator.storage.estimate();
        result.quota.quotaBytes = estimate.quota ?? null;
        result.quota.usageBytes = estimate.usage ?? null;
      } catch {
        /* not available */
      }
    }
    return result;
  });
}

const projects: Record<string, { type: BrowserType; channel?: string }> = {
  chromium: { type: chromium },
  firefox: { type: firefox },
  webkit: { type: webkit },
  chrome: { type: chromium, channel: 'chrome' },
  edge: { type: chromium, channel: 'msedge' },
};

test('records browser storage and file-system capabilities across reload and browser restart', async ({}, testInfo) => {
  testInfo.setTimeout(180_000);
  const project = projects[testInfo.project.name];
  if (!project) throw new Error(`Unknown probe project: ${testInfo.project.name}`);
  const profileDir = testInfo.outputPath('persistent-profile');
  await mkdir(profileDir, { recursive: true });
  const contextOptions = project.channel
    ? { channel: project.channel, headless: true }
    : { headless: true };
  let context = await project.type.launchPersistentContext(profileDir, contextOptions);
  let page = context.pages()[0] ?? (await context.newPage());
  await page.goto('http://127.0.0.1:4177/');
  const initial = await runProbe(page);
  await page.reload();
  const afterReload = await runProbe(page);
  initial.indexedDb.survivesReload = afterReload.indexedDb.existingValueFound;
  initial.opfs.survivesReload = afterReload.opfs.existingValueFound;
  await context.close();

  context = await project.type.launchPersistentContext(profileDir, contextOptions);
  page = context.pages()[0] ?? (await context.newPage());
  await page.goto('http://127.0.0.1:4177/');
  const afterRestart = await runProbe(page);
  initial.indexedDb.survivesReload =
    initial.indexedDb.survivesReload && afterRestart.indexedDb.existingValueFound;
  initial.opfs.survivesReload = initial.opfs.survivesReload && afterRestart.opfs.existingValueFound;

  const privateContext = await project.type.launchPersistentContext(
    testInfo.outputPath('ephemeral-profile'),
    contextOptions,
  );
  const privatePage = privateContext.pages()[0] ?? (await privateContext.newPage());
  await privatePage.goto('http://127.0.0.1:4177/');
  const ephemeral = await runProbe(privatePage);
  initial.isolatedProfile.storageWorks = ephemeral.indexedDb.writeRead;
  await privateContext.close();
  await context.close();

  await mkdir('quarantine-feasibility-results', { recursive: true });
  await writeFile(
    `quarantine-feasibility-results/${testInfo.project.name}.json`,
    JSON.stringify(
      {
        project: testInfo.project.name,
        testedAt: new Date().toISOString(),
        result: initial,
      },
      null,
      2,
    ),
  );

  await testInfo.attach(`${testInfo.project.name}-capability-result.json`, {
    contentType: 'application/json',
    body: Buffer.from(JSON.stringify(initial, null, 2)),
  });
  expect(initial.secureContext).toBe(true);
  expect(initial.indexedDb.writeRead).toBe(true);
  expect(initial.indexedDb.survivesReload).toBe(true);
});
