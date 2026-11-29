import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from './route';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Web website-check proxy boundary', () => {
  it('requires an authenticated session before contacting the API', async () => {
    vi.stubEnv('API_INTERNAL_URL', 'https://api.example.test');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest('https://app.example.test/api/url-checks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.test', consent: true }),
    });
    const response = await POST(request);

    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not send a URL unless explicit consent is true', async () => {
    vi.stubEnv('API_INTERNAL_URL', 'https://api.example.test');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest('https://app.example.test/api/url-checks', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: 'zerodeck_session=opaque-token',
      },
      body: JSON.stringify({ url: 'https://example.test', consent: false }),
    });
    const response = await POST(request);

    expect(response.status).toBe(422);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('forwards only a validated, consented URL through the authenticated server boundary', async () => {
    vi.stubEnv('API_INTERNAL_URL', 'https://api.example.test');
    const fetchMock = vi.fn(async (url: URL, init: RequestInit) => {
      expect(url.toString()).toBe('https://api.example.test/v1/url-checks');
      expect(new Headers(init.headers).get('authorization')).toBe('Bearer opaque-token');
      expect(JSON.parse(String(init.body))).toEqual({
        url: 'https://example.test/path',
        consent: true,
      });
      expect(init.cache).toBe('no-store');
      expect(init.redirect).toBe('manual');
      return new Response(
        JSON.stringify({ verdict: 'no_match', explanation: 'No known match was returned.' }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest('https://app.example.test/api/url-checks', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: 'zerodeck_session=opaque-token',
      },
      body: JSON.stringify({ url: 'https://example.test/path', consent: true }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      verdict: 'no_match',
      explanation: 'No known match was returned.',
    });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
