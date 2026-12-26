import type { UrlCheckProvider } from './url-checking.js';

const ENDPOINT = 'https://security.cloudflare-dns.com/dns-query';

/**
 * Asks Cloudflare's malware and phishing filter about the address's host name.
 * Only the host name is sent, and the submitted page is never opened.
 */
export function createCloudflareDnsProvider(request: typeof fetch = fetch): UrlCheckProvider {
  return {
    async lookup({ url, signal }) {
      const host = new URL(url).hostname;
      const response = await request(`${ENDPOINT}?name=${encodeURIComponent(host)}&type=A`, {
        headers: { accept: 'application/dns-json' },
        signal,
      });
      if (!response.ok) throw new Error('Reputation lookup failed.');
      const body = (await response.json()) as {
        Status?: number;
        Answer?: { data?: string }[];
        Comment?: string | string[];
      };
      const blocked =
        body.Answer?.some((answer) => answer.data === '0.0.0.0') ||
        /EDE\(1[5-7]\)|blocked|censored|filtered/i.test([body.Comment ?? ''].flat().join(' '));
      if (blocked) {
        return {
          verdict: 'known_threat',
          explanation: `Cloudflare's security filter blocks ${host} as malware or phishing.`,
        };
      }
      if (body.Status !== 0 || !body.Answer?.length) {
        return {
          verdict: 'inconclusive',
          explanation: `${host} could not be looked up, so no result is available.`,
        };
      }
      return {
        verdict: 'no_match',
        explanation: `${host} is not on Cloudflare's malware or phishing list. This is not a guarantee that it is safe.`,
      };
    },
  };
}
