const base = 'http://127.0.0.1:4444';
const request = async (path, method = 'GET', body) => {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.value?.error) {
    throw new Error(`Safari WebDriver ${method} ${path} failed: ${JSON.stringify(payload)}`);
  }
  return payload.value ?? payload;
};
const asyncScript = async (sessionId, script) => {
  const value = await request(`/session/${sessionId}/execute/async`, 'POST', {
    script: `const done = arguments[arguments.length - 1]; (async () => { try { done(await (async () => { ${script} })()); } catch (error) { done({ error: String(error) }); } })();`,
    args: [],
  });
  return value;
};

let sessionId;
try {
  const created = await request('/session', 'POST', {
    capabilities: { alwaysMatch: { browserName: 'safari' } },
  });
  sessionId = created.sessionId;
  if (!sessionId) throw new Error(`Safari session id missing: ${JSON.stringify(created)}`);
  await request(`/session/${sessionId}/url`, 'POST', { url: 'http://127.0.0.1:4177/' });
  const first = await asyncScript(sessionId, `
    const dbName = 'zd-quarantine-safari-probe';
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('probe');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const oldValue = await new Promise((resolve, reject) => {
      const req = db.transaction('probe').objectStore('probe').get('value');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('probe', 'readwrite');
      tx.objectStore('probe').put('safari-indexeddb-value', 'value');
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
    });
    db.close();
    let opfsSupported = typeof navigator.storage?.getDirectory === 'function';
    let opfsOldValueFound = false;
    let opfsWriteRead = false;
    if (opfsSupported) {
      const root = await navigator.storage.getDirectory();
      const handle = await root.getFileHandle('zd-quarantine-safari-probe.txt', { create: true });
      opfsOldValueFound = (await (await handle.getFile()).text()) === 'safari-opfs-value';
      const writable = await handle.createWritable();
      await writable.write('safari-opfs-value'); await writable.close();
      opfsWriteRead = (await (await handle.getFile()).text()) === 'safari-opfs-value';
    }
    let persisted = null;
    if (typeof navigator.storage?.persist === 'function') persisted = await navigator.storage.persist();
    const estimate = typeof navigator.storage?.estimate === 'function' ? await navigator.storage.estimate() : null;
    return {
      userAgent: navigator.userAgent,
      secureContext: isSecureContext,
      indexedDb: { supported: typeof indexedDB !== 'undefined', oldValueFound: oldValue === 'safari-indexeddb-value', writeRead: true },
      opfs: { supported: opfsSupported, oldValueFound: opfsOldValueFound, writeRead: opfsWriteRead },
      persistentStorage: { supported: typeof navigator.storage?.persist === 'function', granted: persisted },
      quota: { supported: !!estimate, quotaBytes: estimate?.quota ?? null, usageBytes: estimate?.usage ?? null },
      saveFilePicker: { supported: typeof window.showSaveFilePicker === 'function' },
    };
  `);
  await request(`/session/${sessionId}/refresh`, 'POST', {});
  const afterReload = await asyncScript(sessionId, `
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('zd-quarantine-safari-probe');
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
    const value = await new Promise((resolve, reject) => {
      const req = db.transaction('probe').objectStore('probe').get('value');
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
    db.close();
    let opfsValue = null;
    if (typeof navigator.storage?.getDirectory === 'function') {
      const root = await navigator.storage.getDirectory();
      const handle = await root.getFileHandle('zd-quarantine-safari-probe.txt');
      opfsValue = await (await handle.getFile()).text();
    }
    return { indexedDbSurvivesReload: value === 'safari-indexeddb-value', opfsSurvivesReload: opfsValue === 'safari-opfs-value' };
  `);
  const result = {
    browser: 'Apple Safari via safaridriver WebDriver',
    testedAt: new Date().toISOString(),
    first,
    afterReload,
    privateBrowsing: 'Not tested; a WebDriver session is not evidence of Safari Private Browsing.',
    browserProcessRestart: 'Not tested; Safari WebDriver profile lifecycle is not assumed to equal a user profile restart.',
    clearSiteData: 'Not tested in this probe.',
  };
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  if (!first.indexedDb?.writeRead || !afterReload.indexedDbSurvivesReload) {
    process.exitCode = 1;
  }
  await import('node:fs/promises').then(({ mkdir, writeFile }) =>
    mkdir('quarantine-feasibility-results', { recursive: true }).then(() =>
      writeFile('quarantine-feasibility-results/safari.json', JSON.stringify(result, null, 2))));
} finally {
  if (sessionId) await request(`/session/${sessionId}`, 'DELETE').catch(() => {});
}
