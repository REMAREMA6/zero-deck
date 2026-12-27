import type { VerificationDelivery } from './email-verification.js';
import type { AccountRecoveryDelivery } from './account-recovery.js';
import type { SecurityNotificationDelivery } from './verified-email-notifications.js';

/** Sends account emails through Brevo's transactional API. */
export function createBrevoDelivery(
  options: { apiKey: string; from: string; webUrl: string },
  request: typeof fetch = fetch,
): VerificationDelivery & AccountRecoveryDelivery & SecurityNotificationDelivery {
  async function send(to: string, subject: string, textContent: string): Promise<void> {
    const response = await request('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': options.apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { name: 'ZeroDeck', email: options.from },
        to: [{ email: to }],
        subject,
        textContent,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error('Email delivery failed.');
  }
  // The token sits after "#", so it never reaches server or proxy logs.
  const link = (path: string, token: string) =>
    `${new URL(path, options.webUrl)}#token=${encodeURIComponent(token)}`;

  return {
    sendVerification: (email, token) =>
      send(
        email,
        'Verify your ZeroDeck email',
        `Open this link within 24 hours to verify your email:\n\n${link('/verify', token)}`,
      ),
    sendRecoveryChallenge: (email, token) =>
      send(
        email,
        'Reset your ZeroDeck password',
        `Open this link within 1 hour to choose a new password:\n\n${link('/reset', token)}\n\nIf you did not ask for this, ignore this email.`,
      ),
    sendSecurityNotification: (email) =>
      send(
        email,
        'Your ZeroDeck account changed',
        'Your password or account email was just changed. If this was not you, reset your password now.',
      ),
  };
}
