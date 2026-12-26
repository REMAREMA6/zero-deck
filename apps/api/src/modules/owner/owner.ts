import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Pool } from 'pg';
import { z } from 'zod';
import type { SessionService } from '../identity/sessions.js';

export interface OwnerService {
  isOwner(accountId: string): Promise<boolean>;
  linkChecking(): Promise<boolean>;
  setLinkChecking(enabled: boolean): Promise<void>;
  setPro(email: string, active: boolean): Promise<boolean>;
}

export function createOwnerService(
  database: Pick<Pool, 'query'>,
  ownerEmails: string,
): OwnerService {
  const owners = ownerEmails
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return {
    async isOwner(accountId) {
      // A verified address is required, so registering the owner's email is not enough.
      const result = await database.query(
        `SELECT 1 FROM accounts
         WHERE account_id = $1 AND status = 'active'
           AND email_verified_at IS NOT NULL AND lower(email) = ANY($2)`,
        [accountId, owners],
      );
      return Boolean(result.rowCount);
    },
    async linkChecking() {
      const result = await database.query<{ enabled: boolean }>(
        `SELECT enabled FROM system_feature_controls WHERE feature_key = 'mvp03_url_check'`,
      );
      return result.rows[0]?.enabled ?? false;
    },
    async setLinkChecking(enabled) {
      await database.query(
        `INSERT INTO system_feature_controls (feature_key, enabled, state_status)
         VALUES ('mvp03_url_check', $1, 'fresh')
         ON CONFLICT (feature_key)
         DO UPDATE SET enabled = $1, state_status = 'fresh', updated_at = now()`,
        [enabled],
      );
    },
    async setPro(email, active) {
      const result = await database.query(
        `INSERT INTO account_entitlements (account_id, pro_active, state_status)
         SELECT account_id, $2, 'fresh' FROM accounts
         WHERE lower(email) = lower($1) AND status = 'active'
         ON CONFLICT (account_id)
         DO UPDATE SET pro_active = $2, state_status = 'fresh', updated_at = now()`,
        [email, active],
      );
      return Boolean(result.rowCount);
    },
  };
}

const ChangeSchema = z.union([
  z.object({ linkChecking: z.boolean() }).strict(),
  z.object({ email: z.string().email(), pro: z.boolean() }).strict(),
]);

export function registerOwnerRoutes(
  app: FastifyInstance,
  sessions: SessionService | undefined,
  service: OwnerService | undefined,
): void {
  async function isOwner(request: FastifyRequest): Promise<boolean> {
    const header = request.headers.authorization;
    if (!sessions || !service || !header?.startsWith('Bearer ')) return false;
    const principal = await sessions.authenticateToken(header.slice(7).trim());
    return principal ? service.isOwner(principal.accountId) : false;
  }
  const notFound = { error: { code: 'NOT_FOUND', message: 'Not found.' } };

  app.get('/v1/owner', async (request, reply) => {
    if (!(await isOwner(request))) return reply.code(404).send(notFound);
    return { linkChecking: await service!.linkChecking() };
  });

  app.post('/v1/owner', async (request, reply) => {
    if (!(await isOwner(request))) return reply.code(404).send(notFound);
    const change = ChangeSchema.safeParse(request.body);
    if (!change.success) {
      return reply.code(422).send({
        error: { code: 'VALIDATION_ERROR', message: 'The change is invalid.' },
      });
    }
    if ('linkChecking' in change.data) {
      await service!.setLinkChecking(change.data.linkChecking);
    } else if (!(await service!.setPro(change.data.email, change.data.pro))) {
      return reply.code(404).send({
        error: { code: 'ACCOUNT_NOT_FOUND', message: 'No account uses that email.' },
      });
    }
    return { ok: true };
  });
}
