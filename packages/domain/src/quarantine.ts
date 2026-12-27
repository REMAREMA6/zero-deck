import { gcm } from '@noble/ciphers/aes.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { isPositiveThreatOutcome, runLocalFileAnalysis } from './index.js';
import type { LocalAnalysisEnginePort } from './index.js';

export interface QuarantineRecord {
  id: string;
  name: string;
  declaredType: string;
  sizeBytes: number;
  quarantinedAt: string;
  reason: string;
  sha256: string;
}

/** Device storage for quarantined files. Only encrypted bytes are ever written. */
export interface QuarantineStore {
  list(): Promise<QuarantineRecord[]>;
  put(record: QuarantineRecord, sealed: Uint8Array): Promise<void>;
  read(id: string): Promise<Uint8Array>;
  remove(id: string): Promise<void>;
}

const NONCE_BYTES = 12;

export function createQuarantine(options: {
  store: QuarantineStore;
  /** A 32-byte key that never leaves this device. */
  key: () => Promise<Uint8Array>;
  engine: LocalAnalysisEnginePort;
  randomBytes: (length: number) => Uint8Array;
}) {
  const { store, engine, randomBytes } = options;

  async function open(record: QuarantineRecord): Promise<Uint8Array> {
    const sealed = await store.read(record.id);
    const bytes = gcm(await options.key(), sealed.slice(0, NONCE_BYTES)).decrypt(
      sealed.slice(NONCE_BYTES),
    );
    if (bytesToHex(sha256(bytes)) !== record.sha256) {
      throw new Error('The quarantined copy is damaged.');
    }
    return bytes;
  }

  async function find(id: string): Promise<QuarantineRecord> {
    const record = (await store.list()).find((item) => item.id === id);
    if (!record) throw new Error('That file is no longer in quarantine.');
    return record;
  }

  return {
    async list(): Promise<QuarantineRecord[]> {
      return (await store.list()).sort((a, b) => b.quarantinedAt.localeCompare(a.quarantinedAt));
    },

    /** Stores an encrypted copy and proves it can be read back before reporting success. */
    async add(
      file: { name: string; declaredType: string; bytes: Uint8Array },
      reason: string,
    ): Promise<QuarantineRecord> {
      const record: QuarantineRecord = {
        id: bytesToHex(randomBytes(16)),
        name: file.name,
        declaredType: file.declaredType,
        sizeBytes: file.bytes.length,
        quarantinedAt: new Date().toISOString(),
        reason,
        sha256: bytesToHex(sha256(file.bytes)),
      };
      const nonce = randomBytes(NONCE_BYTES);
      const body = gcm(await options.key(), nonce).encrypt(file.bytes);
      const sealed = new Uint8Array(nonce.length + body.length);
      sealed.set(nonce);
      sealed.set(body, nonce.length);
      try {
        await store.put(record, sealed);
        await open(record);
      } catch (error) {
        await store.remove(record.id).catch(() => undefined);
        throw error;
      }
      return record;
    },

    /** Releases a file only when a fresh scan finds no threat in it. */
    async restore(
      id: string,
      save: (record: QuarantineRecord, bytes: Uint8Array) => Promise<void>,
    ): Promise<void> {
      const record = await find(id);
      const bytes = await open(record);
      const result = await runLocalFileAnalysis(engine, bytes);
      if (isPositiveThreatOutcome(result.outcome)) {
        throw new Error('This file still matches a known threat, so it cannot be restored.');
      }
      if (result.outcome !== 'no_known_threat_found') {
        throw new Error('The file could not be scanned, so it was not restored. Try again online.');
      }
      await save(record, bytes);
      await store.remove(id);
    },

    async remove(id: string): Promise<void> {
      await store.remove(id);
    },
  };
}

export type Quarantine = ReturnType<typeof createQuarantine>;
