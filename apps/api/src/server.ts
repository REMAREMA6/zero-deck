import { loadConfig } from './config.js';
import { buildApp } from './app.js';
import { createDatabasePool } from './db/pool.js';
import { createAccountRegistrationService } from './modules/identity/account-registration.js';
import { createEmailVerificationService } from './modules/identity/email-verification.js';
import { createSessionService } from './modules/identity/sessions.js';
import {
  createAccountDeletionService,
  createApprovedAccountDeletionPolicy,
} from './modules/identity/account-deletion.js';
import { createFreshAuthenticationGuard } from './modules/identity/fresh-authentication.js';

import { defaultPasswordPolicy } from './modules/identity/password-policy.js';
import { createCloudflareDnsProvider } from './modules/website/cloudflare-dns-provider.js';
import { createOwnerService } from './modules/owner/owner.js';

const config = loadConfig();
const database = createDatabasePool(config.DATABASE_URL);
const accountRegistration = createAccountRegistrationService(database, defaultPasswordPolicy);
const emailVerification = createEmailVerificationService(database, null, null);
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
  sessionService,
  accountDeletion,
  urlCheckProvider: createCloudflareDnsProvider(),
  ownerService: createOwnerService(database, config.OWNER_EMAILS),
  logger: config.NODE_ENV !== 'test',
});
app.addHook('onClose', async () => {
  await database.end();
});

try {
  await app.listen({ host: config.HOST, port: config.PORT });
} catch (error) {
  app.log.error({ err: error }, 'API startup failed');
  await app.close();
  process.exitCode = 1;
}
