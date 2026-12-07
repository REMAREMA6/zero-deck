import { describe, expect, it, vi } from 'vitest';
import {
  AndroidFileAccessError,
  createAndroidFileSelectionAdapter,
  toAndroidPickedFileHandle,
  type AndroidPickedFileHandle,
} from '../src/file-selection';

function createHandle(overrides: Partial<AndroidPickedFileHandle> = {}) {
  const bytes = new Uint8Array([1, 2, 3]);
  const handle: AndroidPickedFileHandle = {
    name: 'sample.bin',
    size: bytes.byteLength,
    type: 'application/octet-stream',
    uri: 'content://provider/document/1',
    exists: true,
    arrayBuffer: vi.fn(async () => bytes.buffer.slice(0)),
    ...overrides,
  };
  return handle;
}

describe('Android document access adapter', () => {
  it('keeps the provider display name instead of deriving it from the URI', () => {
    const handle = toAndroidPickedFileHandle(
      {
        name: 'zd-4.7-runtime-2026-12-07.pdf',
        size: 6487,
        mimeType: 'application/pdf',
        uri: 'content://com.android.providers.media.documents/document/msf%3A1000000018',
      },
      {
        size: 6487,
        exists: true,
        arrayBuffer: vi.fn(async () => new Uint8Array(6487).buffer),
      },
    );

    expect(handle.name).toBe('zd-4.7-runtime-2026-12-07.pdf');
    expect(handle.uri).toContain('msf%3A1000000018');
    expect(handle.size).toBe(6487);
    expect(handle.type).toBe('application/pdf');
  });

  it('falls back to the readable file size and an empty MIME type when not reported', () => {
    const handle = toAndroidPickedFileHandle(
      { name: 'provider-document', uri: 'content://provider/document/1' },
      {
        size: 42,
        exists: true,
        arrayBuffer: vi.fn(async () => new Uint8Array(42).buffer),
      },
    );

    expect(handle.size).toBe(42);
    expect(handle.type).toBe('');
  });

  it('treats picker cancellation as no selection', async () => {
    const picker = {
      pickFileAsync: vi.fn(async () => ({ canceled: true as const, result: null })),
    };
    const adapter = createAndroidFileSelectionAdapter(picker);
    await expect(adapter.select()).resolves.toBeNull();
  });

  it('keeps selection metadata only until explicit readBytes is called', async () => {
    const handle = createHandle();
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    const selected = await adapter.select();
    expect(selected).toMatchObject({
      name: 'sample.bin',
      sizeBytes: 3,
      declaredType: 'application/octet-stream',
      supportStatus: 'not_evaluated',
    });
    expect(handle.arrayBuffer).not.toHaveBeenCalled();
    await expect(selected!.readBytes()).resolves.toEqual(new Uint8Array([1, 2, 3]));
    expect(handle.arrayBuffer).toHaveBeenCalledOnce();
  });

  it('classifies a real PDF display name as supported', async () => {
    const bytes = new Uint8Array(6487);
    const handle = createHandle({
      name: 'zd-4.7-runtime-2026-12-07.pdf',
      size: bytes.byteLength,
      type: 'application/pdf',
      arrayBuffer: vi.fn(async () => bytes.buffer),
    });
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    const selected = await adapter.select();

    expect(selected).toMatchObject({
      name: 'zd-4.7-runtime-2026-12-07.pdf',
      sizeBytes: 6487,
      declaredType: 'application/pdf',
      supportStatus: 'supported',
    });
  });

  it('uses a reported MIME type when the provider name has no extension', async () => {
    const bytes = new Uint8Array(6487);
    const handle = createHandle({
      name: 'msf:1000000018',
      size: bytes.byteLength,
      type: 'application/pdf',
      arrayBuffer: vi.fn(async () => bytes.buffer),
    });
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    const selected = await adapter.select();

    expect(selected).toMatchObject({
      name: 'msf:1000000018',
      supportStatus: 'supported',
    });
  });

  it('reads selected bytes locally without initiating a network request', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    try {
      const handle = createHandle();
      const adapter = createAndroidFileSelectionAdapter({
        pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
      });
      const selected = await adapter.select();
      await selected!.readBytes();
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports a revoked or missing document handle without reading it', async () => {
    const handle = createHandle({ exists: false });
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    await expect(adapter.select()).rejects.toMatchObject({
      name: 'AndroidFileAccessError',
      reason: 'unavailable',
    });
    expect(handle.arrayBuffer).not.toHaveBeenCalled();
  });

  it('reports permission loss after selection as unavailable', async () => {
    let exists = true;
    const handle = createHandle();
    Object.defineProperty(handle, 'exists', {
      get: () => exists,
    });
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    const selected = await adapter.select();
    exists = false;
    await expect(selected!.readBytes()).rejects.toMatchObject({
      name: 'AndroidFileAccessError',
      reason: 'unavailable',
    });
  });

  it('reports read failures without exposing provider details', async () => {
    const handle = createHandle({
      arrayBuffer: vi.fn(async () => {
        throw new Error('private content-provider path');
      }),
    });
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    const selected = await adapter.select();
    await expect(selected!.readBytes()).rejects.toEqual(new AndroidFileAccessError('unreadable'));
  });

  it('detects a file that changed size after selection', async () => {
    const handle = createHandle({
      arrayBuffer: vi.fn(async () => new Uint8Array([1, 2]).buffer),
    });
    const adapter = createAndroidFileSelectionAdapter({
      pickFileAsync: vi.fn(async () => ({ canceled: false as const, result: handle })),
    });
    const selected = await adapter.select();
    await expect(selected!.readBytes()).rejects.toEqual(new AndroidFileAccessError('changed'));
  });
});
