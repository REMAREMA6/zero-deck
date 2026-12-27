import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { analyzeSelectedFile, createSignatureEngine } from './signature-engine.js';

const hex = (algorithm: string, data: string | Uint8Array) =>
  createHash(algorithm).update(data).digest('hex');

const bad = new TextEncoder().encode('a known bad file');
const digest = hex('md5', bad);
const shard = `${digest}:${bad.length}:Test.Malware`;

function engine(shardBody = shard, urls: string[] = []) {
  return createSignatureEngine({
    baseUrl: 'https://signatures',
    fetch: async (input) => {
      urls.push(String(input));
      return new Response(
        String(input).endsWith('manifest.json')
          ? JSON.stringify({
              builtAt: '2026-01-02T00:00:00Z',
              count: 1,
              shards: { [`md5/${digest.slice(0, 2)}`]: hex('sha256', shard) },
            })
          : shardBody,
      );
    },
  });
}

const file = (bytes: Uint8Array) => ({
  sizeBytes: bytes.length,
  readBytes: async () => new Uint8Array(bytes),
});

describe('signature engine', () => {
  it('reports a known threat and sends only a fingerprint prefix', async () => {
    const urls: string[] = [];
    const result = await analyzeSelectedFile(file(bad), engine(shard, urls));
    expect(result.outcome).toBe('confirmed_threat');
    expect(result.explanation).toContain('Test.Malware');
    expect(urls.join()).not.toContain(digest);
  });

  it('does not call an unknown file safe', async () => {
    const result = await analyzeSelectedFile(file(new TextEncoder().encode('notes')), engine());
    expect(result.outcome).toBe('no_known_threat_found');
    expect(result.explanation).toContain('not a guarantee');
  });

  it('cannot decide when the list has been altered', async () => {
    const result = await analyzeSelectedFile(file(bad), engine('tampered'));
    expect(result.outcome).toBe('could_not_decide');
  });
});
