import { test } from '@playwright/test';
import { chromium, firefox, webkit, type BrowserType } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

type ProbeResult = {
  userAgent: string;
  secureContext: boolean;
  indexedDb: { supported: boolean; writeRead: boolean; survivesReload: boolean };
  opfs: { supported: boolean; writeRead: boolean; survivesReload: boolean };
  persistentStorage: { supported: boolean; granted: boolean | null };
  quota: { supported: boolean; quotaBytes: number | null; usageBytes: number | null };
  saveFilePicker: { supported: boolean };
  privateContext: { isolatedProfileStorageWorks: boolean; caveat: string };
};

async function runProbe(page: import('@playwright/test').Page) {
  return page.evaluate(async () => {
    const result = {
      userAgent: navigator.userAgent,
      secureContext: window.isSecureContext,
      indexedDb: { supported: typeof indexedDB !== 'undefined', writeRead: false, survivesReload: false },
      opfs: { supported: typeof navigator.storage?.getDirectory === 'function', writeRead: false, survivesReload: false },
      persistentStorage: { supported: typeof navigator.storage?.persist === 'function', granted: null as boolean | null },
      quota: { supported: typeof navigator.storage?.estimate === 'function', quotaBytes: null as number | null, usageBytes: null as number | null },
      saveFilePicker: { supported: typeof (window as Window & { showSaveFilePicker?: unknown }).showSaveFilePicker === 'function' },
      privateContext: { isolatedProfileStorageWorks: false, caveat: 'A separate ephemeral browser context is not proof of private/incognito-mode behaviour.' },
    };
    const dbName = 'zd-quarantine-feasibility';
    const value = 'indexeddb-probe-value';
    const openDb = () => new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('probe');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (result.indexedDb.supported) {
      try {
        const db = await openDb();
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
      } catch { /* capability is recorded as unavailable on failure */ }
    }
    if (result.opfs.supported) {
      try {
        const root = await navigator.storage.getDirectory();
        const handle = await root.getFileHandle('zd-quarantine-feasibility.txt', { create: true });
        const writable = await handle.createWritable();
        await writable.write('opfs-probe-value');
        await writable.close();
        result.opfs.writeRead = (await (await handle.getFile()).text()) === 'opfs-probe-value';
      } catch { /* quota/private-mode/provider errors are recorded as failure */ }
    }
    if (result.persistentStorage.supported) {
      try { result.persistentStorage.granted = await navigator.storage.persist(); }
      catch { result.persistentStorage.granted = false; }
    }
    if (result.quota.supported) {
      try {
        const estimate = await navigator.storage.estimate();
        result.quota.quotaBytes = estimate.quota ?? null;
        result.quota.usageBytes = estimate.usage ?? null;
      } catch { /* not available */ }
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
  const project = projects[testInfo.project.name];
  if (!project) throw new Error(`Unknown probe project: ${testInfo.project.name}`);
  const profileDir = testInfo.outputPath('persistent-profile');
  await mkdir(profileDir, { recursive: true });
  const contextOptions = project.channel ? { channel: project.channel, headless: true } : { headless: true };
  let context = await project.type.launchPersistentContext(profileDir, contextOptions);
  let page = context.pages()[0] ?? await context.newPage();
  await page.goto('http://127.0.0.1:4177/');
  const initial = await runProbe(page);
  await page.reload();
  const afterReload = await runProbe(page);
  initial.indexedDb.survivesReload = afterReload.indexedDb.writeRead;
  initial.opfs.survivesReload = afterReload.opfs.writeRead;
  await context.close();

  context = await project.type.launchPersistentContext(profileDir, contextOptions);
  page = context.pages()[0] ?? await context.newPage();
  await page.goto('http://127.0.0.1:4177/');
  const afterRestart = await runProbe(page);
  initial.indexedDb.survivesReload = initial.indexedDb.survivesReload && afterRestart.indexedDb.writeRead;
  initial.opfs.survivesReload = initial.opfs.survivesReload && afterRestart.opfs.writeRead;

  const privateContext = await project.type.launchPersistentContext(testInfo.outputPath('ephemeral-profile'), contextOptions);
  const privatePage = privateContext.pages()[0] ?? await privateContext.newPage();
  await privatePage.goto('http://127.0.0.1:4177/');
  const ephemeral = await runProbe(privatePage);
  initial.privateContext.isolatedProfileStorageWorks = ephemeral.indexedDb.writeRead;
  await privateContext.close();
  await context.close();

  await mkdir('quarantine-feasibility-results', { recursive: true });
  await writeFile(
    `quarantine-feasibility-results/${testInfo.project.name}.json`,
    JSON.stringify({ project: testInfo.project.name, testedAt: new Date().toISOString(), result: initial }, null, 2),
  );

  testInfo.attachments.push({
    name: `${testInfo.project.name}-capability-result`,
    contentType: 'application/json',
    body: Buffer.from(JSON.stringify(initial, null, 2)),
  });
  test.expect(initial.secureContext).toBe(true);
  test.expect(initial.indexedDb.writeRead).toBe(true);
  test.expect(initial.indexedDb.survivesReload).toBe(true);
});
