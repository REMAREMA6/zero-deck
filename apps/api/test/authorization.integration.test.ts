import { randomUUID } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import { applyMigrations } from '../src/db/migrate.js';
import { createAuthorizationService } from '../src/modules/authorization/authorization.js';

const databaseUrl = process.env.DATABASE_URL;
const recordRuntimeEvidence = (record: Record<string, unknown>) => {
  const evidenceDir = process.env.EVIDENCE;
  if (evidenceDir) {
    appendFileSync(
      `${evidenceDir}/authorization-runtime-observations.ndjson`,
      `${JSON.stringify(record)}\\n`,
    );
  }
};
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl }) : null;
const gateStates = [
  { value: true, freshness: 'fresh' },
  { value: false, freshness: 'fresh' },
  { value: true, freshness: 'stale' },
  { value: true, freshness: 'unknown' },
  { value: null, freshness: null },
] as const;

describe('server-authoritative authorization gates', () => {
  beforeAll(async () => {
    if (!pool) throw new Error('DATABASE_URL is required for authorization integration tests.');
    await applyMigrations(pool, new URL('../migrations/', import.meta.url).pathname);
  });

  afterAll(async () => {
    await pool?.end();
  });

  const stateLabel = (state: (typeof gateStates)[number]) =>
    state.freshness === null ? 'missing' : `${String(state.value)}-${state.freshness}`;

  const matrixCases = gateStates.flatMap((permission) =>
    gateStates.flatMap((pro) =>
      gateStates.map((activation) => ({ permission, pro, activation })),
    ),
  );

  for (const [index, scenario] of matrixCases.entries()) {
    const caseId = `AUTH-${String(index + 1).padStart(3, '0')}`;
    const testName = `gate matrix ${caseId} permission ${stateLabel(scenario.permission)} pro ${stateLabel(scenario.pro)} activation ${stateLabel(scenario.activation)}`;

    it(testName, async () => {
      if (!pool) throw new Error('PostgreSQL is unavailable.');
      const authorization = createAuthorizationService(pool);
      const accountId = randomUUID();
      const featureKey = 'test.authorization.' + randomUUID();

      await pool.query(
        'INSERT INTO accounts (account_id, email, email_canonical) VALUES ($1, $2, $2)',
        [accountId, accountId + '@example.test'],
      );
      if (scenario.permission.freshness !== null) {
        await pool.query(
          'INSERT INTO account_permissions (account_id, permission_key, granted, state_status) VALUES ($1, $2, $3, $4)',
          [accountId, 'website.check', scenario.permission.value, scenario.permission.freshness],
        );
      }
      if (scenario.pro.freshness !== null) {
        await pool.query(
          'INSERT INTO account_entitlements (account_id, pro_active, state_status) VALUES ($1, $2, $3)',
          [accountId, scenario.pro.value, scenario.pro.freshness],
        );
      }
      if (scenario.activation.freshness !== null) {
        await pool.query(
          'INSERT INTO system_feature_controls (feature_key, enabled, state_status) VALUES ($1, $2, $3)',
          [featureKey, scenario.activation.value, scenario.activation.freshness],
        );
      }

      const decision = await authorization.authorize({
        accountId,
        permission: 'website.check',
        requirePro: true,
        featureKey,
      });
      const permitted = scenario.permission.value === true && scenario.permission.freshness === 'fresh';
      const proEligible = scenario.pro.value === true && scenario.pro.freshness === 'fresh';
      const activated = scenario.activation.value === true && scenario.activation.freshness === 'fresh';
      const expectedAllowed = permitted && proEligible && activated;

      let expectedDecision: { allowed: boolean; reason?: string };
      if (scenario.permission.freshness === null || scenario.permission.freshness === 'unknown') {
        expectedDecision = { allowed: false, reason: 'permission_unknown' };
      } else if (scenario.permission.freshness === 'stale') {
        expectedDecision = { allowed: false, reason: 'permission_stale' };
      } else if (scenario.permission.value === false) {
        expectedDecision = { allowed: false, reason: 'permission_denied' };
      } else if (scenario.pro.freshness === null || scenario.pro.freshness === 'unknown') {
        expectedDecision = { allowed: false, reason: 'entitlement_unknown' };
      } else if (scenario.pro.freshness === 'stale') {
        expectedDecision = { allowed: false, reason: 'entitlement_stale' };
      } else if (scenario.pro.value === false) {
        expectedDecision = { allowed: false, reason: 'pro_required' };
      } else if (scenario.activation.freshness === null || scenario.activation.freshness === 'unknown') {
        expectedDecision = { allowed: false, reason: 'activation_unknown' };
      } else if (scenario.activation.freshness === 'stale') {
        expectedDecision = { allowed: false, reason: 'activation_stale' };
      } else if (scenario.activation.value === false) {
        expectedDecision = { allowed: false, reason: 'activation_disabled' };
      } else {
        expectedDecision = { allowed: true };
      }

      expect(decision.allowed).toBe(expectedAllowed);
      expect(decision).toEqual(expectedDecision);
      const [permissionRows, entitlementRows, activationRows] = await Promise.all([
        pool.query(
          'SELECT granted, state_status FROM account_permissions WHERE account_id = $1 AND permission_key = $2',
          [accountId, 'website.check'],
        ),
        pool.query(
          'SELECT pro_active, state_status FROM account_entitlements WHERE account_id = $1',
          [accountId],
        ),
        pool.query(
          'SELECT enabled, state_status FROM system_feature_controls WHERE feature_key = $1',
          [featureKey],
        ),
      ]);
      recordRuntimeEvidence({
        scenario: 'authorization_matrix',
        caseId,
        gates: {
          permission: scenario.permission,
          proEntitlement: scenario.pro,
          ownerActivation: scenario.activation,
        },
        persistedRows: {
          permission: permissionRows.rows,
          proEntitlement: entitlementRows.rows,
          ownerActivation: activationRows.rows,
        },
        expected: expectedDecision,
        actual: decision,
        expectedAllowed,
      });
    });
  }

  it('denies disabled and unknown accounts and ignores client-supplied role or gate flags', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    const authorization = createAuthorizationService(pool);
    const unknownAccountDecision = await authorization.authorize({
      accountId: randomUUID(),
      permission: 'website.check',
    });
    expect(unknownAccountDecision).toEqual({
      allowed: false,
      reason: 'account_unknown',
    });

    const disabledId = randomUUID();
    await pool.query(
      "INSERT INTO accounts (account_id, email, email_canonical, status) VALUES ($1, $2, $2, 'disabled')",
      [disabledId, disabledId + '@example.test'],
    );
    const disabledAccountDecision = await authorization.authorize({
      accountId: disabledId,
      permission: 'website.check',
    });
    expect(disabledAccountDecision).toEqual({
      allowed: false,
      reason: 'account_disabled',
    });

    const activeId = randomUUID();
    await pool.query(
      'INSERT INTO accounts (account_id, email, email_canonical) VALUES ($1, $2, $2)',
      [activeId, activeId + '@example.test'],
    );
    const tampered = {
      accountId: activeId,
      permission: 'website.check',
      proActive: true,
      ownerActivation: true,
      role: 'admin',
    } as never;
    const tamperedAccountDecision = await authorization.authorize(tampered);
    expect(tamperedAccountDecision).toEqual({
      allowed: false,
      reason: 'permission_unknown',
    });
    recordRuntimeEvidence({
      scenario: 'account_and_client_claim_safeguards',
      unknownAccountDecision,
      disabledAccountDecision,
      tamperedAccountDecision,
      persistedDisabledAccount: (
        await pool.query('SELECT status FROM accounts WHERE account_id = $1', [disabledId])
      ).rows,
      clientSuppliedClaims: { proActive: true, ownerActivation: true, role: 'admin' },
    });
  });

  it('observes permission revocation on the next authorization evaluation', async () => {
    if (!pool) throw new Error('PostgreSQL is unavailable.');
    const accountId = randomUUID();
    await pool.query(
      'INSERT INTO accounts (account_id, email, email_canonical) VALUES ($1, $2, $2)',
      [accountId, accountId + '@example.test'],
    );
    await pool.query(
      "INSERT INTO account_permissions (account_id, permission_key, granted, state_status) VALUES ($1, 'website.check', true, 'fresh')",
      [accountId],
    );
    const authorization = createAuthorizationService(pool);
    const beforeRevocation = await authorization.authorize({
      accountId,
      permission: 'website.check',
    });
    expect(beforeRevocation).toEqual({ allowed: true });
    await pool.query(
      "UPDATE account_permissions SET granted = false, updated_at = now() WHERE account_id = $1 AND permission_key = 'website.check'",
      [accountId],
    );
    const afterRevocation = await authorization.authorize({
      accountId,
      permission: 'website.check',
    });
    expect(afterRevocation).toEqual({
      allowed: false,
      reason: 'permission_denied',
    });
    const persistedPermission = await pool.query(
      "SELECT granted, state_status FROM account_permissions WHERE account_id = $1 AND permission_key = 'website.check'",
      [accountId],
    );
    recordRuntimeEvidence({
      scenario: 'permission_revocation',
      beforeRevocation,
      afterRevocation,
      persistedPermission: persistedPermission.rows,
    });
  });

  it('denies protected operations when the authorization database is unavailable', async () => {
    const authorization = createAuthorizationService({
      connect: async () => {
        throw new Error('database unavailable');
      },
    } as never);
    const decision = await authorization.authorize({
      accountId: randomUUID(),
      permission: 'website.check',
    });
    expect(decision).toEqual({
      allowed: false,
      reason: 'unavailable',
    });
    recordRuntimeEvidence({
      scenario: 'authorization_database_unavailable',
      actual: decision,
      expected: { allowed: false, reason: 'unavailable' },
    });
  });

  it('rejects malformed permission identifiers without opening a database connection', async () => {
    let connected = false;
    const authorization = createAuthorizationService({
      connect: async () => {
        connected = true;
        throw new Error('must not connect');
      },
    } as never);
    const decision = await authorization.authorize({
      accountId: randomUUID(),
      permission: 'Admin *',
    });
    expect(decision).toEqual({
      allowed: false,
      reason: 'permission_unknown',
    });
    expect(connected).toBe(false);
    recordRuntimeEvidence({
      scenario: 'malformed_permission_identifier',
      suppliedPermission: 'Admin *',
      actual: decision,
      databaseConnectionAttempted: connected,
    });
  });
});
