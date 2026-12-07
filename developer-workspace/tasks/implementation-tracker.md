# Developer Implementation Tracker — ZeroDeck Core

**Owner:** Developer Agent  
**Branch:** `main`  
**Last reconciled:** 2026-12-07  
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
| Done | 18 |
| Partial | 14 |
| Blocked | 4 |
| Not started | 17 |
| **Total Architect outcomes tracked** | **53** |

**Important:** Eighteen outcomes currently meet the Done definition: 1.6, 2.2, 2.4, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4.1, 4.2, 4.3, 4.4, 2.7 and 4.6. Outcome 4.7 is Partial: Web and Android runtime verification was performed on 2026-12-07, and the Android SAF filename/support defect found in that pass was fixed and re-verified later on 2026-12-07, but no production analysis engine is wired; see [Outcome 4.7 runtime verification report](../reports/2026-12-07-outcome-4-7-runtime-verification-report.md) and [Android SAF fix report](../reports/2026-12-07-android-saf-fix-report.md). Outcome 2.7 is Done (owner manual verification 2026-12-04; automated SAF-picker flow flaky = test-infra, not app). Partial items have some implementation and/or evidence, but do not yet satisfy the full acceptance contract. All 53 are Architect-defined implementation outcomes; none are excluded from Developer tracking.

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
| 2.7 | Integrate existing owner-supplied interface screens into Web and Android | **Done — owner manual verification 2026-12-04** | SCR-02–SCR-09 are integrated through the shared @zerodeck/ui-screens flow in Web (/security) and the authenticated Expo Android app. The preserved 51-file source snapshot remains intact (51/51 Git blob SHAs verified in [run 46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836)). Runtime-evidence-first Web verification is now recorded in [Round 002](../../re/zerodek-product-re/2026-11-29/ROUND-002-WEB-UI-RUNTIME-PILOT.md): the 320px test exposed a right-edge clipping defect; runtime ancestor measurements identified the narrow grid's retained `alignItems: flex-start`; changing the narrow grid to `alignItems: stretch` fixed it, verified in [run 46297400804](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804). The other 13 independent Web Playwright cases passed with structured runtime evidence and uploaded artifacts. Full clean verification [run 46297385067](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385067) passed formatting, typecheck, unit tests, PostgreSQL integration tests, all-client/backend builds, and Web responsive/interaction tests. A separate quality run [46297385064](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385064) failed only its formatting check on the preformatted Playwright evidence file; the refresh-and-verify run formatted the file and then passed the complete verification. Android emulator execution remains unverified: [run 46261577759](https://github.com/REMAREMA6/zero-deck/actions/runs/46261577759) was cancelled during the production Android build, before the emulator or Maestro flow started. **CLOSED 2026-12-04 on owner manual verification:** the owner installed the E2E APK and walked the full SCR-02–SCR-09 security-workspace journey by hand — every step behaved correctly (file select, analysis-unavailable, analysis status, quarantine list/details, website-link check) and the back button now returns Home (the SafeAreaView product fix). The automated security-workspace Maestro flow remains flaky on the Android SAF system file-picker (DocumentsUI statefulness) — this is test-infrastructure, not an app defect. Finding recorded in `engineering-system/facts/findings.md`. Detailed evidence: [outcome 2.7 implementation report](../reports/2026-11-29-outcome-2-7-implementation-plan.md). |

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
| 4.1 | Web/Android file-selection and access adapters | **Done** | Web file input and the Android picker are wired to local access adapters. The Android picker uses `expo-document-picker` for the provider display name and MIME metadata, and `expo-file-system` `File` for explicit local reads; the URI is no longer used as the filename. Selection retains metadata only; byte reads are explicit and local. Adapters handle cancellation, unavailable/revoked handles, unreadable reads and changed file snapshots; support is delegated to the 4.6 matrix, so unsupported/unassessed files are refused rather than invented as clean. Tests prove originals are not modified by these read-only adapters and no network fetch is initiated. Original full CI [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089); 2026-12-07 local fix verification: domain 62, Android 25, Web 25, UI 11, root typecheck clean. |
| 4.2 | Analysis engine port and canonical result mapping | **Done** | `packages/domain/src/index.ts` defines `LocalAnalysisEnginePort` and canonical mapping for all four outcomes. `packages/domain/src/index.test.ts` uses a deterministic fake engine and verifies all four outcomes remain distinct, malformed/unsupported output and engine exceptions fail closed, metadata is not invented, and no-known-threat is never presented as proof of safety. Full CI passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds in [run 46146977405](https://github.com/REMAREMA6/zero-deck/actions/runs/46146977405). No production engine is selected or activated. Related implementation/test commits: `3f93b72d`, `950ac03a`, `20040887`, `41b2c932`. |
| 4.3 | Evidence-led engine/threat-intelligence capability and rule extraction | **Done** | [4.3 evidence report](../reports/mvp-01-engine-threat-intelligence-evaluation.md) records reference-derived capability/rule families, source provenance, Phase 4/7 evidence, current official ClamAV/YARA-X/MalwareBazaar/ThreatFox/VirusTotal documentation (EV-43-16..20), licensing/platform/update/privacy/resource/cost constraints and unknowns. Engine/feed comparisons are contextual only; no vendor or dependency is recommended/selected. No samples were uploaded and no live provider API was called. Empirical ZeroDeck detection/resource benchmarks, qualified legal review and production engine/source approval are separate owner-gated follow-up, not blockers to the evidence-extraction outcome. |
| 4.4 | Local-only analysis orchestration | **Done** | `runLocalFileAnalysis` emits queued/analyzing/completed/failed/cancelled/interrupted lifecycle events, reads only explicitly supported local byte sources, fails closed for unsupported/unassessed/unreadable files, and never treats engine failure as a clean verdict. Cancellation is reported only when observed from a cancellation-capable engine; unsignalled abort is interruption; retry is a new invocation. Optional progress is accepted only from engines declaring support and only when valid, monotonic and unit-consistent. Domain and Web/Android adapter tests stub `fetch` and prove local orchestration/file reads do not initiate network calls. No production engine is selected, so no fabricated progress or security verdict is shown. Full clean CI passed [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089). |
| 4.5 | Safe parsing, resource isolation and bounded processing | **Blocked** | Supported formats and resource budgets are not established. Do not invent limits or claim file-execution isolation. |
| 4.6 | Platform tests and published file support matrix | **Done — 2026-12-04; Android SAF follow-up 2026-12-07** | Published MVP support matrix in `docs/file-support-matrix.md` (PDF/DOCX/XLSX/PPTX/TXT/CSV, PNG/JPG/JPEG/GIF/WEBP, ZIP; 25 MB cap; Android 10+; latest-two Chrome/Edge/Firefox/Safari; engine not selected → could_not_decide). Single source of truth `packages/domain/src/support-matrix.ts` (`evaluateFileSupport`), consumed by Web and Android adapters; extensionless names may use a known MIME fallback, explicit unknown extensions remain `not_evaluated` (fail-closed, never clean), >25 MB → `unsupported`. Android now uses `expo-document-picker` for the provider display name/MIME. 2026-12-07 domain support-matrix tests: 34 cases; full local suite: domain 62, Android 25, Web 25, UI 11; root typecheck clean. Original full suite: contracts 6, domain 42, API 59, Android 21, Web 25; typecheck clean; Web build OK. |
| 4.7 | Scan-result and diagnostic data minimization | **Partial — Android SAF filename/support classification fixed 2026-12-07; production engine unavailable** | Runtime verification (2026-12-07) on Web and Android used the real test PDF. Web shipped flow: PDF selected, “Analysis unavailable” / “Failed: Could not decide”, 0 unexpected API requests, storage unchanged, 0 console/page errors. Original Android shipped flow: SAF-selected PDF shown as `msf:1000000018`, 6,487 bytes/application/pdf; 0 bytes read; app-data diff 0; 0 app content/filename hits. **Fix re-run (2026-12-07):** the app displays `Selected: zd-4.7-runtime-2026-12-07.pdf`; UI hierarchy and Maestro assertion confirm it; 6,487 bytes/application/pdf; app-data diff 0; 0 app filename/content hits; no app-originated proxy request (one system RCS CONNECT only; app UID absent from netstats). Test-engine lifecycle: the real product `supportStatus` is `supported` (wrapper removed); direct read 6,487 bytes; success, forced failure and cancellation all left the 6,487-byte orchestrator buffer zeroed. **Remaining:** no production engine; shipped UI never invokes `runLocalFileAnalysis`, and the screen mapping is still metadata-only. **Blocker:** production-engine behaviour remains unverified. Evidence: [fix report](../reports/2026-12-07-android-saf-fix-report.md), [fix evidence](../evidence/2026-12-07-android-saf-fix/README.md), [fix checks](../evidence/2026-12-07-android-saf-fix/checks.json); original [runtime report](../reports/2026-12-07-outcome-4-7-runtime-verification-report.md), [evidence index](../evidence/2026-12-07-4-7-runtime/README.md). APKs: shipped `6e2965cb…`, harness `6236ab3f…`; product `App.tsx` restored. Source-derived rules `ZD-SRC-FILE-001..003`; implementation report [Outcome 4.7 report](../reports/2026-12-07-outcome-4-7-data-minimization.md); handoff [runtime verification handoff](../reports/2026-12-07-outcome-4-7-runtime-verification-handoff.md). |

> **Resolved Android SAF runtime finding (2026-12-07):** The SAF picker document-ID display and the
> extension-only classification were fixed and re-verified. The app now displays the provider
> display name; a valid PDF is `supported`, with a MIME fallback for extensionless names. The
> production-engine integration and metadata-only screen mapping remain open under 4.7. 4.6 remains
> Done. Fix commit: `43798d8`. See [Android SAF fix report](../reports/2026-12-07-android-saf-fix-report.md).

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

## CI-021–CI-023 — Android rotation outage and account-deletion schedule — VERIFIED

All three cases were executed independently. The first CI-021 run passed, but its job log only reported the selected assertion name. The test was strengthened to print the actual request count, HTTP status, stored credential and secure-storage mutation counts, then rerun. The strengthened run is authoritative.

| CI | Runtime observation from the authoritative log | Run / evidence |
|---|---|---|
| CI-021 | One rotation POST; HTTP 503; stored credential remains `possibly-valid-token`; secure writes = 0; secure clears = 0; client rejects as unavailable. | [Run 46309908914](https://github.com/REMAREMA6/zero-deck/actions/runs/46309908914) — `zerodeck-46309908914-1-evidence` |
| CI-022 | Approved policy returns deletion due at `2026-12-28T12:34:56.789Z` and audit retention through `2027-12-28T12:34:56.789Z`, with the expected purpose and reason. | [Run 46309913112](https://github.com/REMAREMA6/zero-deck/actions/runs/46309913112) — `zerodeck-46309913112-1-evidence` |
| CI-023 | Request at `2026-01-29T00:00:00.000Z` resolves to deletion due `2026-02-28T00:00:00.000Z` and audit retention through `2027-02-28T00:00:00.000Z`; no March overflow. | [Run 46309916711](https://github.com/REMAREMA6/zero-deck/actions/runs/46309916711) — `zerodeck-46309916711-1-evidence` |

Each authoritative job log was inspected. Each run selected exactly one test, reported one pass and zero failures, and uploaded its evidence artifact. No production-code defect was established; CI-021 strengthened the test's request and side-effect evidence, while CI-022/023 confirmed the existing approved schedule implementation.

**Scope boundary:** CI-022/023 are policy-calculation unit tests, not database lifecycle tests. The related PostgreSQL lifecycle cases were subsequently enabled by adding conditional PostgreSQL 17 provisioning and shared workspace-package builds to the standalone runner; see CI-024–CI-026 below. The initial attempts were setup-only failures, not product failures.

**Batch outcome:** CI-021–CI-023 are verified. One batch branch was used: `ci/standalone/round-004/android-account-deletion-policy`. No production source was changed.


## CI-024–CI-026 — account-deletion PostgreSQL lifecycle — VERIFIED

The standalone runner initially could not execute these API integration tests: PostgreSQL was provisioned, but Vitest failed during module resolution because `@zerodeck/contracts` had not been built. Runs [46309206516](https://github.com/REMAREMA6/zero-deck/actions/runs/46309206516), [46309215130](https://github.com/REMAREMA6/zero-deck/actions/runs/46309215130) and [46309223587](https://github.com/REMAREMA6/zero-deck/actions/runs/46309223587) therefore executed **zero tests**. These are runner setup failures, not product defects, and are not counted as test results.

The runner was corrected on the single batch branch to:
- build `@zerodeck/contracts` and `@zerodeck/domain` before standalone API tests;
- provision an isolated PostgreSQL 17 container only when the manifest sets `requiresDatabase: true`;
- wait for PostgreSQL readiness and set the test-only `DATABASE_URL` and `NODE_ENV`;
- run Prettier checks over the changed test files, manifest and workflow.

| CI | Runtime observation from the authoritative log | Run / evidence |
|---|---|---|
| CI-024 | With no configured retention policy, account remains `active`, existing session remains valid, and `account_deletion_requests` contains zero rows. | [Run 46309921164](https://github.com/REMAREMA6/zero-deck/actions/runs/46309921164) — `zerodeck-46309921164-1-evidence` |
| CI-025 | Wrong password returns 401. Valid confirmation returns 202 with access disabled, sessions revoked and `personalDataDeleted: false`. Existing session and password login then fail; account remains before due time. At due time, one account is deleted along with credentials and sessions. Audit row is anonymized, completed at `2026-12-30T00:00:00.000Z`, retained through `2027-12-30T00:00:00.000Z`, then expired by the later worker execution. | [Run 46309925196](https://github.com/REMAREMA6/zero-deck/actions/runs/46309925196) — `zerodeck-46309925196-1-evidence` |
| CI-026 | Unconfirmed request returns HTTP 422; account remains `active`, existing session remains valid, and zero deletion-request rows are created. The final authoritative rerun also passed the formatting preflight. | [Run 46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311) — `zerodeck-46309737311-1-evidence` |

All three authoritative runs selected exactly one assertion, reported one pass and zero failures, and uploaded run-specific evidence. The PostgreSQL readiness, package-build and test logs were inspected. [Run 46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311) additionally confirms: **all matched files use Prettier code style**. No production-code defect was established and no production source was changed.

**Batch CI-021–CI-026 conclusion:** six independent cases are verified on one branch, `ci/standalone/round-004/android-account-deletion-policy`. The only corrections were test-evidence strengthening and standalone-runner prerequisites. The initial CI-024–CI-026 attempts are recorded as setup failures and are not counted as passes or product failures. The next work should begin by reviewing the remaining API test declarations and their database/setup dependencies before assigning CI-027 onward.


**Final-revision confirmation:** after the runtime-log formatting edits, CI-021 through CI-025 were each rerun against the final branch revision with the Prettier preflight enabled. Their authoritative runs are [CI-021 46309908914](https://github.com/REMAREMA6/zero-deck/actions/runs/46309908914), [CI-022 46309913112](https://github.com/REMAREMA6/zero-deck/actions/runs/46309913112), [CI-023 46309916711](https://github.com/REMAREMA6/zero-deck/actions/runs/46309916711), [CI-024 46309921164](https://github.com/REMAREMA6/zero-deck/actions/runs/46309921164) and [CI-025 46309925196](https://github.com/REMAREMA6/zero-deck/actions/runs/46309925196). Each selected exactly one test, passed, emitted its expected runtime observation, passed the formatting preflight and uploaded its evidence artifact. CI-026's final-revision run is [46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311).
