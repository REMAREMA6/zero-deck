import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import { applyMigrations } from '../src/db/migrate.js';
import { buildApp } from '../src/app.js';
import { createAccountRegistrationService } from '../src/modules/identity/account-registration.js';
import {
  ACCOUNT_DELETION_CONFIRMATION,
  AccountDeletionUnavailableError,
  createAccountDeletionService,
} from '../src/modules/identity/account-deletion.js';
import { createFreshAuthenticationGuard } from '../src/modules/identity/fresh-authentication.js';
import { createSessionService } from '../src/modules/identity/sessions.js';

const databaseUrl = process.env.DATABASE_URL;
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl }) : null;
const registrationPolicy = { assertAccepted: () => undefined };

describe('policy-gated account deletion with PostgreSQL', () => {
  beforeAll(async () => {
    if (!pool) throw new Error('DATABASE_URL is required for account-deletion tests.');
    await applyMigrations(pool, new URL('../migrations/', import.meta.url).pathname);
  });

  afterAll(async () => {
    await pool?.end();
  });

  it('requires an explicit schedule and retention reason before changing account state', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    const email = 'DeletionPolicy-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const account = await pool.query<{ account_id: string }>(
      'SELECT account_id FROM accounts WHERE email_canonical = $1',
      [email],
    );
    const accountId = account.rows[0]!.account_id;
    const sessions = createSessionService(pool);
    const issued = await sessions.authenticate(email, 'current-password');
    expect(issued).not.toBeNull();

    const deletion = createAccountDeletionService(pool, createFreshAuthenticationGuard(pool), null);
    await expect(
      deletion.requestDeletion({
        accountId,
        currentPassword: 'current-password',
        confirmation: ACCOUNT_DELETION_CONFIRMATION,
      }),
    ).rejects.toBeInstanceOf(AccountDeletionUnavailableError);

    const state = await pool.query<{ status: string }>(
      'SELECT status FROM accounts WHERE account_id = $1',
      [accountId],
    );
    expect(state.rows[0]?.status).toBe('active');
    const restoredSession = await sessions.authenticateToken(issued!.sessionToken);
    expect(restoredSession).not.toBeNull();
    const deletionRequests = await pool.query(
      'SELECT 1 FROM account_deletion_requests WHERE account_id = $1',
      [accountId],
    );
    expect(deletionRequests.rowCount).toBe(0);
    console.log(
      '[CI-024 runtime observation]',
      JSON.stringify({
        accountStatus: state.rows[0]?.status,
        existingSessionValid: restoredSession !== null,
        deletionRequestRows: deletionRequests.rowCount,
        outcome: 'policy_unavailable_no_state_change',
      }),
    );
  });

  it('requires fresh password authentication and schedules deletion without claiming it is complete', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    let now = new Date('2026-11-28T12:00:00.000Z');
    const email = 'DeletionFlow-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const sessions = createSessionService(pool, () => now);
    const issued = await sessions.authenticate(email, 'current-password');
    expect(issued).not.toBeNull();

    const deletionDueAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const scheduledAuditRetainUntil = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const deletion = createAccountDeletionService(
      pool,
      createFreshAuthenticationGuard(pool),
      {
        resolveSchedule: async () => ({
          deletionDueAt,
          auditRetention: {
            purpose: 'Test-only deletion audit',
            reason: 'Verify scheduled account closure in integration tests',
            retainUntil: scheduledAuditRetainUntil,
          },
        }),
      },
      () => now,
    );
    const app = buildApp({ database: pool, sessionService: sessions, accountDeletion: deletion });

    try {
      const wrongPassword = await app.inject({
        method: 'POST',
        url: '/v1/account/deletion',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
        payload: {
          currentPassword: 'incorrect-password',
          confirmation: ACCOUNT_DELETION_CONFIRMATION,
        },
      });
      expect(wrongPassword.statusCode).toBe(401);

      const request = await app.inject({
        method: 'POST',
        url: '/v1/account/deletion',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
        payload: {
          currentPassword: 'current-password',
          confirmation: ACCOUNT_DELETION_CONFIRMATION,
        },
      });
      expect(request.statusCode).toBe(202);
      expect(request.json()).toEqual({
        status: 'deletion_scheduled',
        accessDisabled: true,
        sessionsRevoked: true,
        deletionDueAt: deletionDueAt.toISOString(),
        personalDataDeleted: false,
      });

      const sessionAfterRequest = await sessions.authenticateToken(issued!.sessionToken);
      expect(sessionAfterRequest).toBeNull();
      const passwordLoginAfterRequest = await sessions.authenticate(email, 'current-password');
      expect(passwordLoginAfterRequest).toBeNull();

      const requestRow = await pool.query<{
        status: string;
        deletion_due_at: Date;
        audit_retention_purpose: string;
        audit_retention_reason: string;
        audit_retain_until: Date;
      }>(
        `SELECT status, deletion_due_at, audit_retention_purpose,
                audit_retention_reason, audit_retain_until
         FROM account_deletion_requests WHERE account_id = $1`,
        [issued!.accountId],
      );
      expect(requestRow.rows[0]).toMatchObject({
        status: 'scheduled',
        deletion_due_at: deletionDueAt,
        audit_retention_purpose: 'Test-only deletion audit',
        audit_retention_reason: 'Verify scheduled account closure in integration tests',
        audit_retain_until: scheduledAuditRetainUntil,
      });

      const beforeDue = await deletion.executeDueDeletions();
      expect(beforeDue.deletedAccounts).toBe(0);
      expect(beforeDue.expiredAuditRecords).toBe(0);
      const accountBeforeDue = await pool.query('SELECT 1 FROM accounts WHERE account_id = $1', [
        issued!.accountId,
      ]);
      expect(accountBeforeDue.rowCount).toBe(1);

      // Simulate a delayed daily scheduler: the audit period starts at actual deletion,
      // not at the earlier scheduled due time.
      now = new Date(deletionDueAt.getTime() + 36 * 60 * 60 * 1000);
      const expectedAuditRetainUntil = new Date('2027-12-30T00:00:00.000Z');
      const executed = await deletion.executeDueDeletions();
      expect(executed.deletedAccounts).toBe(1);
      expect(executed.expiredAuditRecords).toBe(0);

      const accountAfterDue = await pool.query('SELECT 1 FROM accounts WHERE account_id = $1', [
        issued!.accountId,
      ]);
      expect(accountAfterDue.rowCount).toBe(0);
      const credentialsAfterDue = await pool.query(
        'SELECT 1 FROM account_credentials WHERE account_id = $1',
        [issued!.accountId],
      );
      const sessionsAfterDue = await pool.query('SELECT 1 FROM sessions WHERE account_id = $1', [
        issued!.accountId,
      ]);
      expect(credentialsAfterDue.rowCount).toBe(0);
      expect(sessionsAfterDue.rowCount).toBe(0);
      const retainedAudit = await pool.query<{
        account_id: string | null;
        status: string;
        completed_at: Date | null;
        audit_retention_reason: string;
        audit_retain_until: Date;
      }>(
        `SELECT account_id, status, completed_at, audit_retention_reason, audit_retain_until
         FROM account_deletion_requests WHERE deletion_due_at = $1`,
        [deletionDueAt],
      );
      expect(retainedAudit.rows[0]).toMatchObject({
        account_id: null,
        status: 'completed',
        audit_retention_reason: 'Verify scheduled account closure in integration tests',
        audit_retain_until: expectedAuditRetainUntil,
      });
      expect(retainedAudit.rows[0]?.completed_at).toBeInstanceOf(Date);

      now = expectedAuditRetainUntil;
      const expired = await deletion.executeDueDeletions();
      expect(expired.deletedAccounts).toBe(0);
      expect(expired.expiredAuditRecords).toBe(1);
      console.log(
        '[CI-025 runtime observation]',
        JSON.stringify({
          wrongPasswordStatus: wrongPassword.statusCode,
          requestStatus: request.statusCode,
          requestBody: request.json(),
          sessionAfterRequestValid: sessionAfterRequest !== null,
          passwordLoginAfterRequestValid: passwordLoginAfterRequest !== null,
          accountBeforeDueRows: accountBeforeDue.rowCount,
          dueExecution: executed,
          accountAfterDueRows: accountAfterDue.rowCount,
          credentialsAfterDueRows: credentialsAfterDue.rowCount,
          sessionsAfterDueRows: sessionsAfterDue.rowCount,
          retainedAudit: {
            accountId: retainedAudit.rows[0]?.account_id,
            status: retainedAudit.rows[0]?.status,
            completedAt: retainedAudit.rows[0]?.completed_at?.toISOString(),
            retainUntil: retainedAudit.rows[0]?.audit_retain_until?.toISOString(),
          },
          expiredExecution: expired,
        }),
      );
    } finally {
      await app.close();
    }
  });

  it('rejects an unconfirmed deletion request without disabling the account', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    const email = 'DeletionConfirm-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const sessions = createSessionService(pool);
    const issued = await sessions.authenticate(email, 'current-password');
    const deletion = createAccountDeletionService(pool, createFreshAuthenticationGuard(pool), {
      resolveSchedule: async (_accountId, requestedAt) => ({
        deletionDueAt: new Date(requestedAt.getTime() + 60_000),
        auditRetention: {
          purpose: 'Test-only',
          reason: 'Test confirmation boundary',
          retainUntil: new Date(requestedAt.getTime() + 120_000),
        },
      }),
    });
    const app = buildApp({ database: pool, sessionService: sessions, accountDeletion: deletion });

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/v1/account/deletion',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
        payload: { currentPassword: 'current-password', confirmation: 'delete' },
      });
      expect(response.statusCode).toBe(422);
      const account = await pool.query<{ status: string }>(
        'SELECT status FROM accounts WHERE account_id = $1',
        [issued!.accountId],
      );
      expect(account.rows[0]?.status).toBe('active');
      const stillValidSession = await sessions.authenticateToken(issued!.sessionToken);
      expect(stillValidSession).not.toBeNull();
      const deletionRequests = await pool.query(
        'SELECT 1 FROM account_deletion_requests WHERE account_id = $1',
        [issued!.accountId],
      );
      expect(deletionRequests.rowCount).toBe(0);
      console.log(
        '[CI-026 runtime observation]',
        JSON.stringify({
          responseStatus: response.statusCode,
          accountStatus: account.rows[0]?.status,
          existingSessionValid: stillValidSession !== null,
          deletionRequestRows: deletionRequests.rowCount,
        }),
      );
    } finally {
      await app.close();
    }
  });

  it('rejects an invalid deletion schedule without mutating account state', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    const now = new Date('2026-11-28T12:00:00.000Z');
    const email = 'CI027-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const sessions = createSessionService(pool, () => now);
    const issued = await sessions.authenticate(email, 'current-password');
    const deletion = createAccountDeletionService(
      pool,
      createFreshAuthenticationGuard(pool),
      {
        resolveSchedule: async () => ({
          deletionDueAt: now,
          auditRetention: {
            purpose: 'test',
            reason: 'invalid',
            retainUntil: new Date('2027-01-01T00:00:00.000Z'),
          },
        }),
      },
      () => now,
    );
    const app = buildApp({ database: pool, sessionService: sessions, accountDeletion: deletion });

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/v1/account/deletion',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
        payload: {
          currentPassword: 'current-password',
          confirmation: ACCOUNT_DELETION_CONFIRMATION,
        },
      });
      const account = await pool.query<{ status: string }>(
        'SELECT status FROM accounts WHERE account_id = $1',
        [issued!.accountId],
      );
      const session = await sessions.authenticateToken(issued!.sessionToken);
      const rows = await pool.query(
        'SELECT 1 FROM account_deletion_requests WHERE account_id = $1',
        [issued!.accountId],
      );
      console.log(
        '[CI-027 runtime observation]',
        JSON.stringify({
          status: response.statusCode,
          body: response.json(),
          accountStatus: account.rows[0]?.status,
          sessionValid: session !== null,
          deletionRequestRows: rows.rowCount,
        }),
      );
      expect(response.statusCode).toBe(503);
      expect(account.rows[0]?.status).toBe('active');
      expect(session).not.toBeNull();
      expect(rows.rowCount).toBe(0);
    } finally {
      await app.close();
    }
  });

  it('preserves account state when the policy resolver throws', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    const email = 'CI028-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const sessions = createSessionService(pool);
    const issued = await sessions.authenticate(email, 'current-password');
    const deletion = createAccountDeletionService(
      pool,
      createFreshAuthenticationGuard(pool),
      {
        resolveSchedule: async () => {
          throw new Error('policy resolver test failure');
        },
      },
    );
    const app = buildApp({ database: pool, sessionService: sessions, accountDeletion: deletion });

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/v1/account/deletion',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
        payload: {
          currentPassword: 'current-password',
          confirmation: ACCOUNT_DELETION_CONFIRMATION,
        },
      });
      const account = await pool.query<{ status: string }>(
        'SELECT status FROM accounts WHERE account_id = $1',
        [issued!.accountId],
      );
      const session = await sessions.authenticateToken(issued!.sessionToken);
      const rows = await pool.query(
        'SELECT 1 FROM account_deletion_requests WHERE account_id = $1',
        [issued!.accountId],
      );
      console.log(
        '[CI-028 runtime observation]',
        JSON.stringify({
          status: response.statusCode,
          body: response.json(),
          accountStatus: account.rows[0]?.status,
          sessionValid: session !== null,
          deletionRequestRows: rows.rowCount,
        }),
      );
      expect(response.statusCode).toBe(500);
      expect(account.rows[0]?.status).toBe('active');
      expect(session).not.toBeNull();
      expect(rows.rowCount).toBe(0);
    } finally {
      await app.close();
    }
  });

  it('does not repeat deletion when the due-deletion worker is rerun', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    let now = new Date();
    const deletionDueAt = new Date(now.getTime() + 1000);
    const email = 'CI029-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const sessions = createSessionService(pool, () => now);
    const issued = await sessions.authenticate(email, 'current-password');
    const deletion = createAccountDeletionService(
      pool,
      createFreshAuthenticationGuard(pool),
      {
        resolveSchedule: async () => ({
          deletionDueAt,
          auditRetention: {
            purpose: 'test',
            reason: 'idempotency',
            retainUntil: new Date('2028-01-01T00:00:00.000Z'),
          },
        }),
      },
      () => now,
    );
    await deletion.requestDeletion({
      accountId: issued!.accountId,
      currentPassword: 'current-password',
      confirmation: ACCOUNT_DELETION_CONFIRMATION,
    });
    now = new Date(now.getTime() + 2000);
    const first = await deletion.executeDueDeletions();
    const second = await deletion.executeDueDeletions();
    const account = await pool.query('SELECT 1 FROM accounts WHERE account_id = $1', [
      issued!.accountId,
    ]);
    const audit = await pool.query<{ status: string; account_id: string | null }>(
      'SELECT status, account_id FROM account_deletion_requests WHERE deletion_due_at = $1',
      [deletionDueAt],
    );
    console.log(
      '[CI-029 runtime observation]',
      JSON.stringify({
        first,
        second,
        accountRows: account.rowCount,
        auditRows: audit.rowCount,
        auditStatus: audit.rows[0]?.status,
        auditAccountId: audit.rows[0]?.account_id,
      }),
    );
    expect(first.deletedAccounts).toBe(1);
    expect(second.deletedAccounts).toBe(0);
    expect(account.rowCount).toBe(0);
    expect(audit.rowCount).toBe(1);
    expect(audit.rows[0]?.status).toBe('completed');
    expect(audit.rows[0]?.account_id).toBeNull();
  });

  it('processes one due deletion only once across concurrent workers', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    let now = new Date();
    const deletionDueAt = new Date(now.getTime() + 1000);
    const email = 'CI030-' + randomUUID() + '@example.test';
    await createAccountRegistrationService(pool, registrationPolicy).register({
      email,
      password: 'current-password',
    });
    const sessions = createSessionService(pool, () => now);
    const issued = await sessions.authenticate(email, 'current-password');
    const deletion = createAccountDeletionService(
      pool,
      createFreshAuthenticationGuard(pool),
      {
        resolveSchedule: async () => ({
          deletionDueAt,
          auditRetention: {
            purpose: 'test',
            reason: 'concurrent workers',
            retainUntil: new Date('2028-01-01T00:00:00.000Z'),
          },
        }),
      },
      () => now,
    );
    await deletion.requestDeletion({
      accountId: issued!.accountId,
      currentPassword: 'current-password',
      confirmation: ACCOUNT_DELETION_CONFIRMATION,
    });
    now = new Date(now.getTime() + 2000);
    const [first, second] = await Promise.all([
      deletion.executeDueDeletions(),
      deletion.executeDueDeletions(),
    ]);
    const account = await pool.query('SELECT 1 FROM accounts WHERE account_id = $1', [
      issued!.accountId,
    ]);
    const audit = await pool.query<{ status: string; account_id: string | null }>(
      'SELECT status, account_id FROM account_deletion_requests WHERE deletion_due_at = $1',
      [deletionDueAt],
    );
    console.log(
      '[CI-030 runtime observation]',
      JSON.stringify({
        first,
        second,
        totalDeleted: first.deletedAccounts + second.deletedAccounts,
        accountRows: account.rowCount,
        auditRows: audit.rowCount,
        auditStatus: audit.rows[0]?.status,
        auditAccountId: audit.rows[0]?.account_id,
      }),
    );
    expect(first.deletedAccounts + second.deletedAccounts).toBe(1);
    expect(account.rowCount).toBe(0);
    expect(audit.rowCount).toBe(1);
    expect(audit.rows[0]?.status).toBe('completed');
    expect(audit.rows[0]?.account_id).toBeNull();
  });
});
