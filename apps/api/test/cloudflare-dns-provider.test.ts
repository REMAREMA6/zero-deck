import { describe, expect, it } from 'vitest';
import { createCloudflareDnsProvider } from '../src/modules/website/cloudflare-dns-provider.js';

async function check(body: unknown) {
  const urls: string[] = [];
  const provider = createCloudflareDnsProvider(async (input) => {
    urls.push(String(input));
    return new Response(JSON.stringify(body));
  });
  const result = (await provider.lookup({
    url: 'https://bad.example.net/secret?token=1',
    signal: new AbortController().signal,
  })) as { verdict: string };
  return { result, urls };
}

describe('Cloudflare DNS reputation provider', () => {
  it('flags a blocked host and sends only the host name', async () => {
    const { result, urls } = await check({ Status: 0, Answer: [{ data: '0.0.0.0' }] });
    expect(result.verdict).toBe('known_threat');
    expect(urls[0]).not.toContain('secret');
  });
  it('reports no match without calling it safe', async () => {
    const { result } = await check({ Status: 0, Answer: [{ data: '93.184.216.34' }] });
    expect(result.verdict).toBe('no_match');
  });
  it('is inconclusive when the host cannot be resolved', async () => {
    const { result } = await check({ Status: 3 });
    expect(result.verdict).toBe('inconclusive');
  });
});
