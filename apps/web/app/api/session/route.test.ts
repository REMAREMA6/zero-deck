import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Web stale-session boundary', () => {
  it('clears a revoked session cookie when the API returns 401', async () => {
    vi.stubEnv('API_INTERNAL_URL', 'https://api.example.test');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: URL, init: RequestInit) => {
        expect(new Headers(init.headers).get('authorization')).toBe('Bearer revoked-token');
        return new Response(
          JSON.stringify({
            error: { code: 'UNAUTHENTICATED', message: 'Authentication is required.' },
          }),
          { status: 401, headers: { 'content-type': 'application/json' } },
        );
      }),
    );

    const request = new NextRequest('https://app.example.test/api/session', {
      headers: { cookie: 'zerodeck_session=revoked-token' },
    });
    const response = await GET(request);

    expect(response.status).toBe(401);
    expect(response.headers.get('set-cookie')).toContain('zerodeck_session=');
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('preserves the cookie during an API outage rather than treating it as revoked', async () => {
    vi.stubEnv('API_INTERNAL_URL', 'https://api.example.test');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 503 })),
    );

    const request = new NextRequest('https://app.example.test/api/session', {
      headers: { cookie: 'zerodeck_session=possibly-valid-token' },
    });
    const response = await GET(request);

    expect(response.status).toBe(503);
    expect(response.headers.get('set-cookie')).toBeNull();
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('does not expose the session credential in the profile response', async () => {
    vi.stubEnv('API_INTERNAL_URL', 'https://api.example.test');
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              accountId: 'account-1',
              sessionId: 'session-1',
              email: 'person@example.test',
              emailVerified: true,
            }),
            { status: 200, headers: { 'content-type': 'application/json' } },
          ),
      ),
    );

    const request = new NextRequest('https://app.example.test/api/session', {
      headers: { cookie: 'zerodeck_session=opaque-secret-token' },
    });
    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain('opaque-secret-token');
  });
});
