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
    expect(fetcher).toHaveBeenCalledWith('https://api.example.test/v1/sessions/current/rotate', {
      method: 'POST',
      headers: { authorization: 'Bearer old-token' },
    });
    expect(storage.clear).not.toHaveBeenCalled();
    console.info('[CI-012 runtime]', JSON.stringify({
      requestMethod: 'POST',
      requestPath: '/v1/sessions/current/rotate',
      responseStatus: 200,
      replacementCredentialPersisted: values.get('session') === 'new-token',
      returnedCredentialExcluded: !('sessionToken' in result),
    }));
  });

  it('clears a definitively revoked local credential when the server rejects it', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'old-token');
    const fetcher = vi.fn(async () => new Response(null, { status: 401 }));

    await expect(
      rotateSessionCredential('https://api.example.test', 'old-token', storage, fetcher),
    ).rejects.toMatchObject({ reason: 'unauthenticated' });
    expect(fetcher).toHaveBeenCalledWith('https://api.example.test/v1/sessions/current/rotate', {
      method: 'POST',
      headers: { authorization: 'Bearer old-token' },
    });
    expect(values.has('session')).toBe(false);
    expect(storage.clear).toHaveBeenCalledOnce();
    expect(storage.write).not.toHaveBeenCalled();
    console.info('[CI-013 runtime]', JSON.stringify({
      responseStatus: 401,
      result: 'unauthenticated',
      priorCredentialCleared: !values.has('session'),
      replacementWrites: storage.write.mock.calls.length,
    }));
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
    expect(storage.write).toHaveBeenCalledOnce();
    expect(storage.clear).toHaveBeenCalledOnce();
    console.info('[CI-014 runtime]', JSON.stringify({
      rotationResponseStatus: 200,
      securePersistence: 'failed',
      compensatingDeletePath: '/v1/sessions/current',
      compensatingDeleteMethod: 'DELETE',
      localCredentialCleared: true,
    }));
  });

  it('fails closed when the server response does not contain a replacement token', async () => {
    const { storage } = createStorage();
    const fetcher = vi.fn(
      async () => new Response(JSON.stringify({ accountId: 'a' }), { status: 200 }),
    );
    await expect(
      rotateSessionCredential('https://api.example.test', 'old-token', storage, fetcher),
    ).rejects.toMatchObject({ reason: 'invalid_response' });
    expect(fetcher).toHaveBeenCalledOnce();
    expect(fetcher).toHaveBeenCalledWith('https://api.example.test/v1/sessions/current/rotate', {
      method: 'POST',
      headers: { authorization: 'Bearer old-token' },
    });
    expect(storage.write).not.toHaveBeenCalled();
    expect(storage.clear).not.toHaveBeenCalled();
    console.info('[CI-015 runtime]', JSON.stringify({
      responseStatus: 200,
      responseShape: 'missing replacement token',
      result: 'invalid_response',
      requestsSent: fetcher.mock.calls.length,
      compensatingDeleteRequests: fetcher.mock.calls.filter(
        ([url, init]) => String(url).endsWith('/v1/sessions/current') && init?.method === 'DELETE',
      ).length,
      secureStorageMutations: storage.write.mock.calls.length + storage.clear.mock.calls.length,
    }));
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
    expect(storage.write).not.toHaveBeenCalled();
    console.info('[CI-016 runtime]', JSON.stringify({
      responseStatus: 401,
      restoredProfile: null,
      staleCredentialCleared: !values.has('session'),
    }));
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
    expect(storage.write).not.toHaveBeenCalled();
    console.info('[CI-017 runtime]', JSON.stringify({
      responseStatus: 503,
      result: 'unavailable',
      storedCredentialPreserved: values.get('session') === 'possibly-valid-token',
      writeCalls: storage.write.mock.calls.length,
      clearCalls: storage.clear.mock.calls.length,
    }));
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
    ).rejects.toMatchObject({ reason: 'unavailable' });

    expect(values.get('session')).toBe('possibly-valid-token');
    expect(storage.clear).not.toHaveBeenCalled();
    expect(storage.write).not.toHaveBeenCalled();
    console.info('[CI-018 runtime]', JSON.stringify({
      fetchOutcome: 'network exception',
      result: 'unavailable',
      storedCredentialPreserved: values.get('session') === 'possibly-valid-token',
      writeCalls: storage.write.mock.calls.length,
      clearCalls: storage.clear.mock.calls.length,
    }));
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
    expect(storage.write).not.toHaveBeenCalled();
    console.info('[CI-019 runtime]', JSON.stringify({
      responseStatus: 200,
      profileShape: 'incomplete',
      result: 'invalid_response',
      storedCredentialPreserved: values.get('session') === 'possibly-valid-token',
    }));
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
    expect(storage.write).not.toHaveBeenCalled();
    expect(storage.clear).not.toHaveBeenCalled();
    console.info('[CI-020 runtime]', JSON.stringify({
      responseStatus: 200,
      profileReturned: true,
      serverAuthoritativeFields: ['accountId', 'sessionId', 'email', 'emailVerified'],
      localCredentialMutations: 0,
    }));
  });

  it('does not clear a possibly valid credential when rotation is temporarily unavailable', async () => {
    const { storage, values } = createStorage();
    values.set('session', 'possibly-valid-token');

    await expect(
      rotateSessionCredential(
        'https://api.example.test',
        'possibly-valid-token',
        storage,
        vi.fn(async () => new Response(null, { status: 503 })),
      ),
    ).rejects.toMatchObject({ reason: 'unavailable' });

    expect(values.get('session')).toBe('possibly-valid-token');
    expect(storage.clear).not.toHaveBeenCalled();
  });
});
