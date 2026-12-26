import type { QuarantineRecord, QuarantineStore } from '@zerodeck/domain';

const STORES = ['records', 'files', 'keys'] as const;

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('zerodeck-quarantine', 1);
    open.onupgradeneeded = () => STORES.forEach((name) => open.result.createObjectStore(name));
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(new Error('This browser does not allow quarantine storage.'));
  });
}

async function run<T>(
  names: (typeof STORES)[number][],
  mode: IDBTransactionMode,
  work: (transaction: IDBTransaction) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(names, mode);
    const request = work(transaction);
    transaction.oncomplete = () => {
      db.close();
      resolve(request ? request.result : undefined);
    };
    transaction.onabort = transaction.onerror = () => {
      db.close();
      reject(new Error('Quarantine storage failed. The browser may be out of space.'));
    };
  });
}

export const webQuarantineStore: QuarantineStore = {
  async list() {
    return (await run(['records'], 'readonly', (t) =>
      t.objectStore('records').getAll(),
    )) as QuarantineRecord[];
  },
  async put(record, sealed) {
    await run(['records', 'files'], 'readwrite', (t) => {
      t.objectStore('files').put(sealed, record.id);
      t.objectStore('records').put(record, record.id);
    });
  },
  async read(id) {
    const sealed = await run(['files'], 'readonly', (t) => t.objectStore('files').get(id));
    if (!sealed) throw new Error('The quarantined copy is missing.');
    return sealed as Uint8Array;
  },
  async remove(id) {
    await run(['records', 'files'], 'readwrite', (t) => {
      t.objectStore('records').delete(id);
      t.objectStore('files').delete(id);
    });
  },
};

export async function webQuarantineKey(): Promise<Uint8Array> {
  const fresh = crypto.getRandomValues(new Uint8Array(32));
  // add() never overwrites, so two tabs cannot end up with different keys.
  await run(['keys'], 'readwrite', (t) => {
    const request = t.objectStore('keys').add(fresh, 'main');
    request.onerror = (event) => {
      event.preventDefault(); // keep the transaction alive
      event.stopPropagation(); // "key already exists" is not a failure
    };
  });
  return (await run(['keys'], 'readonly', (t) => t.objectStore('keys').get('main'))) as Uint8Array;
}

export function downloadFile(name: string, bytes: Uint8Array): void {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)]));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
