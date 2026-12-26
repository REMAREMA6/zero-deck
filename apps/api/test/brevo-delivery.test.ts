import { describe, expect, it } from 'vitest';
import { createBrevoDelivery } from '../src/modules/identity/brevo-delivery.js';

describe('brevo delivery', () => {
  it('keeps the token out of the URL path and fails when Brevo refuses', async () => {
    let sent = '';
    let status = 201;
    const delivery = createBrevoDelivery(
      { apiKey: 'k', from: 'no-reply@sunfernlabs.com', webUrl: 'https://zerodeck.test' },
      async (_url, init) => {
        sent = JSON.parse(String(init?.body)).textContent;
        return new Response(null, { status });
      },
    );
    await delivery.sendRecoveryChallenge('a@sunfernlabs.com', 'tok');
    expect(sent).toContain('https://zerodeck.test/reset#token=tok');
    status = 401;
    await expect(delivery.sendVerification('a@sunfernlabs.com', 'tok')).rejects.toThrow();
  });
});
