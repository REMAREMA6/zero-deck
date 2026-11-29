# Developer Execution Plan — ZeroDeck Core Product

**Plan owner:** Developer Agent  
**Architect source:** openspec/changes/core-product-architecture/  
**Status:** Active  
**Implementation branch:** `main` (Owner's direct-main working policy)  
**Scope:** Core product; no hosted integrations/deployment.

## Overview

Continue the existing first-party ZeroDeck implementation. The monorepo, API, PostgreSQL migrations, shared contracts and CI already exist. The Owner has also supplied an existing screen implementation in `lordwhitefire/Zerodek`; preserve and integrate those screens rather than treating the UI as an empty surface. First complete Architect outcome 1.6 (upstream-workspace and implementation reconciliation), then continue the independent 4.3 evidence task and schedule UI integration outcome 2.7 before further UI implementation. Keep each increment testable in GitHub Actions.

## Inherited architecture baseline and Developer-selected engineering approach

The following are inherited constraints, not blank Developer choices: Expo + React Native + TypeScript for Android; a separate React/Next.js + TypeScript Web client; shared TypeScript contracts/domain/validation where appropriate; first-party ZeroDeck backend and authentication; PostgreSQL for core/CI; Neon as the preferred later managed PostgreSQL integration. The PM platform/integration assessment is the upstream source, and the Architect adopted this baseline in D11. A material deviation requires an Architect decision and Product Owner review.

The PM assessment itself labels its client stack as a leading recommendation rather than a final approved architecture. The Owner directed the Architect to carry it forward as the inherited baseline. Do not describe the stack as undecided or as a free Developer selection.

| Area | Selection | Reason / boundary |
|---|---|---|
| Runtime | Node.js 24 LTS for server and CI | Supported by current Next.js/Expo tooling; stable LTS line |
| Workspace | pnpm workspaces | One lockfile, shared packages, reproducible CI |
| Web | Next.js App Router + TypeScript | Server-capable React web app; no Vercel coupling |
| Android | Expo SDK 58 + React Native + TypeScript | Native Android client with access to Android platform adapters |
| Backend | Fastify modular monolith, Node runtime | One API process with explicit bounded modules; no microservices |
| Shared contracts | Zod schemas and TypeScript domain types | Runtime validation at trust boundaries and shared client/server contracts |
| Persistence | PostgreSQL 17 + pg driver + versioned SQL migrations | Real PostgreSQL in CI; transparent SQL and portable DB boundary; no Neon-specific API |
| Password protection | Argon2id via maintained server-side package | Established password hashing; no custom cryptography |
| Tests | Vitest + Fastify inject + Playwright | Unit/API/DB/browser coverage; deterministic external adapters |
| Android verification | Expo export/typecheck plus Android emulator/instrumentation where runner capability permits | No claim of device-specific capability without evidence |

Developer implementation choices in the table are limited to details the PM/Owner did not select: Node.js 24, pnpm, Fastify, Zod, PostgreSQL driver/SQL access, Argon2id package, Vitest and Playwright. The client framework baseline and PostgreSQL/Neon sequence are inherited constraints. These choices do not approve any production engine, URL provider, quarantine cryptographic policy, legal exception or numeric operating limit.

## System shape

apps/web (Next.js/React) ─────┐
                               ├── apps/api (Fastify first-party modular monolith) ── PostgreSQL
apps/android (Expo/React Native)┘
          │                                  │
          └──── packages/contracts / packages/domain ────┘

The backend owns account, credential, session, entitlement, activation, usage-control and minimal operational state. File bytes, quarantine contents/keys, raw URLs and complete provider payloads do not cross into PostgreSQL by default. Local file analysis and quarantine use platform adapters and never depend on backend upload.

## Existing owner-supplied interface baseline

Pinned source: `lordwhitefire/Zerodek@86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`. The exact screen source and Next.js preview bridge are preserved under `developer-workspace/reference-interface/lordwhitefire-Zerodek/` (51 text files, all Git blob SHA-identical to the source revision).

Reuse SCR-02–SCR-09: Dashboard, File Selection, Scan Progress, File Result, Website/Link Input, Link Result, Quarantine List and Quarantine Details. SCR-01 Welcome is an entry-screen reference; exact MVP inclusion is not established. Do not add SCR-10 onward or admin/health/help/privacy-audit/real-time-protection surfaces to MVP merely because they exist.

Preserve the existing visual hierarchy, screen structure, styles, assets and interaction patterns. Adapt routes, platform bridges and callbacks only where required. Replace demo/sample data, fake progress and placeholder actions with real application state or truthful unavailable states. Do not rebuild the UI from scratch or treat demo code as proof of actual scanning/quarantine/provider capabilities.

## Dependency graph

1. Upstream workspace, decision and existing-implementation reconciliation (Architect outcome 1.6) before the next implementation slice.
2. Revalidate the existing monorepo/toolchain, shared contracts, configuration, PostgreSQL foundation and CI (A1–A4 already have CI evidence).
3. Continue the active 4.3 engine/threat-intelligence evidence evaluation; it is independent of the UI integration work.
4. Integrate the existing owner-supplied screen source through Architect outcome 2.7 before further UI feature work.
5. Complete remaining identity, file-analysis, quarantine and URL-check slices within the inherited stack and owner-approved boundaries.
6. Complete Web/Android capability, security, privacy, responsive and end-to-end verification.

## Detailed executable task breakdown

### Phase A — Buildable foundation

**A1. Monorepo and toolchain**
- Create pnpm workspace, strict TypeScript base config, lint/format/test scripts and app/package skeletons.
- Acceptance: clean install; workspace graph resolves; typecheck/lint pass; no app uses undocumented environment globals.
- Verification: pnpm install --frozen-lockfile, lint, typecheck, unit test, Web build and Expo export in Actions.

**A2. API boot and safe configuration**
- Create Fastify API bootstrap, config schema, structured errors, request IDs, health and readiness endpoints.
- Acceptance: invalid required configuration fails closed; health is distinct from dependency readiness; error responses reveal no internals.
- Verification: API tests for valid/invalid config and health/readiness.

**A3. PostgreSQL migrations and repository boundary**
- Add SQL migration runner, schema migration ledger, database pool lifecycle and first account/session/entitlement/activation/operational tables only when corresponding domain slices arrive.
- Acceptance: fresh PostgreSQL migrates; migration is transactional and repeatable; no in-memory persistence substitute.
- Verification: real PostgreSQL CI service, migration up/down or documented forward-repair test, repository integration tests.

**A4. Shared domain and API contracts**
- Define stable account/session, auth, analysis, quarantine, URL-check and API error contracts. Validate all external input and provider responses.
- Acceptance: Web and Android import the same contracts; API rejects malformed input consistently.
- Verification: schema unit tests and generated OpenAPI/contract checks.

**A5. Existing interface integration (Architect outcome 2.7)**
- Integrate the preserved owner-supplied Expo/React Native screen components and Next.js preview wrappers from `developer-workspace/reference-interface/lordwhitefire-Zerodek/` into the existing Web and Android clients.
- Reuse SCR-02–SCR-09. Preserve visual hierarchy, layout, styling, assets and interaction patterns. Adapt navigation, platform bridges and callbacks only where required.
- Replace sample data, fake progress and placeholder/demo actions with real application state or truthful unavailable/unsupported states. Do not invent scanning, quarantine or provider capabilities.
- Acceptance: the eight MVP screen flows render on their target clients; Web and Android use the same product semantics; no replacement screen design is introduced; non-MVP screens are not added by implication.
- Verification: Playwright screenshot/interaction coverage at phone, tablet and desktop viewport classes; Android UI/instrumentation coverage where available; source/visual comparison evidence.
- Dependencies: outcome 1.6 reconciliation; existing app shells and platform/domain adapters.
- Estimated scope: Large; split by capability flow while preserving a single shared visual baseline.

### Phase B — Identity and authorization vertical slices

**B1. Account creation**
- Create stable account principal, unique email identifier and password hash storage.
- Acceptance: account identity is separate from credentials; duplicate identifiers do not leak account existence; password hashes only are stored.
- Verification: PostgreSQL integration tests and auth abuse/error tests.

**B2. Email verification**
- Add single-use verification challenge and delivery port with deterministic fake delivery adapter.
- Acceptance: account may remain explicitly unverified; unverified email cannot be used for recovery/security notifications; challenge is single-use and time-limited.
- Gate: exact challenge expiry/resend/rate values remain configuration/approval requirements; no production delivery integration.
- Verification: expiry, replay, consumption and fake-delivery failure tests.

**B3. Sign-in and session lifecycle**
- Implement email/password sign-in, opaque random session credentials stored as hashes, server-enforced 7-day inactivity and 30-day absolute expiry, current logout and concurrent sessions.
- Acceptance: Web uses protected HttpOnly cookies; Android stores its credential in platform secure storage; server is authoritative; session expiry/revocation works across clients.
- Verification: real PostgreSQL session tests, cookie/security tests and cross-client API tests.

**B4. Session rotation and logout-all**
- Implement rotation at approved trust-boundary changes, logout-all and individual-session revocation service support.
- Acceptance: credential recovery/replacement revokes all sessions; stale/replayed credentials fail; no detailed session list UI is added.
- Gate: exact renewal cadence remains unresolved.
- Verification: replay, rotation and concurrent-session tests.

**B5. Recovery and sensitive actions**
- Implement verified-email single-use recovery challenge, fake notification adapter and fresh-auth checks for password changes, recovery-email changes and account deletion.
- Acceptance: expired/consumed challenge fails; successful recovery revokes all sessions and emits a security notification through the fake adapter.
- Gate: expiry/rate values are not invented; production release blocked until policy values and delivery provider are approved.
- Verification: lifecycle, replay, notification failure and step-up tests.

**B6. Authoritative authorization**
- Implement server-owned entitlement and owner-activation state, permission checks and a reusable fail-closed authorization boundary.
- Acceptance: false/unknown/unavailable/stale state denies; Pro and activation are independent; client state cannot grant access.
- Verification: truth-table and tampering tests against PostgreSQL.

**B7. Account closure**
- Disable account and revoke sessions immediately; apply the Owner-approved initial schedule: delete personal account data 30 days after the confirmed request and retain only the minimal deletion security/audit record for 12 calendar months after personal-data deletion, then purge it through the daily 02:00 UTC worker.
- Acceptance: protected access stops immediately; deletion is reported as scheduled until due; retained records require purpose, reason and retention-until timestamp; expired records are purged.
- Gate: production worker execution requires the configured `DATABASE_URL` Actions secret and applicable-market legal review. Do not invent additional legal categories or retention durations.
- Verification: immediate disable/revocation, pre-due/due execution, audit retention and purge tests.

### Phase C — MVP-01 local analysis

**C1. File access and capability contract**
- Define Web and Android selected-file adapters and truthful unsupported/permission-revoked outcomes.
- Acceptance: scan only after explicit user action; original is not modified; inaccessible/unsupported input is inconclusive, not clean.
- Verification: adapter tests and Web/Android capability probes.

**C2. Analysis engine port and result mapping**
- Define four distinct outcomes and deterministic fake engine for tests only.
- Acceptance: confirmed threat, suspicious, no-known-threat and could-not-decide remain distinct; no-match is never called safe; engine failure never becomes clean.
- Gate: no production engine is selected or activated.
- Verification: mapping tests and fake-engine contract tests.

**C3. Analysis orchestration**
- Implement local-only orchestration, lifecycle, cancellation where actually supported, interrupted/inconclusive states and no file-byte network boundary.
- Acceptance: selected bytes never reach API/backend; no scan history or content persistence is introduced; retries are distinct attempts.
- Verification: network-boundary tests, cancellation/failure tests and platform adapter tests.

**C4. Analysis client surfaces**
- Integrate the existing SCR-03 File Selection, SCR-04 Scan Progress and SCR-05 File Result screens into Web and Android. Preserve visual structure and styles; wire the existing components to the analysis domain and platform adapters.
- Acceptance: both clients render the same four outcome meanings; progress is shown only when the engine provides meaningful progress; unsupported coverage is disclosed; no fake result is presented as a real scan. Do not replace the supplied screens with newly invented layouts.
- Verification: Playwright and Android UI tests against the preserved screen baseline.

### Phase D — MVP-02 quarantine and disposition

**D1. Platform feasibility and capability matrix**
- Probe Android app-private storage/key-protection and Web file/storage permissions using non-sensitive fixtures.
- Acceptance: supported/unsupported operations are evidenced per platform; no device-wide isolation or secure erase promise.
- Verification: Android instrumentation and browser capability tests.

**D2. Quarantine domain lifecycle**
- Define eligibility, explicit confirmation, verified-copy-before-source-disposition, restore and purge state transitions behind interfaces.
- Acceptance: automatic quarantine disabled; source never removed automatically; suspicious/inconclusive/unanalysed items are not treated as eligible; failures preserve source.
- Gate: no persistent content adapter until cryptographic/key, integrity, retention and capacity decisions are approved.
- Verification: pure domain/state-machine tests and failure injection.

**D3. Storage adapter and user-facing operation gates**
- Integrate the existing SCR-08 Quarantine List and SCR-09 Quarantine Details screens with the quarantine domain and platform adapters. Implement only storage adapters whose guarantees are proven and approved; leave unsupported actions disabled with clear explanations.
- Acceptance: no content/key backup; no operation claims beyond tested provider capability; deletion reports actual platform result only; the original screens' visual hierarchy is preserved.
- Gate: unresolved security and owner decisions block content storage and restore/purge release.
- Verification: platform tests, storage-exhaustion and interruption tests.

### Phase E — MVP-03 URL checking

**E1. URL input and consent**
- Implement HTTP/HTTPS-only parser/input, sensitive-value redaction and explicit disclosure/consent before disclosure.
- Acceptance: unsupported schemes rejected; credentials/sensitive components never logged; no provider call before consent.
- Verification: parser adversarial tests, UI consent tests and log-redaction tests.

**E2. Dual server-side gates**
- Implement Pro entitlement and owner activation as independent server-owned gates, revalidated immediately before dispatch.
- Acceptance: every false/unknown/unavailable/stale/revoked combination denies; no provider adapter call on denied paths.
- Verification: exhaustive truth table and race/revocation tests.

**E3. Fake provider and result semantics**
- Implement a deterministic fake provider adapter with call recording, response validation and explicit inconclusive/outage outcomes.
- Acceptance: only the provider adapter dispatches; no destination fetch/crawl/redirect; raw URLs/full responses/results are not persisted by default.
- Verification: zero-call denied-case tests, provider-failure tests and SSRF/network-boundary tests.

**E4. URL client surfaces**
- Integrate the existing SCR-06 Website/Link Input and SCR-07 Link Result screens with URL validation, consent, Pro/activation state and the fake provider.
- Acceptance: no-match is not safe; no full-site inspection claim; consent, gating and failure are visible and understandable; preserve the supplied screen structure and styling.
- Verification: Playwright and Android UI tests.

### Phase F — Cross-platform core exit

**F1. Web end-to-end and responsive verification**
- Cover identity, auth, file-analysis capability states, quarantine gating and URL dual-gate flow with Playwright.
- Acceptance: visible user flows, failure states and responsive layouts verified at agreed viewport classes.
- Verification: screenshots, traces and test reports in Actions.

**F2. Android verification**
- Cover auth, file access, local-only analysis boundary and quarantine capability states using Android test runner/emulator where available.
- Acceptance: permission revocation, app process interruption and secure local session handling are verified or explicitly recorded as unsupported.
- Verification: emulator/instrumentation artifacts.

**F3. Security/privacy/recovery validation**
- Run dependency, secret, authorization, logging-redaction, DB recovery, concurrency and failure-path tests.
- Acceptance: no high-risk unresolved issue is silently accepted; open release gates are explicit.
- Verification: CI reports and security review checklist.

**F4. Core completion report**
- Reconcile all 53 Architect outcome plans to implemented, blocked or not applicable with evidence; produce limitations, risks and next-stage integration handoff.
- Acceptance: core can be exercised without live hosted integrations; no production capability is claimed without evidence/approval.
- Verification: clean CI, PostgreSQL integration, Web E2E and Android evidence.

## Release gates that remain closed until authority/evidence exists

- Production malware engine/detection claims: FILE-002/003 and relevant licence, update-trust and corpus evidence.
- Published file support matrix/resource limits: FILE-001/006/007.
- Quarantine content storage/restore/purge: QUAR-002/003/005/006/008/010/011/013/014.
- Public authentication abuse controls and exact challenge expiry/resend/deletion policy: AUTH-009–013 and security/operations/legal evidence as applicable.
- Production URL provider dispatch: WEB-003/005/007–012/015/016 and provider terms, consent, privacy and owner-approved quota/spend ceiling.
- Production launch: SYS-001/002/004–013/017/018 plus qualified legal/operations review.

## Verification policy

- All commands execute in GitHub Actions; owner is not asked to run a local terminal.
- Database persistence tests use a real PostgreSQL service.
- Unit tests use deterministic fakes; no fake adapter is represented as a production engine/provider.
- Every increment is tested before the next increment.
- Playwright uses accessible locators and web-first assertions; no fixed sleeps.
- Work directly on `main` under the Owner's branch policy; do not create routine feature branches or PRs. Production deployment and hosted integrations still require separate Owner approval.

## Current first slice

**Current first slice:** complete Architect outcome 1.6 by recording the predecessor-workspace consultation and reconciling this plan, technical decisions, repository baseline and 53-outcome tracker. Then resume the active Architect outcome 4.3 engine/threat-intelligence evidence evaluation. Schedule outcome 2.7 to integrate the preserved screens before additional UI feature work. A1–A4 and B1–B7 already have implementation/verification evidence recorded in the Developer tracker; revalidate rather than rebuilding them.
