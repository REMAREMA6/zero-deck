import { randomUUID } from 'node:crypto';
import { Writable } from 'node:stream';
import Fastify from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import { registerUrlCheckRoutes } from '../src/modules/website/url-check-routes.js';
import type { Pool } from 'pg';
import type { SessionService } from '../src/modules/identity/sessions.js';
import { createUrlCheckService } from '../src/modules/website/url-checking.js';

describe('website URL diagnostic redaction', () => {
  it('does not emit submitted URL path, query, fragment or session token in Fastify logs', async () => {
    const logChunks: string[] = [];
    const stream = new Writable({
      write(chunk, _encoding, callback) {
        logChunks.push(Buffer.from(chunk).toString('utf8'));
        callback();
      },
    });
    const app = Fastify({ logger: { level: 'info', stream } });
    const principal = { accountId: randomUUID(), sessionId: randomUUID() };
    const sessions = {
      authenticateToken: vi.fn(async () => principal),
    } as unknown as SessionService;
    const service = {
      check: vi.fn(async () => ({
        status: 'completed' as const,
        verdict: 'no_match',
        explanation: 'No known match was returned.',
      })),
    };

    registerUrlCheckRoutes(app, sessions, service);

    const submittedUrl =
      'https://reputation.example/private-path-sentinel?access_token=query-secret-sentinel#fragment-secret-sentinel';
    const response = await app.inject({
      method: 'POST',
      url: '/v1/url-checks',
      headers: { authorization: 'Bearer session-token-sentinel' },
      payload: { url: submittedUrl, consent: true },
    });

    await app.close();

    expect(response.statusCode).toBe(200);
    expect(service.check).toHaveBeenCalledWith(principal.accountId, submittedUrl, true);
    expect(await response.json()).toEqual({
      verdict: 'no_match',
      explanation: 'No known match was returned.',
    });

    const logs = logChunks.join('');
    for (const sensitiveValue of [
      'private-path-sentinel',
      'access_token',
      'query-secret-sentinel',
      'fragment-secret-sentinel',
      'session-token-sentinel',
    ]) {
      expect(logs).not.toContain(sensitiveValue);
    }
  });

  it('rejects credential-bearing URLs without logging credentials or sensitive components', async () => {
    const logChunks: string[] = [];
    const stream = new Writable({
      write(chunk, _encoding, callback) {
        logChunks.push(Buffer.from(chunk).toString('utf8'));
        callback();
      },
    });
    const app = Fastify({ logger: { level: 'info', stream } });
    const principal = { accountId: randomUUID(), sessionId: randomUUID() };
    const sessions = {
      authenticateToken: vi.fn(async () => principal),
    } as unknown as SessionService;
    const database = { connect: vi.fn() };
    const lookup = vi.fn();
    const service = createUrlCheckService(
      database as unknown as Pick<Pool, 'connect'>,
      { lookup },
    );

    registerUrlCheckRoutes(app, sessions, service);

    const response = await app.inject({
      method: 'POST',
      url: '/v1/url-checks',
      headers: { authorization: 'Bearer session-token-sentinel' },
      payload: {
        url: 'https://username-sentinel:password-sentinel@example.test/private-path-sentinel?access_token=query-secret-sentinel',
        consent: true,
      },
    });

    await app.close();

    expect(response.statusCode).toBe(422);
    expect(database.connect).not.toHaveBeenCalled();
    expect(lookup).not.toHaveBeenCalled();

    const logs = logChunks.join('');
    for (const sensitiveValue of [
      'username-sentinel',
      'password-sentinel',
      'private-path-sentinel',
      'access_token',
      'query-secret-sentinel',
      'session-token-sentinel',
    ]) {
      expect(logs).not.toContain(sensitiveValue);
    }
  });
});
