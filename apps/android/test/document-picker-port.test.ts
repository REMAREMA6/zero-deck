import { describe, expect, it, vi } from 'vitest';
import { createAndroidFileSelectionAdapter } from '../src/file-selection';
import { createExpoDocumentPickerPort } from '../src/document-picker-port';

describe('Expo document picker metadata adapter', () => {
  it('uses the provider display name and defers file reads until explicitly requested', async () => {
    const bytes = new Uint8Array(129).fill(7);
    const file = {
      size: 129,
      type: 'text/plain',
      exists: true,
      arrayBuffer: vi.fn(async () => bytes.buffer.slice(0)),
    };
    const uri = 'content://com.android.providers.media.documents/document/msf:1000000017';
    const picker = {
      getDocumentAsync: vi.fn(
        async (options: { copyToCacheDirectory: false; multiple: false; type: '*/*' }) => {
          expect(options).toEqual({
            copyToCacheDirectory: false,
            multiple: false,
            type: '*/*',
          });
          return {
            canceled: false as const,
            assets: [
              {
                name: 'zerodeck-native-e2e-fixture.txt',
                size: 129,
                mimeType: 'text/plain',
                uri,
              },
            ],
          };
        },
      ),
    };
    const createFile = vi.fn(() => file);
    const port = createExpoDocumentPickerPort(picker, createFile);
    const selected = await createAndroidFileSelectionAdapter(port).select();

    expect(createFile).toHaveBeenCalledWith(uri);
    expect(selected).toMatchObject({
      name: 'zerodeck-native-e2e-fixture.txt',
      sizeBytes: 129,
      declaredType: 'text/plain',
      supportStatus: 'not_evaluated',
    });
    expect(file.arrayBuffer).not.toHaveBeenCalled();

    await expect(selected!.readBytes()).resolves.toEqual(bytes);
    expect(file.arrayBuffer).toHaveBeenCalledOnce();
  });

  it('preserves picker cancellation without constructing a file handle', async () => {
    const picker = {
      getDocumentAsync: vi.fn(async () => ({
        canceled: true as const,
        assets: null,
      })),
    };
    const createFile = vi.fn();
    const port = createExpoDocumentPickerPort(picker, createFile);

    await expect(port.pickFileAsync()).resolves.toEqual({
      canceled: true,
      result: null,
    });
    expect(createFile).not.toHaveBeenCalled();
  });
});
