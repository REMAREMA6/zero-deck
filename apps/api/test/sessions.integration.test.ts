import { createHash, randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { Pool } from 'pg';
import { applyMigrations } from '../src/db/migrate.js';
import { buildApp } from '../src/app.js';
import { createAccountRegistrationService } from '../src/modules/identity/account-registration.js';
import {
  createSessionService,
  SESSION_ABSOLUTE_LIFETIME_MS,
  SESSION_INACTIVITY_WINDOW_MS,
} from '../src/modules/identity/sessions.js';

const databaseUrl = process.env.DATABASE_URL;
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl }) : null;
const testPasswordPolicy = { assertAccepted: (_password: string) => undefined };
const registration = pool ? createAccountRegistrationService(pool, testPasswordPolicy) : null;
let now = new Date();
const sessions = pool ? createSessionService(pool, () => now) : null;
const app = pool && sessions ? buildApp({ database: pool, sessionService: sessions }) : null;

async function createAccount(email: string, password = 'test-only-password') {
  if (!registration) throw new Error('PostgreSQL test dependency is unavailable.');
  await registration.register({ email, password });
}

describe('shared account sessions with PostgreSQL', () => {
  beforeAll(async () => {
    if (!pool) throw new Error('DATABASE_URL is required for session integration tests.');
    await applyMigrations(pool, new URL('../migrations/', import.meta.url).pathname);
  });

  beforeEach(() => {
    now = new Date();
  });

  afterAll(async () => {
    await app?.close();
    await pool?.end();
  });

  it('authenticates across clients and stores only a hash of the opaque session token', async () => {
    if (!pool || !app) throw new Error('PostgreSQL test dependencies are unavailable.');

    const email = 'Session-' + randomUUID() + '@Example.com';
    const password = 'test-only-password';
    await createAccount(email, password);

    const login = await app.inject({
      method: 'POST',
      url: '/v1/sessions',
      payload: { email, password },
    });

    expect(login.statusCode).toBe(201);
    const issued = login.json<{
      sessionToken: string;
      sessionId: string;
      accountId: string;
      absoluteExpiresAt: string;
    }>();
    expect(issued.sessionToken).toBeTruthy();
    expect(issued.absoluteExpiresAt).toBe(
      new Date(now.getTime() + SESSION_ABSOLUTE_LIFETIME_MS).toISOString(),
    );

    const stored = await pool.query<{ token_hash: string }>(
      'SELECT token_hash FROM sessions WHERE session_id = $1',
      [issued.sessionId],
    );
    expect(stored.rowCount).toBe(1);
    expect(stored.rows[0]?.token_hash).toBe(
      createHash('sha256').update(issued.sessionToken).digest('hex'),
    );
    expect(stored.rows[0]?.token_hash).not.toBe(issued.sessionToken);

    const profile = await app.inject({
      method: 'GET',
      url: '/v1/session',
      headers: { authorization: 'Bearer ' + issued.sessionToken },
    });
    expect(profile.statusCode).toBe(200);
    expect(profile.json()).toEqual({
      accountId: issued.accountId,
      sessionId: issued.sessionId,
      email,
      emailVerified: false,
    });

    const wrongPassword = await app.inject({
      method: 'POST',
      url: '/v1/sessions',
      payload: { email, password: 'incorrect-password' },
    });
    const unknownAccount = await app.inject({
      method: 'POST',
      url: '/v1/sessions',
      payload: { email: 'missing-' + randomUUID() + '@example.com', password },
    });
    expect(wrongPassword.statusCode).toBe(401);
    expect(unknownAccount.statusCode).toBe(401);
    expect(wrongPassword.json()).toEqual(unknownAccount.json());

    const logout = await app.inject({
      method: 'DELETE',
      url: '/v1/sessions/current',
      headers: { authorization: 'Bearer ' + issued.sessionToken },
    });
    expect(logout.statusCode).toBe(204);

    const afterLogout = await app.inject({
      method: 'GET',
      url: '/v1/session',
      headers: { authorization: 'Bearer ' + issued.sessionToken },
    });
    expect(afterLogout.statusCode).toBe(401);
  });

  it('resolves Web and Android sign-ins to the same account principal', async () => {
    if (!app || !pool) throw new Error('PostgreSQL test dependencies are unavailable.');

    const email = 'CrossClient-' + randomUUID() + '@example.com';
    await createAccount(email);
    const webSignIn = await app.inject({
      method: 'POST',
      url: '/v1/sessions',
      payload: { email, password: 'test-only-password' },
    });
    const androidSignIn = await app.inject({
      method: 'POST',
      url: '/v1/sessions',
      payload: { email, password: 'test-only-password' },
    });

    expect(webSignIn.statusCode).toBe(201);
    expect(androidSignIn.statusCode).toBe(201);
    const webSession = webSignIn.json<{ accountId: string; sessionId: string }>();
    const androidSession = androidSignIn.json<{ accountId: string; sessionId: string }>();
    expect(webSession.accountId).toBe(androidSession.accountId);
    expect(webSession.sessionId).not.toBe(androidSession.sessionId);

    const principals = await pool.query<{ account_id: string; count: string }>(
      `SELECT account_id, count(*)::text AS count
       FROM sessions
       WHERE account_id = $1
       GROUP BY account_id`,
      [webSession.accountId],
    );
    expect(principals.rows[0]?.count).toBe('2');
  });

  it('denies protected session access when the authentication database dependency fails', async () => {
    const failingApp = buildApp({
      database: {
        query: vi.fn(async () => {
          throw new Error('database unavailable');
        }),
      } as never,
      sessionService: {
        authenticate: vi.fn(),
        authenticateToken: vi.fn(async () => {
          throw new Error('authentication database unavailable');
        }),
        rotateCurrent: vi.fn(),
        revokeCurrent: vi.fn(),
        revokeAll: vi.fn(),
        revokeSession: vi.fn(),
      },
    });

    try {
      const response = await failingApp.inject({
        method: 'GET',
        url: '/v1/session',
        headers: { authorization: 'Bearer opaque-token' },
      });
      expect(response.statusCode).toBe(500);
      expect(response.json()).toEqual({
        error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed.' },
      });
    } finally {
      await failingApp.close();
    }
  });

  it('enforces the seven-day inactivity and thirty-day absolute session limits', async () => {
    if (!sessions) throw new Error('Session service is unavailable.');

    const inactivityEmail = 'Inactive-' + randomUUID() + '@example.com';
    await createAccount(inactivityEmail);
    const inactivitySession = await sessions.authenticate(inactivityEmail, 'test-only-password');
    expect(inactivitySession).not.toBeNull();

    now = new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000);
    expect(await sessions.authenticateToken(inactivitySession!.sessionToken)).not.toBeNull();

    now = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);
    expect(await sessions.authenticateToken(inactivitySession!.sessionToken)).toBeNull();

    const absoluteEmail = 'Absolute-' + randomUUID() + '@example.com';
    now = new Date();
    const absoluteStart = new Date(now);
    await createAccount(absoluteEmail);
    const absoluteSession = await sessions.authenticate(absoluteEmail, 'test-only-password');
    expect(absoluteSession).not.toBeNull();

    for (let day = 6; day <= 24; day += 6) {
      now = new Date(absoluteStart.getTime() + day * 24 * 60 * 60 * 1000);
      expect(await sessions.authenticateToken(absoluteSession!.sessionToken)).not.toBeNull();
    }

    now = new Date(absoluteStart.getTime() + 29 * 24 * 60 * 60 * 1000);
    expect(await sessions.authenticateToken(absoluteSession!.sessionToken)).not.toBeNull();

    now = new Date(absoluteStart.getTime() + 31 * 24 * 60 * 60 * 1000);
    expect(await sessions.authenticateToken(absoluteSession!.sessionToken)).toBeNull();
    expect(SESSION_INACTIVITY_WINDOW_MS).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it('supports individual-session revocation and logout-all', async () => {
    if (!sessions) throw new Error('Session service is unavailable.');

    const email = 'Revoke-' + randomUUID() + '@example.com';
    await createAccount(email);
    const first = await sessions.authenticate(email, 'test-only-password');
    const second = await sessions.authenticate(email, 'test-only-password');
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();

    await sessions.revokeSession(first!.accountId, first!.sessionId);
    expect(await sessions.authenticateToken(first!.sessionToken)).toBeNull();
    expect(await sessions.authenticateToken(second!.sessionToken)).not.toBeNull();

    const logoutAll = await app!.inject({
      method: 'POST',
      url: '/v1/sessions/logout-all',
      headers: { authorization: 'Bearer ' + second!.sessionToken },
    });
    expect(logoutAll.statusCode).toBe(204);
    expect(await sessions.authenticateToken(second!.sessionToken)).toBeNull();
  });

  it('rotates the current credential atomically and rejects the superseded token', async () => {
    if (!pool || !app || !sessions) {
      throw new Error('PostgreSQL test dependencies are unavailable.');
    }

    const email = 'Rotate-' + randomUUID() + '@example.com';
    await createAccount(email);
    const issued = await sessions.authenticate(email, 'test-only-password');
    expect(issued).not.toBeNull();

    const rotation = await app.inject({
      method: 'POST',
      url: '/v1/sessions/current/rotate',
      headers: { authorization: 'Bearer ' + issued!.sessionToken },
    });
    expect(rotation.statusCode).toBe(200);
    const rotated = rotation.json<{
      sessionToken: string;
      sessionId: string;
      accountId: string;
      absoluteExpiresAt: string;
    }>();

    expect(rotated.sessionToken).not.toBe(issued!.sessionToken);
    expect(rotated.sessionId).toBe(issued!.sessionId);
    expect(rotated.accountId).toBe(issued!.accountId);
    expect(rotated.absoluteExpiresAt).toBe(issued!.absoluteExpiresAt.toISOString());

    const oldCredential = await app.inject({
      method: 'GET',
      url: '/v1/session',
      headers: { authorization: 'Bearer ' + issued!.sessionToken },
    });
    const newCredential = await app.inject({
      method: 'GET',
      url: '/v1/session',
      headers: { authorization: 'Bearer ' + rotated.sessionToken },
    });
    expect(oldCredential.statusCode).toBe(401);
    expect(newCredential.statusCode).toBe(200);

    const persisted = await pool.query<{ token_hash: string }>(
      'SELECT token_hash FROM sessions WHERE session_id = $1',
      [issued!.sessionId],
    );
    expect(persisted.rows[0]?.token_hash).toBe(
      createHash('sha256').update(rotated.sessionToken).digest('hex'),
    );
    expect(persisted.rows[0]?.token_hash).not.toBe(rotated.sessionToken);
  });

  it('allows only one concurrent rotation of the same session credential', async () => {
    if (!pool || !app || !sessions) {
      throw new Error('PostgreSQL test dependencies are unavailable.');
    }

    const email = 'RotateRace-' + randomUUID() + '@example.com';
    await createAccount(email);
    const issued = await sessions.authenticate(email, 'test-only-password');
    expect(issued).not.toBeNull();

    const responses = await Promise.all([
      app.inject({
        method: 'POST',
        url: '/v1/sessions/current/rotate',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
      }),
      app.inject({
        method: 'POST',
        url: '/v1/sessions/current/rotate',
        headers: { authorization: 'Bearer ' + issued!.sessionToken },
      }),
    ]);

    expect(responses.map((response) => response.statusCode).sort()).toEqual([200, 401]);
  });

  it('denies existing sessions and new sign-in after account disablement', async () => {
    if (!pool || !sessions) throw new Error('PostgreSQL test dependencies are unavailable.');

    const email = 'Disabled-' + randomUUID() + '@example.com';
    await createAccount(email);
    const session = await sessions.authenticate(email, 'test-only-password');
    expect(session).not.toBeNull();

    await pool.query('UPDATE accounts SET status = $2 WHERE account_id = $1', [
      session!.accountId,
      'disabled',
    ]);

    expect(await sessions.authenticateToken(session!.sessionToken)).toBeNull();
    expect(await sessions.authenticate(email, 'test-only-password')).toBeNull();
  });
  it('returns sanitized failures when the authentication database is unavailable', async () => {
    const failingApp = buildApp({
      database: {
        query: vi.fn(async () => {
          throw new Error('database unavailable; credential=must-not-leak');
        }),
      } as never,
      sessionService: {
        authenticate: vi.fn(async () => {
          throw new Error('database unavailable; password=must-not-leak');
        }),
        authenticateToken: vi.fn(async () => {
          throw new Error('database unavailable; token=must-not-leak');
        }),
        rotateCurrent: vi.fn(async () => {
          throw new Error('database unavailable; token=must-not-leak');
        }),
        revokeCurrent: vi.fn(),
        revokeAll: vi.fn(),
        revokeSession: vi.fn(),
      },
    });

    try {
      const signIn = await failingApp.inject({
        method: 'POST',
        url: '/v1/sessions',
        payload: { email: 'person@example.test', password: 'secret-password' },
      });
      const profile = await failingApp.inject({
        method: 'GET',
        url: '/v1/session',
        headers: { authorization: 'Bearer secret-token' },
      });
      const rotation = await failingApp.inject({
        method: 'POST',
        url: '/v1/sessions/current/rotate',
        headers: { authorization: 'Bearer secret-token' },
      });

      for (const response of [signIn, profile, rotation]) {
        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({
          error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed.' },
        });
        expect(response.body).not.toContain('must-not-leak');
        expect(response.body).not.toContain('secret-password');
        expect(response.body).not.toContain('secret-token');
      }
    } finally {
      await failingApp.close();
    }
  });

});
