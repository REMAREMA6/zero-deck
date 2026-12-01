import type { AndroidFilePickerPort, AndroidPickedFileHandle } from './file-selection';

export interface ExpoDocumentPickerAsset {
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
}

export interface ExpoDocumentPickerPort {
  getDocumentAsync(options: {
    copyToCacheDirectory: false;
    multiple: false;
    type: '*/*';
  }): Promise<
    | { canceled: true; assets: null }
    | { canceled: false; assets: ExpoDocumentPickerAsset[] }
  >;
}

export interface ExpoPickedFileAccess {
  size: number;
  type: string;
  readonly exists: boolean;
  arrayBuffer(): Promise<ArrayBuffer>;
}

/**
 * Adapts Expo's document picker metadata to the Android file-access port.
 * The picker is explicitly configured not to copy the selected file to cache.
 * File bytes are only read later, when the caller invokes readBytes().
 */
export function createExpoDocumentPickerPort(
  picker: ExpoDocumentPickerPort,
  createFile: (uri: string) => ExpoPickedFileAccess,
): AndroidFilePickerPort {
  return {
    async pickFileAsync() {
      const result = await picker.getDocumentAsync({
        copyToCacheDirectory: false,
        multiple: false,
        type: '*/*',
      });

      if (result.canceled) {
        return { canceled: true, result: null };
      }

      const asset = result.assets[0];
      if (!asset?.name || !asset.uri) {
        throw new Error('Android document picker did not return file metadata.');
      }

      const file = createFile(asset.uri);
      const handle: AndroidPickedFileHandle = {
        // DocumentPicker supplies the provider's display name. File.name from
        // expo-file-system can be an opaque content-provider identifier.
        name: asset.name,
        size: asset.size ?? file.size,
        type: asset.mimeType ?? file.type,
        uri: asset.uri,
        get exists() {
          return file.exists;
        },
        arrayBuffer: () => file.arrayBuffer(),
      };

      return { canceled: false, result: handle };
    },
  };
}
