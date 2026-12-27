import type { QuarantineRecord, QuarantineStore } from '@zerodeck/domain';
import { getRandomBytes } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

const KEY_NAME = 'zerodeck.quarantine-key';

/** Encrypted files and their records live in the app's private storage. */
function folder(): Directory {
  const directory = new Directory(Paths.document, 'quarantine');
  if (!directory.exists) directory.create({ intermediates: true });
  return directory;
}

const sealedFile = (id: string) => new File(folder(), `${id}.bin`);
const recordFile = (id: string) => new File(folder(), `${id}.json`);

export const androidQuarantineStore: QuarantineStore = {
  async list() {
    const records: QuarantineRecord[] = [];
    for (const entry of folder().list()) {
      if (entry instanceof File && entry.name.endsWith('.json')) {
        records.push(JSON.parse(await entry.text()) as QuarantineRecord);
      }
    }
    return records;
  },
  async put(record, sealed) {
    sealedFile(record.id).write(sealed);
    recordFile(record.id).write(JSON.stringify(record));
  },
  async read(id) {
    return sealedFile(id).bytes();
  },
  async remove(id) {
    for (const file of [recordFile(id), sealedFile(id)]) {
      if (file.exists) file.delete();
    }
  },
};

export async function androidQuarantineKey(): Promise<Uint8Array> {
  let hex = await SecureStore.getItemAsync(KEY_NAME);
  if (!hex) {
    hex = Array.from(getRandomBytes(32), (byte) => byte.toString(16).padStart(2, '0')).join('');
    await SecureStore.setItemAsync(KEY_NAME, hex);
  }
  return Uint8Array.from(hex.match(/../g)!, (pair) => parseInt(pair, 16));
}

/** Writes the restored file into a folder the user picks. */
export async function saveToChosenFolder(
  record: QuarantineRecord,
  bytes: Uint8Array,
): Promise<void> {
  const directory = await Directory.pickDirectoryAsync();
  directory.createFile(record.name, record.declaredType).write(bytes);
}
