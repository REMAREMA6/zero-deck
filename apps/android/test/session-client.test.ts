import { describe, expect, it, vi } from 'vitest';
import {
  restoreSessionProfile,
  rotateSessionCredential,
  SessionRestoreError,
  SessionRotationError,
  type SessionTokenStorage,
} from '../src/session-client';

function createStorage() {
  const values = new Map<string, string>();
  const storage: SessionTokenStorage = {
    write: vi.fn(async (token: string) => {
      values.set('session', token);
    }),
    clear: vi.fn(async () => {
      values.delete('session');
    }),
  };
  return { storage, values };
}

describe('Android session rotation client', () => {
  it('stores the replacement token in secure storage and returns only session metadata', async () => {
    const { storage, values } = createStorage();
    const fetcher = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            sessionToken: 'new-token',
            accountId: 'account-1',
            sessionId: 'session-1',
            absoluteExpiresAt: '2026-12-28T00:00:00.000Z',
          }),
          { status: 200 },
        ),
    );

    const result = await rotateSessionCredential(
      'https://api.example.test/',
      'old-token',
      storage,
      fetcher,
    );

    expect(values.get('session')).toBe('new-token');
    expect(result).toEqual({
      accountId: 'account-1',
      sessionId: 'session-1',
      absoluteExpiresAt: '2026-12-28T00:00:00.000Z',
    });
    expect(result).not.toHaveProperty('sessionToken');
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it('clears a definitively revoked local credential when the server rejects it', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'old-token');
    const fetcher = vi.fn(async () => new Response(null, { status: 401 }));

    await expect(
      rotateSessionCredential('https://api.example.test', 'old-token', storage, fetcher),
    ).rejects.toBeInstanceOf(SessionRotationError);
    expect(values.has('session')).toBe(false);
    expect(storage.clear).toHaveBeenCalledOnce();
    expect(storage.write).not.toHaveBeenCalled();
  });

  it('revokes the new server credential if secure persistence fails', async () => {
    const storage: SessionTokenStorage = {
      write: vi.fn(async () => {
        throw new Error('secure store unavailable');
      }),
      clear: vi.fn(async () => undefined),
    };
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            sessionToken: 'new-token',
            accountId: 'account-1',
            sessionId: 'session-1',
            absoluteExpiresAt: '2026-12-28T00:00:00.000Z',
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(
      rotateSessionCredential('https://api.example.test', 'old-token', storage, fetcher),
    ).rejects.toMatchObject({ reason: 'secure_storage' });
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      'https://api.example.test/v1/sessions/current',
      expect.objectContaining({
        method: 'DELETE',
        headers: { authorization: 'Bearer new-token' },
      }),
    );
    expect(storage.clear).toHaveBeenCalledOnce();
  });

  it('fails closed when the server response does not contain a replacement token', async () => {
    const { storage } = createStorage();
    await expect(
      rotateSessionCredential(
        'https://api.example.test',
        'old-token',
        storage,
        vi.fn(async () => new Response(JSON.stringify({ accountId: 'a' }), { status: 200 })),
      ),
    ).rejects.toMatchObject({ reason: 'invalid_response' });
    expect(storage.write).not.toHaveBeenCalled();
  });
  it('clears a stale stored credential when session restoration receives 401', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'revoked-token');

    await expect(
      restoreSessionProfile(
        'https://api.example.test',
        'revoked-token',
        storage,
        vi.fn(async () => new Response(null, { status: 401 })),
      ),
    ).resolves.toBeNull();

    expect(values.has('session')).toBe(false);
    expect(storage.clear).toHaveBeenCalledOnce();
  });

  it('preserves the stored credential during an API outage instead of treating it as revoked', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'possibly-valid-token');

    await expect(
      restoreSessionProfile(
        'https://api.example.test',
        'possibly-valid-token',
        storage,
        vi.fn(async () => new Response(null, { status: 503 })),
      ),
    ).rejects.toMatchObject({ reason: 'unavailable' });

    expect(values.get('session')).toBe('possibly-valid-token');
    expect(storage.clear).not.toHaveBeenCalled();
  });

  it('preserves the stored credential when session verification cannot reach the API', async () => {
    const { storage, values } = createStorage();

    values.set('session', 'possibly-valid-token');
    await expect(
      restoreSessionProfile(
        'https://api.example.test',
        'possibly-valid-token',
        storage,
        vi.fn(async () => {
          throw new Error('network unavailable');
        }),
      ),
    ).rejects.toBeInstanceOf(SessionRestoreError);

    expect(values.get('session')).toBe('possibly-valid-token');
    expect(storage.clear).not.toHaveBeenCalled();
  });

  it('rejects an incomplete profile without changing secure storage', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'possibly-valid-token');

    await expect(
      restoreSessionProfile(
        'https://api.example.test',
        'possibly-valid-token',
        storage,
        vi.fn(
          async () => new Response(JSON.stringify({ accountId: 'account-1' }), { status: 200 }),
        ),
      ),
    ).rejects.toMatchObject({ reason: 'invalid_response' });

    expect(values.get('session')).toBe('possibly-valid-token');
    expect(storage.clear).not.toHaveBeenCalled();
  });

  it('restores a valid server-authoritative session profile', async () => {
    const { storage } = createStorage();
    const profile = {
      accountId: 'account-1',
      sessionId: 'session-1',
      email: 'person@example.test',
      emailVerified: true,
    };

    await expect(
      restoreSessionProfile(
        'https://api.example.test/',
        'valid-token',
        storage,
        vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
          expect(String(url)).toBe('https://api.example.test/v1/session');
          expect(new Headers(init?.headers).get('authorization')).toBe('Bearer valid-token');
          return new Response(JSON.stringify(profile), { status: 200 });
        }),
      ),
    ).resolves.toEqual(profile);
  });

  it('does not clear a possibly valid credential when rotation is temporarily unavailable', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'possibly-valid-token');
    let responseStatus = 0;
    const fetcher = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
      expect(String(url)).toBe('https://api.example.test/v1/sessions/current/rotate');
      expect(init?.method).toBe('POST');
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer possibly-valid-token');
      responseStatus = 503;
      return new Response(null, { status: responseStatus });
    });

    await expect(
      rotateSessionCredential(
        'https://api.example.test/',
        'possibly-valid-token',
        storage,
        fetcher,
      ),
    ).rejects.toMatchObject({ reason: 'unavailable' });

    expect(fetcher).toHaveBeenCalledOnce();
    expect(values.get('session')).toBe('possibly-valid-token');
    expect(storage.write).not.toHaveBeenCalled();
    expect(storage.clear).not.toHaveBeenCalled();
    console.log(
      '[CI-021 runtime observation]',
      JSON.stringify({
        requestCount: fetcher.mock.calls.length,
        responseStatus,
        storedCredential: values.get('session'),
        secureWrites: vi.mocked(storage.write).mock.calls.length,
        secureClears: vi.mocked(storage.clear).mock.calls.length,
      }),
    );
  });
});
