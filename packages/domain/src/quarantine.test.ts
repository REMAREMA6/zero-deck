import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createQuarantine, type QuarantineRecord, type QuarantineStore } from './quarantine.js';

function setup() {
  const records = new Map<string, QuarantineRecord>();
  const files = new Map<string, Uint8Array>();
  const store: QuarantineStore = {
    list: async () => [...records.values()],
    put: async (record, sealed) => {
      records.set(record.id, record);
      files.set(record.id, sealed);
    },
    read: async (id) => files.get(id)!,
    remove: async (id) => {
      records.delete(id);
      files.delete(id);
    },
  };
  const verdict = { outcome: 'confirmed_threat' };
  const key = new Uint8Array(randomBytes(32));
  const quarantine = createQuarantine({
    store,
    key: async () => key,
    engine: { analyze: async () => ({ ...verdict, explanation: 'x' }) },
    randomBytes: (length) => new Uint8Array(randomBytes(length)),
  });
  return { quarantine, files, verdict };
}

const content = new TextEncoder().encode('something harmful');
const file = () => ({ name: 'bad.txt', declaredType: 'text/plain', bytes: content.slice() });

describe('quarantine', () => {
  it('stores only encrypted bytes and deletes on request', async () => {
    const { quarantine, files } = setup();
    const record = await quarantine.add(file(), 'Test threat');
    expect(Buffer.from(files.get(record.id)!).includes(Buffer.from(content))).toBe(false);
    await quarantine.remove(record.id);
    expect(await quarantine.list()).toEqual([]);
  });

  it('blocks restore while the file still matches, then returns the exact bytes', async () => {
    const { quarantine, verdict } = setup();
    const record = await quarantine.add(file(), 'Test threat');
    await expect(quarantine.restore(record.id, async () => {})).rejects.toThrow('still matches');
    verdict.outcome = 'no_known_threat_found';
    let restored: Uint8Array | null = null;
    await quarantine.restore(record.id, async (_record, bytes) => {
      restored = bytes.slice();
    });
    expect(restored).toEqual(content);
    expect(await quarantine.list()).toEqual([]);
  });

  it('refuses a damaged copy', async () => {
    const { quarantine, files } = setup();
    const record = await quarantine.add(file(), 'Test threat');
    files.get(record.id)![20]! ^= 1;
    await expect(quarantine.restore(record.id, async () => {})).rejects.toThrow();
  });
});
