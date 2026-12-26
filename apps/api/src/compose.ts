import { loadConfig } from './config.js';
import { buildApp } from './app.js';
import { createDatabasePool } from './db/pool.js';
import { createAccountRegistrationService } from './modules/identity/account-registration.js';
import { createEmailVerificationService } from './modules/identity/email-verification.js';
import { createAccountRecoveryService } from './modules/identity/account-recovery.js';
import { createBrevoDelivery } from './modules/identity/brevo-delivery.js';
import { createVerifiedEmailSecurityNotifier } from './modules/identity/verified-email-notifications.js';
import { createSessionService } from './modules/identity/sessions.js';
import {
  createAccountDeletionService,
  createApprovedAccountDeletionPolicy,
} from './modules/identity/account-deletion.js';
import { createFreshAuthenticationGuard } from './modules/identity/fresh-authentication.js';

import { defaultPasswordPolicy } from './modules/identity/password-policy.js';
import { createCloudflareDnsProvider } from './modules/website/cloudflare-dns-provider.js';
import { createOwnerService } from './modules/owner/owner.js';

/** Builds the configured API without starting to listen. */
export function createApi() {
  const config = loadConfig();
  const database = createDatabasePool(config.DATABASE_URL);
  const accountRegistration = createAccountRegistrationService(database, defaultPasswordPolicy);
  const mail =
    config.BREVO_API_KEY && config.MAIL_FROM && config.WEB_URL
      ? createBrevoDelivery({
          apiKey: config.BREVO_API_KEY,
          from: config.MAIL_FROM,
          webUrl: config.WEB_URL,
        })
      : null;
  const emailVerification = createEmailVerificationService(
    database,
    { challengeLifetimeMs: 24 * 60 * 60 * 1000 },
    mail,
  );
  const accountRecovery = createAccountRecoveryService(
    database,
    { challengeLifetimeMs: 60 * 60 * 1000 },
    mail,
    defaultPasswordPolicy,
    mail ? createVerifiedEmailSecurityNotifier(emailVerification, mail) : null,
  );
  const sessionService = createSessionService(database);
  const accountDeletion = createAccountDeletionService(
    database,
    createFreshAuthenticationGuard(database),
    createApprovedAccountDeletionPolicy(),
  );
  const app = buildApp({
    database,
    accountRegistration,
    emailVerification,
    accountRecovery,
    sessionService,
    accountDeletion,
    urlCheckProvider: createCloudflareDnsProvider(),
    ownerService: createOwnerService(database, config.OWNER_EMAILS),
    logger: config.NODE_ENV !== 'test',
  });
  app.addHook('onClose', async () => {
    await database.end();
  });

  // Run daily by Vercel Cron, which sends CRON_SECRET as a bearer token.
  app.get('/v1/jobs/account-deletions', async (request, reply) => {
    if (!config.CRON_SECRET || request.headers.authorization !== `Bearer ${config.CRON_SECRET}`) {
      return reply.code(404).send({ error: { code: 'NOT_FOUND', message: 'Not found.' } });
    }
    return accountDeletion.executeDueDeletions();
  });

  return { app, config };
}
