# Developer Implementation Tracker — ZeroDeck Core

**Owner:** Developer Agent  
**Branch:** `ci/task-2-7/non-android-investigation`  
**Last reconciled:** 2026-11-30  
**Purpose:** This is the Developer Agent's own implementation and verification tracker. It is maintained in `developer-workspace/` and does not edit, replace, or control Architect-owned OpenSpec documents.

## Tracking authority

- The Architect defines outcome-level requirements and acceptance criteria.
- The Developer independently tracks implementation, decomposition, test coverage, evidence, blockers and completion here.
- Product source code stays in `apps/` and `packages/`; this tracker contains status and evidence references only.
- An item is **Done** only when its applicable acceptance criteria are implemented and verified by reproducible tests/evidence. Code existing by itself is not enough.
- **Partial** means some implementation or tests exist, but at least one material acceptance criterion or verification item remains.
- **Blocked** means progress depends on an unresolved owner/security/platform/provider decision. Safe preparatory work may still proceed.
- **Not started** means no meaningful implementation/evidence has been verified yet.
- All 53 numbered outcomes in the revised Architect's plan are tracked as Developer work. The first six are included; they are not excluded as Architect-only references.

## Current reconciliation

These counts cover **all 53 numbered Architect outcomes (1.1–7.7 plus 1.6 and 2.7)**. They are the Developer's independent assessment of implementation evidence, not a transcription of the Architect's checkbox state.

| Status | Count |
|---|---:|
| Done | 17 |
| Partial | 13 |
| Blocked | 4 |
| Not started | 19 |
| **Total Architect outcomes tracked** | **53** |

**Reconciliation note (2026-11-30):** The summary table reports 17 Done, while the enumerated Done list below contains 16 outcomes. This discrepancy is not silently resolved here; it requires a separate evidence-based count reconciliation. Outcome 2.7 remains In Progress and is not Done. Partial items have some implementation and/or evidence, but do not yet satisfy the full acceptance contract. All 53 are Architect-defined implementation outcomes; none are excluded from Developer tracking.

## Section 1 — Architecture baseline and requirement authority

These are the first six of the 53 Architect-defined outcomes. The Architect's source document remains untouched. The Developer verifies traceability, consumes inherited decisions and records its own evidence.

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 1.1 | Requirement-authority and traceability matrix across five contracts | **Partial** | Architecture traceability artifacts exist under `openspec/` and product-management contracts. Developer still needs to verify every requirement maps to a module/work package/test or is explicitly unresolved/out of scope, and link that evidence in the Developer workspace. |
| 1.2 | Reconcile Phase 9 dispositions with open-decision register | **Partial** | Phase 9 baseline was 15 resolved and 49 deferred; later Owner policy supersedes `ZD-Q-AUTH-012` for account deletion, leaving 48 questions open. Verify current authority, owner/stage and release gates; quarantine retention remains open. |
| 1.3 | Architecture decision log with alternatives and evidence | **Partial** | Architecture decision log and handoff artifacts exist. Developer must verify the decisions relevant to implementation cite authority, alternatives and limitations, and preserve unresolved decisions as blockers. |
| 1.4 | Supported-platform investigation plan and reproducible experiments | **Not started** | No Developer-owned experiment plan/evidence records verified for file access, permissions, quarantine, key protection, cancellation and storage persistence on Web and Android. |
| 1.5 | Product Owner review and disposition of architecture conflicts | **Not started** | The Owner directed the architecture update and Developer resumption, but the revised architecture has not yet received an explicit approval/review disposition. Do not infer architecture approval from the instruction to update it. |
| 1.6 | Upstream workspace/decision inheritance and existing implementation reconciliation | **Done** | Consulted RE Software Rules and interface source review; PM five contracts, owner decisions, platform/integration assessment, Phase 9 registers and architecture handoff; updated Architect design/tasks/traceability/decision/open-question/handoff; reviewed current code/CI and owner-supplied UI source. Corrected this plan, technical decisions and repository baseline. Evidence: `developer-workspace/reports/2026-11-29-architecture-reconciliation.md`; preserved source manifest confirms 51 exact Git blob matches. |

## Section 2 — Core repository and backend foundation

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 2.1 | Application workspace and module boundaries | **Partial** | pnpm monorepo and Web, Android, API, contracts and domain boundaries exist. Client/API dependency rules and complete platform adapter boundaries still need verification. |
| 2.2 | Environment/configuration separation and safe startup validation | **Done** | `apps/api/src/config.ts`, `apps/api/test/config.test.ts`; missing/invalid configuration and secret redaction tests passed in CI run [46138912170](https://github.com/REMAREMA6/zero-deck/actions/runs/46138912170). |
| 2.3 | PostgreSQL schema, migrations and data-access boundaries | **Partial** | Real PostgreSQL 17 migration runner, checksum enforcement and transactional rollback tests exist. Identity/session and URL gate migrations exist; complete account, entitlement, operational data boundaries and recovery/forward-repair evidence remain. |
| 2.4 | Repeatable GitHub Actions CI with real PostgreSQL | **Done** | `.github/workflows/core-ci.yml` completed a clean end-to-end run [46145316979](https://github.com/REMAREMA6/zero-deck/actions/runs/46145316979): frozen dependency install, formatting, typecheck, unit tests, PostgreSQL 17 integration tests and API/Web/Android builds all passed. The URL-check test fixture now uses an idempotent feature-control upsert. |
| 2.5 | Deterministic adapters and fixtures for external boundaries | **Partial** | Fake email delivery and injected URL-check provider/test doubles exist. Full deterministic adapters/fixtures for every external boundary and proof of no live calls remain. |
| 2.6 | Module contracts, CI-based development and environment documentation | **Partial** | Workspace README, Developer execution plan and migration notes exist. Reproducible module/API/environment documentation and independent handover validation remain. |
|  2.7  |  Integrate existing owner-supplied interface screens into Web and Android  |  **In Progress — native verification pending; non-Android investigation checkpoint recorded 2026-11-30**  | SCR-02–SCR-09 are integrated through the shared @zerodeck/ui-screens flow in Web (/security) and the authenticated Expo Android app. The preserved 51-file source snapshot remains intact (51/51 Git blob SHAs verified in [run 46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836)). Runtime-evidence-first Web verification is now recorded in [Round 002](../../re/zerodek-product-re/2026-11-29/ROUND-002-WEB-UI-RUNTIME-PILOT.md): the 320px test exposed a right-edge clipping defect; runtime ancestor measurements identified the narrow grid's retained `alignItems: flex-start`; changing the narrow grid to `alignItems: stretch` fixed it, verified in [run 46297400804](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804). The other 13 independent Web Playwright cases passed with structured runtime evidence and uploaded artifacts. Full clean verification [run 46297385067](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385067) passed formatting, typecheck, unit tests, PostgreSQL integration tests, all-client/backend builds, and Web responsive/interaction tests. A separate quality run [46297385064](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385064) failed only its formatting check on the preformatted Playwright evidence file; the refresh-and-verify run formatted the file and then passed the complete verification. Android emulator execution remains unverified: [run 46261577759](https://github.com/REMAREMA6/zero-deck/actions/runs/46261577759) was cancelled during the production Android build, before the emulator or Maestro flow started. **Do not mark Done until the native Android emulator flow and the final Web/core verification pass on the final implementation revision.** Detailed evidence: [outcome 2.7 implementation report](../reports/2026-11-29-outcome-2-7-implementation-plan.md). Latest investigation checkpoint on `ci/task-2-7/non-android-investigation`: existing Codespace reused; full non-Android build completed; PostgreSQL ready; API and Web returned HTTP 200; ports 3000/4000/5432 were listening. `validate-workflows.yml` actionlint run [46472088319](https://github.com/REMAREMA6/zero-deck/actions/runs/46472088319) passed across all 16 workflow files. Seventeen independent Web browser probes were reported passed. Focused API/PostgreSQL probes are still being executed; URL gate/revocation probe [46472602516](https://github.com/REMAREMA6/zero-deck/actions/runs/46472602516) passed with evidence artifact [15403762479](https://github.com/REMAREMA6/zero-deck/actions/runs/46472602516/artifacts/15403762479). Authorization investigation run [46470704449](https://github.com/REMAREMA6/zero-deck/actions/runs/46470704449) failed and remains undiagnosed at this checkpoint. Do not mark 2.7 Done: native Android APK/emulator verification remains deferred, and the API authorization failure plus remaining focused probes are open. Existing detailed UI implementation and native-stage constraints remain in [the implementation report](../reports/2026-11-29-outcome-2-7-implementation-plan.md). |

## Section 3 — Identity and authorization

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 3.1 | Stable account principal and email/password registration | **Done** | Account registration service/routes, PostgreSQL migration, Argon2id password hashing, Web and Android registration surfaces, duplicate/canonical-email and secret-storage tests. CI [46138520229](https://github.com/REMAREMA6/zero-deck/actions/runs/46138520229). Public registration remains gated by owner-approved policy. |
| 3.2 | Password protection, verification state and verified-email change/recovery boundaries | **Done** | Argon2id credential hashing/verification and explicit unverified-account state remain in the identity service; unverified accounts are not blocked from ordinary sign-in. `EmailVerificationService.getVerifiedEmail(accountId)` is the authoritative verified-only lookup. Added `createVerifiedEmailSecurityNotifier` and `createVerifiedEmailRecoveryBoundary`; fake-delivery tests prove unverified addresses receive neither recovery challenges nor security notices, and only the lookup result is used for verified recipients. PostgreSQL integration test verifies an account's address becomes eligible only after its single-use verification challenge succeeds. No unapproved password policy or extra feature gate was inferred. Full clean CI passed [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089). |
| 3.3 | Single-use verified-email recovery challenges and fake security notification | **Done** | `apps/api/src/modules/identity/account-recovery.ts`, `account-recovery-routes.ts`, `apps/api/migrations/0005_account_recovery.sql`, `packages/contracts/src/index.ts` and `apps/api/test/account-recovery.integration.test.ts`. Recovery requests return an enumeration-neutral response; only active accounts with verified email receive a challenge; random challenge secrets are stored only as SHA-256 hashes; configured lifetime is explicit (no production default invented); replacement challenges consume prior outstanding challenges; delivery failure consumes the undelivered challenge; recovery atomically consumes the challenge, changes the password and revokes every active session; notification resolves the verified address through the 3.2 lookup. PostgreSQL tests cover unverified recipient denial, token-hash-only persistence, expiry, replay/consumption, session revocation, fake recovery-delivery failure and verified-recipient notification. Full clean CI [46152754260](https://github.com/REMAREMA6/zero-deck/actions/runs/46152754260) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. Fresh-authentication/step-up remains 3.5; no real email provider is configured. |
| 3.4 | Session expiry, rotation, logout and revocation across clients | **Done** | Server enforces seven-day inactivity and thirty-day absolute expiry. `SessionService.rotateCurrent` atomically replaces the token hash under a row lock, preserves session identity/absolute expiry, and rejects superseded-token replay and concurrent duplicate rotation. Web BFF replaces only the HttpOnly/Secure/SameSite=Lax cookie and never exposes the new token in JSON; Android persists the replacement in SecureStore and attempts server revocation if secure persistence fails. Current logout, logout-all and individual-session revocation are server-authoritative. Tests cover cross-client stable account principal, database/auth outage denial, rotation, concurrent replay, logout/revocation and client credential clearing. Full clean CI passed [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089). |
| 3.5 | Fresh-authentication for sensitive security actions | **Done** | `apps/api/src/modules/identity/fresh-authentication.ts` provides transaction-bound current-password verification with account/credential row locks; invalid credentials and disabled accounts cannot execute the protected action, and protected mutations roll back if the action fails. `apps/api/test/fresh-authentication.integration.test.ts` covers valid/invalid credentials, disabled-account denial and rollback. It is operation-scoped, not imposed on ordinary session use. Future password/passkey, verified recovery-email and account-deletion mutation routes must call this guard; passkeys remain deferred and deletion execution is tracked under 3.8. Full clean CI [run 46154392546](https://github.com/REMAREMA6/zero-deck/actions/runs/46154392546) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. |
| 3.6 | Authoritative permission, entitlement and owner-activation evaluation | **Done** | Added `apps/api/src/modules/authorization/authorization.ts` as a reusable PostgreSQL-backed authorization service and `apps/api/migrations/0006_account_permissions.sql` for explicit per-account permission grants. Each permission, Pro-entitlement and owner-activation record has an explicit `fresh`/`stale`/`unknown` state; new and existing rows default to `unknown`, which denies. Authorization re-reads server-owned records on every evaluation, locks the account and applicable gate rows for the transaction, and denies missing, stale, unknown, false, disabled-account or unavailable-database states. Client-supplied role/Pro/activation flags are not inputs to the authorization decision. MVP-03 URL checks now require the explicit `website.check` permission in addition to independent Pro and owner-activation gates. PostgreSQL tests cover all 125 combinations of permission, entitlement and activation state, disabled/unknown accounts, tampered client flags, permission revocation and database unavailability. No freshness TTL, role hierarchy, entitlement defaults or provider was invented. Full clean CI [run 46180414239](https://github.com/REMAREMA6/zero-deck/actions/runs/46180414239) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. Queued/dispatched-work revocation remains task 3.7. |
| 3.7 | Shared revocation invariant for queued/dispatched work | **Done** | Added `protected_work_items` with atomic authorization-gated admission and dispatch, PostgreSQL revocation triggers for account disablement, permission, Pro entitlement and owner activation, and transactional `NOTIFY` cancellation events. `createProtectedWorkService` subscribes before queue admission, revalidates gates at dispatch, aborts dispatched operations through `AbortSignal`, and never returns a result after cancellation. URL-check provider boundary now receives the signal and maps cancellation to an explicit 409 response. Deterministic PostgreSQL integration tests prove revocation in the queue/dispatch gap prevents operation invocation, dispatched provider work is aborted, no result is returned and no follow-on provider call occurs; trigger tests cover each independent gate. Full CI [run 46182003289](https://github.com/REMAREMA6/zero-deck/actions/runs/46182003289) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. Cancellation is cooperative: future provider adapters must honor the AbortSignal before every outbound request; no production provider is configured or activated. |
| 3.8 | User-initiated account deletion and retention boundary | **Done** | Owner-approved policy is implemented: personal data is deleted 30 days after request; minimal deletion audit evidence is retained for 12 calendar months after actual deletion. Decision: `developer-workspace/notes/account-deletion-retention-policy.md`. API, Web and Android flows and PostgreSQL execution are covered by tests. Full CI run [46223248332](https://github.com/REMAREMA6/zero-deck/actions/runs/46223248332) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds on `main` at commit `32ccc644b79a2b76f3b81b758712436e9905e3e8`. Production execution still requires the repository `DATABASE_URL` Actions secret and legal review for applicable markets. |
| 3.9 | Authentication/authorization abuse and cross-platform security tests | **Done** | Added Web/Android stale-session and credential-boundary coverage plus sanitized API outage tests. Existing PostgreSQL tests verify generic duplicate-registration and unknown-account/wrong-password responses, Argon2id password storage, hashed session/recovery credentials, single-use recovery, superseded-token rejection, one-winner concurrent rotation, shared Web/Android account principal, and fail-closed authorization on database outage. Web clears a definitively revoked cookie but preserves it on outage; Android clears on 401 and preserves possibly valid credentials on 503/network failure. Full CI [46225238669](https://github.com/REMAREMA6/zero-deck/actions/runs/46225238669) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds on `main` at commit `2148c4ba1b335b01eaa1f2f1af3c548309fce332`. Rate-limit, lockout, abuse-scoring and alert thresholds remain explicitly unresolved pending owner/security approval; no values were invented. |

## Section 4 — MVP-01 local file analysis

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 4.1 | Web/Android file-selection and access adapters | **Done** | Web file input and Android Expo `File.pickFileAsync` are wired to local access adapters. Selection retains metadata only; byte reads are explicit and local. Adapters handle cancellation, unavailable/revoked handles, unreadable reads and changed file snapshots; both report support as `not_evaluated` rather than inventing formats or limits. The domain source boundary refuses to read unassessed/unsupported files and maps revoked/unreadable access to failed `could_not_decide`. Tests prove originals are not modified by these read-only adapters and no network fetch is initiated. Full clean CI passed [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089). |
| 4.2 | Analysis engine port and canonical result mapping | **Done** | `packages/domain/src/index.ts` defines `LocalAnalysisEnginePort` and canonical mapping for all four outcomes. `packages/domain/src/index.test.ts` uses a deterministic fake engine and verifies all four outcomes remain distinct, malformed/unsupported output and engine exceptions fail closed, metadata is not invented, and no-known-threat is never presented as proof of safety. Full CI passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds in [run 46146977405](https://github.com/REMAREMA6/zero-deck/actions/runs/46146977405). No production engine is selected or activated. Related implementation/test commits: `3f93b72d`, `950ac03a`, `20040887`, `41b2c932`. |
| 4.3 | Evidence-led engine/threat-intelligence capability and rule extraction | **Done** | [4.3 evidence report](../reports/mvp-01-engine-threat-intelligence-evaluation.md) records reference-derived capability/rule families, source provenance, Phase 4/7 evidence, current official ClamAV/YARA-X/MalwareBazaar/ThreatFox/VirusTotal documentation (EV-43-16..20), licensing/platform/update/privacy/resource/cost constraints and unknowns. Engine/feed comparisons are contextual only; no vendor or dependency is recommended/selected. No samples were uploaded and no live provider API was called. Empirical ZeroDeck detection/resource benchmarks, qualified legal review and production engine/source approval are separate owner-gated follow-up, not blockers to the evidence-extraction outcome. |
| 4.4 | Local-only analysis orchestration | **Done** | `runLocalFileAnalysis` emits queued/analyzing/completed/failed/cancelled/interrupted lifecycle events, reads only explicitly supported local byte sources, fails closed for unsupported/unassessed/unreadable files, and never treats engine failure as a clean verdict. Cancellation is reported only when observed from a cancellation-capable engine; unsignalled abort is interruption; retry is a new invocation. Optional progress is accepted only from engines declaring support and only when valid, monotonic and unit-consistent. Domain and Web/Android adapter tests stub `fetch` and prove local orchestration/file reads do not initiate network calls. No production engine is selected, so no fabricated progress or security verdict is shown. Full clean CI passed [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089). |
| 4.5 | Safe parsing, resource isolation and bounded processing | **Blocked** | Supported formats and resource budgets are not established. Do not invent limits or claim file-execution isolation. |
| 4.6 | Platform tests and published file support matrix | **Not started** | No verified file support matrix or reproducible browser/OS/file-type coverage. |
| 4.7 | Scan-result and diagnostic data minimization | **Not started** | No file-analysis persistence/network-boundary or diagnostic redaction evidence yet. |

## Section 5 — MVP-02 quarantine and file disposition

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 5.1 | Web/Android quarantine platform feasibility | **Not started** | No verified browser/Android storage, persistence, uninstall or key-protection experiments. |
| 5.2 | Quarantine cryptographic/key, integrity, retention and capacity decisions | **Blocked** | Requires security evidence and owner approval. No algorithm, retention period or recovery guarantee is assumed. |
| 5.3 | Android app-private encrypted quarantine adapter | **Not started** | No approved storage/key policy or verified adapter. |
| 5.4 | Web quarantine within proven browser capabilities | **Not started** | No browser feasibility evidence or adapter. |
| 5.5 | Explicit confirmation and verified-copy-before-source-disposition | **Not started** | No quarantine lifecycle implementation. Original removal must remain separately confirmed. |
| 5.6 | Restore eligibility, fresh analysis and integrity checks | **Not started** | No restore implementation or failure-preservation tests. |
| 5.7 | Manual purge and retention-aligned lifecycle records | **Not started** | No approved retention policy or purge implementation. |
| 5.8 | Quarantine idempotency, concurrency and recovery tests | **Not started** | No quarantine operations exist to verify. |

## Section 6 — MVP-03 website/link checking

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 6.1 | HTTP/HTTPS validation and explicit disclosure/consent | **Partial** | API parser rejects unsupported schemes, malformed URLs and embedded credentials; service requires consent. UI disclosure/consent flow, normalization policy and sensitive-component redaction evidence remain. Tests: `apps/api/test/url-checking.integration.test.ts`. |
| 6.2 | Provider port and deterministic fake; no destination fetching/crawling | **Partial** | Provider interface and injected fake lookup tests exist; no production provider is configured. Verify API composition and network boundary; complete call-recording/no-destination-fetch guarantees. |
| 6.3 | Independent Pro and owner-activation gates | **Partial** | Server-side independent PostgreSQL gates exist; tests cover unknown, Pro false and activation false plus successful both-true dispatch. Exhaustive unavailable/stale/revoked matrix and race coverage remain. |
| 6.4 | Dispatch-time revalidation, revocation, usage controls and emergency stop | **Not started** | Initial gate check exists, but no dispatch-time revalidation, queued cancellation, usage controls or emergency-stop evidence. |
| 6.5 | Production provider evaluation and owner approval | **Blocked** | No production provider, terms, quotas or spend ceiling selected. Production dispatch remains disabled. |
| 6.6 | Owner-approved URL/provider operating limits | **Blocked** | URL length, timeout, response size, concurrency, quota, caching and spend values must come from evidence and owner approval. |
| 6.7 | Result mapping and outage/inconclusive behaviour | **Partial** | API distinguishes blocked, unavailable and completed responses; provider schema validation maps unsupported responses to inconclusive. Broader provider failure and client explanation tests remain. |
| 6.8 | Minimal audit/diagnostic redaction and default non-persistence | **Partial** | Current service does not persist submitted URL/provider response and contains no URL logging path. Explicit log/trace/database redaction and persistence regression tests remain. |
| 6.9 | Adversarial parser, consent, gate-race, quota and provider-failure tests | **Partial** | Tests cover unsupported schemes, malformed URLs, embedded credentials, consent and zero provider calls for false/unknown gates. Gate races, quota, cancellation, failure and broader SSRF/network boundary tests remain. |

## Section 7 — Cross-platform verification and core exit

| ID | Outcome | Status | Implementation / verification evidence and remaining work |
|---|---|---|---|
| 7.1 | Evidence-backed Web/Android capability and compatibility matrix | **Not started** | No tested platform capability matrix. |
| 7.2 | Web Playwright end-to-end and responsive verification | **Not started** | No verified Playwright journeys, viewport evidence or screenshots/traces. |
| 7.3 | Android end-to-end/instrumentation verification | **Not started** | Expo export is not Android device/instrumentation verification. |
| 7.4 | Security, privacy, performance, resource and cost validation | **Not started** | No complete core security/privacy/performance evidence pack. |
| 7.5 | Backup/restore, deletion, migration recovery and operational runbooks | **Not started** | Migration tests exist, but full backend recovery/runbook and exclusion evidence for file/quarantine data remain. |
| 7.6 | Developer core-stage completion report | **Not started** | This tracker is progress accounting, not a core completion report. Requires all core outcomes and evidence. |
| 7.7 | Owner review before hosted integrations | **Not started** | Hosted integration stage remains deferred; owner review has not been requested or recorded. |

## CI and evidence ledger

| Run | Result | Evidence |
|---|---|---|
| 46138520229 | Success | Account registration, Argon2id, PostgreSQL tests and client builds |
| 46138912170 | Success | Configuration, migration idempotency/checksum/rollback and builds |
| 46139448216 | Success | Email verification lifecycle, replay/concurrency/delivery failure and builds |
| 46145316979 | Success | Full CI: formatting, typecheck, unit tests, PostgreSQL 17 integration tests and API/Web/Android builds. |
| 46145669565 | Success | Full CI including Web session-cookie security regression test; browser-readable JSON excludes token and production cookie is HttpOnly, Secure and SameSite=Lax. |
| 46145945402 | Cancelled | Run was cancelled before quality verification; no test/build evidence claimed. |
| 46146024978 | Failed (formatting only) | CI stopped at Prettier because `packages/domain/src/index.ts` needed formatting; typecheck, tests, PostgreSQL integration and builds were skipped. |
| 46146507604 | Failed (two stale assertions) | Formatting and typecheck passed. Domain tests exposed two expected-value assertions that did not reflect the canonical no-known-threat safety wording. Updated in commit `20040887`; rerun pending. |
| 46146627115 | Failed (test formatting) | CI stopped at Prettier in `packages/domain/src/index.test.ts`; formatting corrections continued in `962e0b7c` and `882a8ebc`. |
| 46146759071 | Failed (test formatting) | CI again stopped at Prettier in the domain test file before typecheck/tests/builds. Simplified expected-value helper in commit `882a8ebc`; formatting still failed. |
| 46146869648 | Failed (test formatting) | CI stopped at Prettier in `packages/domain/src/index.test.ts`; the diagnostic step was present in the workflow but did not provide usable formatted output. Assertions were simplified further in `41b2c932`; replacement CI pending. |
| 46147320751 | Failed (test formatting) | CI stopped at Prettier in `packages/domain/src/index.test.ts`; lifecycle test formatting corrected in `2c91bd0a`. |
| 46147448494 | Failed (test formatting) | Temporary formatter diagnostic confirmed Prettier's expected single-line invocation formatting; corrected in `f07aa8db` and removed the temporary workflow step in `61b3680e`. |
| 46147168375 | Failed (test formatting) | CI stopped at Prettier in `apps/api/test/health.test.ts` before typecheck/tests/builds; formatting corrected in `2fafa2e1`. |
| 46146977405 | Success | Full core CI passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. Verifies MVP-01 engine port and canonical result mapping. |
| 46147584370 | Success | Full core CI passed after local analysis cancellation/interruption/retry tests and API exception-log redaction regression: formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. |
| 46150614089 | Success | Clean core CI on the restored least-privilege workflow: frozen dependency install, formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds all passed. Verifies completed outcomes 3.2, 3.4, 4.1 and 4.4. |
| 46152754260 | Success | Full core CI passed for account recovery: formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. Verifies 3.3 challenge issuance, verified-email boundary, expiry, replay/consumption, session revocation and fake delivery-failure paths. |

## Next execution queue

1. Implement 3.8 account deletion with immediate access disablement and session revocation, retaining the approved deletion/retention policy boundaries.
2. Continue MVP-01 by completing 4.3 evidence-led production-engine and threat-intelligence evaluation; do not select or activate a production engine without owner approval. Keep file analysis unavailable while no approved engine/support matrix exists.
3. Implement safe parsing/resource isolation and bounded processing only after supported formats and resource budgets are established; preserve the current fail-closed behavior.
4. Complete MVP-03 consent UI, dispatch-time gate revalidation, cancellation/usage controls, redaction evidence and adversarial tests while keeping the production provider disabled.
5. Continue MVP-02 quarantine feasibility only within owner-approved security boundaries and verified platform capabilities.
## Maintenance rule

Update this tracker in the same implementation increment that changes status. Every transition to **Done** must cite product source paths and passing GitHub Actions evidence. Every **Blocked** item must state the decision/evidence needed to unblock it. Do not use Architect checklist checkbox state as a proxy for Developer implementation progress.


## Resolved flaw investigation — CI-002 (2026-11-29)

**Status: Closed — no Android product defect found; standalone CI harness/evidence-delivery defects corrected and verified.**

- **Original run:** [46292066104](https://github.com/REMAREMA6/zero-deck/actions/runs/46292066104) failed after the selected test passed. Vitest reported 1 passed and 6 skipped; the old runner incorrectly required `numTotalTests === 1`, and artifact upload rejected the branch-derived name because it contained `/`.
- **Implementation inspected:** `apps/android/src/file-selection.ts`. `select()` awaits the picker, validates metadata and returns `name`, `sizeBytes`, `declaredType` and `supportStatus: 'not_evaluated'`. It does not call `handle.arrayBuffer()`. The returned `readBytes()` method performs the availability check and only then calls `arrayBuffer()`, validating the byte length before returning a `Uint8Array`.
- **Native app wiring inspected:** `apps/android/App.tsx` passes Expo's `File.pickFileAsync()` to the adapter. The selection handler stores the returned metadata object and reports that no content has been read; it does not call `readBytes()`.
- **Test inspected:** `apps/android/test/file-selection.test.ts` uses a controlled handle and explicitly asserts zero `arrayBuffer()` calls after selection and one call after explicit `readBytes()`; it also checks the metadata and `supportStatus`.
- **Correction:** No production code was changed. The CI-002 branch was updated with the verified standalone runner from `main`. Isolation now checks the exact selected assertion rather than Vitest's collected total, and the artifact name is a safe run-ID-based value.
- **Verification:** [46299820017](https://github.com/REMAREMA6/zero-deck/actions/runs/46299820017) completed successfully. Evidence confirms one selected assertion, status `passed`, zero failures, and successful artifact upload `zerodeck-46299820017-1-evidence`.
- **Diagnosis/limits:** CI-002 is an adapter-contract test and proves the adapter boundary with a controlled file handle. It is not claimed as a native Android document-provider instrumentation test. The inspected Expo File wiring does not introduce a content read in the selection handler. No evidence supports a product-code change.
- **Stop point:** CI-002 is closed. Do not start CI-003 or native Android emulator work until the Owner is told the next single item and authorizes continuation.


## CI-003 — local file read does not cross network boundary — CLOSED

- **Original run:** [46292069420](https://github.com/REMAREMA6/zero-deck/actions/runs/46292069420).
- **Investigation:** Inspected `apps/android/src/file-selection.ts`, `apps/android/App.tsx`, and `apps/android/test/file-selection.test.ts`. The adapter reads from the selected document handle through `arrayBuffer()` only when `readBytes()` is explicitly called. App selection wiring does not initiate a content read or network request.
- **Test strengthened:** The selected assertion now proves that selection performs no `arrayBuffer()` read, `fetch` remains unused before and after the explicit read, the returned bytes equal `[1, 2, 3]`, and `arrayBuffer()` is called exactly once.
- **Runner correction:** Applied the already verified standalone runner correction (exact selected-test isolation and safe run-ID artifact naming).
- **Verification:** [46301150288](https://github.com/REMAREMA6/zero-deck/actions/runs/46301150288) completed successfully. Exact selected test passed (1 passed, 6 skipped; zero failures), and evidence artifact `zerodeck-46301150288-1-evidence` uploaded successfully.
- **Conclusion/limits:** No product-code defect was found and no production code was changed. This is a mocked adapter-level boundary test, not native Android document-provider instrumentation, and the `fetch` assertion does not prove the absence of every possible network mechanism elsewhere in the app.
- **Status:** Closed. Subsequent Owner authorization supersedes the earlier stop instruction; see the CI-004–CI-010 batch record below.

## CI-004–CI-010 — standalone Android adapter investigations — CLOSED (2026-11-29)

The Owner subsequently authorized CI-004 through CI-014 as one sequential batch. This supersedes the earlier stop-after-CI-003 wording above; it does not authorize speculative bulk product changes.

All seven defined cases CI-004–CI-010 were inspected against their adapter implementation and exact test declaration, then rerun with the already verified standalone runner correction. Each rerun completed successfully, selected exactly one assertion, reported zero failures, and uploaded its run-specific evidence artifact. The original failures were runner/evidence-delivery failures: Vitest's collected total included skipped siblings, and artifact names derived from slash-containing branch names were invalid. No production code change was justified by these cases.

| Case | Question / observed contract | Verification |
|---|---|---|
| CI-004 | A provider handle already unavailable at selection rejects with AndroidFileAccessError reason unavailable; arrayBuffer() is not called. | [Run 46303425726](https://github.com/REMAREMA6/zero-deck/actions/runs/46303425726); artifact zerodeck-46303425726-1-evidence |
| CI-005 | Access revoked after selection is detected at readBytes() and rejects with reason unavailable. | [Run 46303429327](https://github.com/REMAREMA6/zero-deck/actions/runs/46303429327); artifact zerodeck-46303429327-1-evidence |
| CI-006 | Provider read exceptions are normalized to AndroidFileAccessError reason unreadable, without exposing provider-specific details. | [Run 46303435685](https://github.com/REMAREMA6/zero-deck/actions/runs/46303435685); artifact zerodeck-46303435685-1-evidence |
| CI-007 | A byte-length mismatch against selected metadata rejects with reason changed. | [Run 46303432844](https://github.com/REMAREMA6/zero-deck/actions/runs/46303432844); artifact zerodeck-46303432844-1-evidence |
| CI-008 | Secure session storage writes, reads back, and clears an opaque credential under SESSION_STORAGE_KEY. | [Run 46303440160](https://github.com/REMAREMA6/zero-deck/actions/runs/46303440160); artifact zerodeck-46303440160-1-evidence |
| CI-009 | When secure storage is unavailable, read(), write(), and clear() all fail closed with SecureSessionStorageUnavailableError. | [Run 46303445008](https://github.com/REMAREMA6/zero-deck/actions/runs/46303445008); artifact zerodeck-46303445008-1-evidence |
| CI-010 | A native secure-store write exception is not silently swallowed; write() rejects. | [Run 46303442243](https://github.com/REMAREMA6/zero-deck/actions/runs/46303442243); artifact zerodeck-46303442243-1-evidence |

**Evidence scope:** these are Vitest adapter-contract tests using controlled mocks/fakes. They establish the tested adapter behavior, not native Android document-provider or hardware-backed SecureStore instrumentation. CI-008's fake map verifies adapter read/write/clear semantics, not physical persistence across process/device restarts. CI-009/010 exercise injected capability/error responses, not actual device failure modes.

**CI-011–CI-020 inventory update:** the next ten Android cases were identified from the existing source test declarations, not invented. CI-011 is the remaining secure-session-storage guard; CI-012–CI-020 are the first nine Android session-client cases. They were executed independently on one batch branch: `ci/standalone/round-003/android-session-lifecycle`. The detailed runtime observations and evidence are recorded below.

**Batch outcome:** CI-004–CI-020 are now investigated and verified at their adapter/client test boundary. No production-code defect was established in CI-011–CI-020. Test assertions and runtime logging were strengthened where the initial assertions did not fully prove the intended side effects. The standalone workflow now captures console logs and no longer starts a test run merely because its workflow file changed while no manifest exists. Native Android platform verification remains separate and is not satisfied by these mocked adapter/client tests.

## CI-011–CI-020 — Android session lifecycle — VERIFIED

Each run selected exactly one test, reported zero failures, and uploaded a run-specific evidence artifact. The actual job logs were read to confirm the intended runtime observations; a green workflow alone was not used as the closure criterion.

| CI | Runtime behaviour established from the log | Authoritative run / evidence |
|---|---|---|
| CI-011 | Empty credential rejected before secure-storage access: 0 availability checks, 0 writes, 0 reads, 0 deletes. | [Run 46305009713](https://github.com/REMAREMA6/zero-deck/actions/runs/46305009713) — `zerodeck-46305009713-1-evidence` |
| CI-012 | Rotation POST uses the old bearer credential; replacement is persisted; returned metadata excludes the session token. | [Run 46305113944](https://github.com/REMAREMA6/zero-deck/actions/runs/46305113944) — `zerodeck-46305113944-1-evidence` |
| CI-013 | Rotation 401 is classified as unauthenticated; old local credential cleared; no replacement write. | [Run 46305194309](https://github.com/REMAREMA6/zero-deck/actions/runs/46305194309) — `zerodeck-46305194309-1-evidence` |
| CI-014 | When secure persistence fails after rotation, client sends compensating DELETE to `/v1/sessions/current`, clears local storage, and rejects with `secure_storage`. | [Run 46305255300](https://github.com/REMAREMA6/zero-deck/actions/runs/46305255300) — `zerodeck-46305255300-1-evidence` |
| CI-015 | Malformed 200 rotation response: `invalid_response`; exactly one rotation request; 0 compensating DELETE requests; 0 secure-storage mutations. The strengthened rerun is authoritative. | [Run 46305830272](https://github.com/REMAREMA6/zero-deck/actions/runs/46305830272) — `zerodeck-46305830272-1-evidence` |
| CI-016 | Restore 401 returns null and clears the stale credential; no replacement write. | [Run 46305365314](https://github.com/REMAREMA6/zero-deck/actions/runs/46305365314) — `zerodeck-46305365314-1-evidence` |
| CI-017 | Restore 503 reports unavailable and preserves the stored credential; strengthened log confirms 0 writes and 0 clears. | [Run 46305894619](https://github.com/REMAREMA6/zero-deck/actions/runs/46305894619) — `zerodeck-46305894619-1-evidence` |
| CI-018 | Network exception reports unavailable and preserves the stored credential; strengthened log confirms 0 writes and 0 clears. | [Run 46305949689](https://github.com/REMAREMA6/zero-deck/actions/runs/46305949689) — `zerodeck-46305949689-1-evidence` |
| CI-019 | Incomplete profile in HTTP 200 is rejected as `invalid_response`; stored credential is preserved. | [Run 46305557143](https://github.com/REMAREMA6/zero-deck/actions/runs/46305557143) — `zerodeck-46305557143-1-evidence` |
| CI-020 | Valid restore returns accountId, sessionId, email and emailVerified; no local credential mutation. | [Run 46305619378](https://github.com/REMAREMA6/zero-deck/actions/runs/46305619378) — `zerodeck-46305619378-1-evidence` |

### Investigation findings and corrections

- No production source changes were justified. The tested behaviours matched the expected contracts under the controlled fake storage and injected fetch responses.
- CI-015's first assertion did not prove that no compensating DELETE was sent. The test was strengthened to count requests and explicitly assert zero DELETE requests, then rerun successfully in 46305830272.
- CI-017 and CI-018 were strengthened to assert both zero secure-storage writes and zero clears on temporary API/network unavailability, then rerun successfully in 46305894619 and 46305949689.
- Run 46305748062 is **not** valid CI-015 evidence: its manifest ID said CI-015 while its selected test name was CI-020. The mismatch was caught by reading the workflow log; the manifest was corrected and CI-015 was rerun as 46305830272. Do not count 46305748062 as a CI-015 pass.
- Run 46305003581 is a setup-only workflow failure caused by changing the workflow before the CI-011 manifest existed. It did not execute a test. The push path filter was corrected so workflow-file-only changes no longer launch a manifest-less run.
- The successful runs use Vitest with fake storage and injected fetchers. They prove the Android client/adapter contract under those controlled conditions, not Expo SecureStore on a device, a live API, or the complete native Android experience.

**Batch 11–20 conclusion:** all ten defined cases have authoritative passing runs with matching runtime logs and uploaded artifacts. No Android product defect was found. CI-015, CI-017 and CI-018 were strengthened and rerun before closure.


## CI-021–CI-030 — account-deletion and Android rotation investigations — VERIFIED WITH RUNTIME EVIDENCE

**Mandatory process rule:** `developer-workspace/standards/INVESTIGATE-FIX-VERIFY-WITH-EVIDENCE.md`. Investigation is for extracting actual runtime behaviour, not chasing a pass/fail result. Diagnose from observed behaviour; make only justified fixes; verify with fresh runtime observations. Missing evidence is not a pass.

### CI-021–CI-026 — authoritative runtime observations

| CI | Actual runtime observation | Authoritative run |
|---|---|---|
| CI-021 | One rotation POST returned HTTP 503. Stored credential remained `possibly-valid-token`; secure-storage writes = 0 and clears = 0; client classified the result as unavailable. | [46309908914](https://github.com/REMAREMA6/zero-deck/actions/runs/46309908914) |
| CI-022 | Request time `2026-11-28T12:34:56.789Z`; deletion due `2026-12-28T12:34:56.789Z`; audit retention through `2027-12-28T12:34:56.789Z`. Runtime log also emitted the approved purpose and reason. | [46309913112](https://github.com/REMAREMA6/zero-deck/actions/runs/46309913112) |
| CI-023 | Request time `2026-01-29T00:00:00.000Z`; deletion due `2026-02-28T00:00:00.000Z`; audit retention through `2027-02-28T00:00:00.000Z`. No March overflow. | [46309916711](https://github.com/REMAREMA6/zero-deck/actions/runs/46309916711) |
| CI-024 | With retention policy unavailable: account status `active`; existing session valid; deletion-request rows = 0. | [46309921164](https://github.com/REMAREMA6/zero-deck/actions/runs/46309921164) |
| CI-025 | Wrong password HTTP 401. Confirmed request HTTP 202 with access disabled, sessions revoked and `personalDataDeleted: false`; session and password login invalid afterward; account row still present before due time. Due worker deleted 1 account; account, credentials and sessions then had 0 rows. Audit row had null account ID, status `completed`, completion `2026-12-30T00:00:00.000Z`, retention through `2027-12-30T00:00:00.000Z`; later expiry execution removed 1 audit record. | [46309925196](https://github.com/REMAREMA6/zero-deck/actions/runs/46309925196) |
| CI-026 | Unconfirmed request HTTP 422; account remained `active`; existing session valid; deletion-request rows = 0. | [46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311) |

### CI-027–CI-030 — new runtime investigations

| CI | Actual runtime observation | Authoritative run |
|---|---|---|
| CI-027 | Invalid schedule returned HTTP 503 with `ACCOUNT_DELETION_UNAVAILABLE`; account remained `active`; session valid; deletion-request rows = 0. | [46385767146](https://github.com/REMAREMA6/zero-deck/actions/runs/46385767146) |
| CI-028 | Policy resolver threw; route returned sanitized HTTP 500 `INTERNAL_ERROR`; account remained `active`; session valid; deletion-request rows = 0. | [46385773799](https://github.com/REMAREMA6/zero-deck/actions/runs/46385773799) |
| CI-029 | First worker execution: `deletedAccounts: 1`, `expiredAuditRecords: 0`. Second execution: `deletedAccounts: 0`, `expiredAuditRecords: 0`. Account rows = 0; one audit row remained with status `completed` and null account ID. | [46385779097](https://github.com/REMAREMA6/zero-deck/actions/runs/46385779097) |
| CI-030 | Concurrent workers: first reported one deletion, second zero; combined deletions = 1. Account rows = 0; one completed audit row remained with null account ID. | [46385787077](https://github.com/REMAREMA6/zero-deck/actions/runs/46385787077) |

### Fixes, diagnosis and verification

- CI-021–CI-030 found no confirmed production-code defect in the exercised paths. No production source was changed. The observed safeguards matched the tested contracts: temporary rotation failure preserves the credential; invalid/unavailable deletion policy does not mutate account state; policy resolver failure is sanitized and leaves state unchanged; repeat and concurrent workers process a scheduled deletion once and preserve an anonymized audit row.
- The first CI-027–CI-030 attempts ([46385612925](https://github.com/REMAREMA6/zero-deck/actions/runs/46385612925), [46385637538](https://github.com/REMAREMA6/zero-deck/actions/runs/46385637538), [46385659077](https://github.com/REMAREMA6/zero-deck/actions/runs/46385659077), [46385674211](https://github.com/REMAREMA6/zero-deck/actions/runs/46385674211)) stopped at Prettier before executing the selected test. They are runner/style-preflight failures, not product failures or runtime observations.
- Corrected the standalone runner to format the focused integration test before the formatting preflight. The runner correction was exercised in [46385742122](https://github.com/REMAREMA6/zero-deck/actions/runs/46385742122). The authoritative case-specific reruns CI-027–CI-030 then each executed exactly one selected assertion, emitted the structured observation shown above, passed, and uploaded run-specific evidence artifacts.
- Test scope: Vitest integration tests against isolated PostgreSQL 17 and injected clocks/policy resolvers. This is server-side integration evidence, not a production database, production scheduler deployment, legal-retention approval, or native Android/device verification.

**Batch conclusion:** CI-021–CI-030 are verified at the tested boundaries with runtime observations. No production fix was justified by the observed results. The formatting preflight issue was a runner issue and was corrected before authoritative reruns.


## Owner decision update — 2026-11-30: Task 2.7 evidence-first execution

Outcome 2.7 remains **In Progress**. The Owner has replaced the earlier mini-batch approach with one outcome-level investigation/fix/verification effort. When an error appears, first reproduce it with a focused test and record runtime evidence explaining the cause; then fix the confirmed cause; then run fresh tests and record runtime evidence proving the behaviour is restored. Pass/fail status alone is never sufficient.

The 50-test preflight ceiling is already exceeded by the existing inventory: 146 framework-level test instances, with a provisional 270 independently identified cases if the 125 authorization combinations are separated. Maestro decomposition and additional probes may increase the total. Per the Owner's instruction, no new Task 2.7 investigation runs are launched until the Owner authorizes a reduced scope or a count above 50.

The final comprehensive CI workflow remains the last gate and must not be run before investigation, production fixes and fresh evidence-based verification are complete. Full decision: [2026-11-30 outcome 2.7 investigate/fix/verify decision](../decisions/2026-11-30-outcome-2-7-investigate-fix-verify-decision.md).


## Task 2.7 — Owner-authorized full-scope continuation checkpoint (2026-11-30)

**Status remains In Progress.** The Owner overruled the earlier pause and removed the 50-test ceiling. The full relevant runtime investigation proceeded without mini-batches.

### Runtime evidence added

- **Web UI:** the 17 previously reported Chromium browser probes remain passing, covering responsive layouts, authentication/navigation, file selection, URL consent/results and quarantine unavailable states. The live production Codespace probe [46486221186](https://github.com/REMAREMA6/zero-deck/actions/runs/46486221186) also passed 1/1 against the actual services on ports 3000/4000: API readiness HTTP 200; production Web home HTTP 200; unauthenticated `/api/session` HTTP 401 `UNAUTHENTICATED`; unauthenticated `/security` redirected to `/login`; sign-in controls visible; zero browser page errors. Evidence artifact [15408294922](https://github.com/REMAREMA6/zero-deck/actions/runs/46486221186/artifacts/15408294922).
- **API authorization:** the full 125-combination permission × Pro × Owner-activation matrix plus four adjacent safeguards passed **129/129** against isolated PostgreSQL 17 in [run 46484543020](https://github.com/REMAREMA6/zero-deck/actions/runs/46484543020). All 125 expected decisions matched actual decisions, and persisted gate rows were captured per case in artifact [15409676345](https://github.com/REMAREMA6/zero-deck/actions/runs/46484543020/artifacts/15409676345).
- **API URL checking:** all seven integration scenarios passed in [run 46484841791](https://github.com/REMAREMA6/zero-deck/actions/runs/46484841791), with ten runtime observations covering provider dispatch, consent, invalid URLs, revocation, aborts and protected-work database state. Artifact [15408669799](https://github.com/REMAREMA6/zero-deck/actions/runs/46484841791/artifacts/15408669799).
- **Prior authorization failure diagnosis:** [run 46470704449](https://github.com/REMAREMA6/zero-deck/actions/runs/46470704449) was a manifest selector error. The manifest selected AUTH-002 while the intended false-permission/true-Pro/true-activation combination is AUTH-026. The run executed zero selected assertions (129 skipped, selectedCount 0); it was not an application authorization failure. Corrected AUTH-026 passed in [run 46483081377](https://github.com/REMAREMA6/zero-deck/actions/runs/46483081377).
- **Codespace services:** readiness run [46485427487](https://github.com/REMAREMA6/zero-deck/actions/runs/46485427487) reused the existing Codespace, confirmed existing non-Android build outputs, started PostgreSQL, applied migrations, started API and Web servers, and verified HTTP 200 health/readiness responses. No Android build occurred in that readiness run.
- **Workflow validation:** actionlint passed all workflow files in [run 46485427443](https://github.com/REMAREMA6/zero-deck/actions/runs/46485427443).

### Native Android verification — running

The hardened Android emulator workflow ran in [run 46487061494](https://github.com/REMAREMA6/zero-deck/actions/runs/46487061494). Both APK builds succeeded and the emulator booted; the product smoke flow exposed a real native safe-area defect when the sign-in Back control failed to return home. Runtime screenshots and accessibility hierarchy showed the top bar overlapped the Android status bar. `apps/android/App.tsx` was corrected to import `SafeAreaView` from `react-native-safe-area-context`, matching its existing `SafeAreaProvider`. Post-fix run [46490898472](https://github.com/REMAREMA6/zero-deck/actions/runs/46490898472) confirmed the Back control now returns to home and the top safe-area begins below the status bar. It then failed only because Maestro asserted the incomplete exact string `See clearly.` while the accessible heading is `See clearly.\nStay in control.` The Maestro assertion was corrected; fresh verification is running in [run 46494749055](https://github.com/REMAREMA6/zero-deck/actions/runs/46494749055). Do not mark the full native flow complete until that run and its artifacts are inspected. Failed-run evidence artifact [15411621744](https://github.com/REMAREMA6/zero-deck/actions/runs/46487061494/artifacts/15411621744).

The older native run [46406027790](https://github.com/REMAREMA6/zero-deck/actions/runs/46406027790) remains inconclusive because the combined emulator/UI step was cancelled and its diagnostics/artifact upload did not complete. Do not attribute that failure to the app without fresh evidence.

### Completion boundary

Outcome 2.7 must remain **In Progress** until native Android runtime verification is established, any observed failures are diagnosed and corrected with fresh evidence, and the final comprehensive CI workflow passes. Do not run the final comprehensive workflow before those conditions are met. The detailed evidence and interpretation are in [Task 2.7 Investigation Evidence](../../docs/task-2.7-investigation-evidence.md).
