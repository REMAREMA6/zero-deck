# Developer Task Breakdown — ZeroDeck Core Product

This is the Developer-owned executable breakdown of the Architect's outcome-level implementation plans. The Architect's OpenSpec task plan remains the source of outcome goals and acceptance contracts. This file is the Developer's execution tracker.

## Phase 0 — Upstream workspace and implementation reconciliation (Architect outcome 1.6)

**Status: Complete — 2026-11-29.** The Architect's updated architecture, RE Software Rules/interface source review, PM contracts/decisions/platform assessment, current Developer implementation and owner-supplied UI repository were inspected. The Developer plan, technical decisions, repository baseline and 53-outcome tracker have been reconciled. Evidence: [2026-11-29 architecture reconciliation](../reports/2026-11-29-architecture-reconciliation.md).

**Consulted upstream material**
- RE: Software Rules provenance/ownership, evidence, rule traceability, owner rules, PM product-material rules, open properties/property inventory/facet map/scenarios, Phase 4 source-rule extraction, Phase 6 interface source review, UI-SRC rules, screen/capability inventories and RE closeout.
- PM: tracker/plan, five canonical contracts, platform/integration architecture assessment, PM-authored product rules, authentication owner decisions, Phase 9 owner-decision/question-disposition registers, architecture handoff, and relevant screen/design materials.
- Architect: updated proposal, design, tasks, decision log, open-decision register, requirement traceability, Developer handoff and OpenSpec validation.
- Existing Developer work: core execution plan, technical decisions, repository baseline, implementation tracker, detailed task breakdown, source code and CI evidence.

**Acceptance criteria**
- [x] Upstream decisions are preserved with their actual authority and maturity labels.
- [x] PM client stack direction is carried into the architecture; Developer framework freedom is limited to genuinely open backend/tooling details.
- [x] The owner-supplied UI source is recognized as existing first-party design/implementation input, not third-party prior art.
- [x] Existing code is reviewed against the updated architecture; the UI integration gap is recorded rather than hidden.
- [x] Missing standalone RE/PM release packages are recorded as a gap; existing workspaces and substantive deliverables are consulted instead of inventing release documents.
- [x] Developer-owned plan, technical decisions, repository baseline and tracker are updated.
- [x] 4.3 remains an independent active task and is not blocked by UI integration.

## Phase A — Foundation

### A1. Monorepo and toolchain

**Status: Complete — frozen-lockfile CI, typecheck, formatting, Web build and Android export passed in run 46138639267.**

**Description:** Establish the TypeScript workspace and buildable Web, Android and API package boundaries.

**Acceptance criteria**
- [x] pnpm resolves one workspace and one committed lockfile from a clean checkout.
- [x] TypeScript strict configuration is shared without merging platform-specific build settings.
- [x] Web, Android, API, contracts and domain packages each expose their own build/typecheck commands.
- [x] No hosted integration credentials are required.

**Verification**
- [x] Clean GitHub Actions dependency install succeeds with frozen lockfile.
- [x] Workspace typecheck and formatting pass.
- [x] Next.js production build and Expo Android export pass.

**Dependencies:** None.  
**Files likely touched:** package.json, pnpm-workspace.yaml, pnpm-lock.yaml, tsconfig.base.json, apps/*/package.json, app entry points.  
**Estimated scope:** Large (scaffold spans multiple packages).

### A2. Backend bootstrap and safe configuration

**Status: Complete — configuration validation and readiness tests passed in CI run 46138912170.**

**Description:** Establish one Fastify modular-monolith API process with validated configuration, health/readiness and safe error handling.

**Acceptance criteria**
- [x] Missing/invalid required configuration prevents startup with field names/codes but no secret values.
- [x] Liveness does not depend on PostgreSQL; readiness performs a real database check.
- [x] Database outage returns unavailable and never reports ready.
- [x] Unhandled errors return a generic structured response and do not expose stack/database details.

**Verification**
- [x] Unit tests cover liveness, readiness success/failure and configuration validation.
- [x] API build and typecheck pass.

**Dependencies:** A1.  
**Files likely touched:** apps/api/src/config.ts, app.ts, server.ts, db/pool.ts, tests.  
**Estimated scope:** Medium (3–5 files).

### A3. PostgreSQL migration and repository foundation

**Status: Complete — PostgreSQL 17 migration idempotency, checksum mismatch and rollback tests passed in CI run 46138912170.**

**Description:** Establish a versioned SQL migration runner and real PostgreSQL integration test path.

**Acceptance criteria**
- [x] Fresh PostgreSQL can initialize the migration ledger and apply ordered SQL migrations.
- [x] Applied migration checksums are immutable; a changed applied migration fails closed.
- [x] Each migration runs transactionally and failure rolls back.
- [x] Core CI uses PostgreSQL 17, not SQLite or an in-memory substitute.

**Verification**
- [x] Integration test connects to the PostgreSQL service and proves readiness.
- [x] Migration runner is exercised in CI.
- [x] Later migration tests cover idempotency, checksum mismatch and failure rollback.

**Dependencies:** A1, A2.  
**Files likely touched:** apps/api/src/db/*, apps/api/migrations/*, apps/api/test/*.test.ts, core-ci.yml.  
**Estimated scope:** Medium.

### A4. Shared contracts and domain semantics

**Status: Complete — contract/domain semantics and unit tests passed in CI run 46138520229.**

**Description:** Establish shared runtime-validated contracts and canonical domain result types consumed by Web, Android and API.

**Acceptance criteria**
- [x] API error and health response shapes are validated.
- [x] File-analysis outcomes remain distinct: confirmed threat, suspicious, no known threat found, could not decide.
- [x] Inconclusive or no-match outcomes are never converted into a claim of safety.
- [x] Both clients and API use the same shared package boundaries.

**Verification**
- [x] Contract and domain unit tests pass.
- [x] All workspace packages typecheck.

**Dependencies:** A1.  
**Files likely touched:** packages/contracts/src/*, packages/domain/src/*.  
**Estimated scope:** Small/Medium.

**Checkpoint A**

**Status: Complete — frozen-lockfile CI, formatting, typecheck, unit/integration tests and Web/Android builds passed in run 46138912170.**
- [x] A1–A4 evidence is green in GitHub Actions.
- [x] Lockfile is committed and CI uses frozen installation.
- [x] Real PostgreSQL integration evidence exists.
- [x] Web and Android shells build.

### A5. Existing owner-supplied interface integration (Architect outcome 2.7)

**Status: Complete — owner manually installed the E2E APK and verified the full SCR-02–SCR-09 security-workspace journey on 2026-12-04 (finding F1). Web responsive/interaction CI and the Android integration/build checks also passed. Automated Android Maestro/SAF-picker verification remains flaky test infrastructure and is non-blocking for this owner-accepted closure.**

**Description:** Integrate the preserved owner-supplied Expo/React Native screen components and Next.js preview wrappers into the existing Web and Android clients.

**Acceptance criteria**
- [x] SCR-02–SCR-09 are reused: Dashboard, File Selection, Scan Progress, File Result, Website/Link Input, Link Result, Quarantine List and Quarantine Details.
- [x] Original visual hierarchy, layout, styling, assets and interaction patterns are preserved; only routing/platform bridges/callbacks are adapted as needed.
- [x] Demo/sample data, fake progress and placeholder actions are replaced with real domain/service state or truthful unavailable/unsupported states.
- [x] SCR-01 Welcome remains optional until its exact MVP inclusion is approved; no non-MVP screens are added by implication.
- [x] No replacement UI is designed from scratch.

**Verification:** Playwright visual/interaction evidence at phone, tablet and desktop viewport classes; Android UI/instrumentation evidence where available; source/visual comparison.
**Dependencies:** Outcome 1.6 and existing app/domain/platform adapters.
**Source:** `developer-workspace/reference-interface/lordwhitefire-Zerodek/SOURCE-SNAPSHOT.md`.
**Estimated scope:** Large; split by capability while preserving one visual baseline.


### A5.1 — Preserve and automatically verify the pinned UI source snapshot

**Status: Done — 2026-11-29.**

**Description:** Before adapting any screen, add a deterministic CI integrity check for the 51 preserved text files in the owner-supplied UI snapshot. The check must compare each local file's Git blob SHA-1 with the immutable source/blob manifest in `SOURCE-SNAPSHOT.md`. This protects the original design/source evidence while adapted production components are introduced separately.

**Acceptance criteria**
- [x] Parse all 51 file/path/blob-SHA entries from `developer-workspace/reference-interface/lordwhitefire-Zerodek/SOURCE-SNAPSHOT.md`.
- [x] Resolve Expo paths under `download/security-scanner-expo/` and Next.js preview paths under `nextjs-preview/`; reject path traversal and missing files.
- [x] Compute Git-compatible blob SHA-1 from each file's exact bytes and fail with the specific path and expected/actual SHA on mismatch.
- [x] Run the check in GitHub Actions core CI without adding third-party dependencies.

**Verification**
- [x] GitHub Actions core CI passes the source integrity step and the existing quality/build suite (run [46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836)).
- [x] The script reports 51/51 verified files.

**Dependencies:** Outcome 1.6 source preservation complete; Architect outcome 2.7 is now closed.
**Files likely touched:** `scripts/verify-reference-interface.mjs`, `.github/workflows/core-ci.yml`.
**Estimated scope:** Small.

### A5.2–A5.10 — Developer-owned execution breakdown for outcome 2.7

**Implementation status: Complete — A5.2–A5.10 and Outcome 2.7 are closed on 2026-12-04 by owner manual verification of the installed E2E APK.** The automated Maestro flow remains flaky around Android SAF/DocumentsUI and is tracked as test-infrastructure, not an application defect. This is the Developer execution breakdown, not an Architect task-plan amendment. Preserve the distinction between completed owner verification and the still-unverified automated emulator flow.

**Historical pre-implementation baseline (2026-11-29; superseded by the implementation and closure evidence below)**
- The immutable source snapshot contains 51 text files and its 51/51 Git blob integrity check passes in core CI run [46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836). Do not edit anything under the preserved snapshot.
- The Expo hand-off contains the eight in-scope screens SCR-02–SCR-09. Its README explicitly identifies sample dashboard/history/quarantine records, sample file rows, animated demo progress and sample result/verdict content. These are preview-only and must not enter ZeroDeck product state.
- The Next.js preview supplies the React Native Web route wrappers, `ScreenLoader`, React Native shim, native-global/icon bridge and safe-area metrics. The current `apps/web` package does not yet declare the React Native Web / Expo icon bridge dependencies; `apps/android` does not yet declare the full screen-source icon dependency set. Dependency versions and the pnpm lockfile must be reconciled together, never bypassing frozen-lockfile CI.
- Current Web and Android entry screens are the existing dark core-build shell, with file selection already wired to the existing platform adapters. Neither client currently renders SCR-02–SCR-09.
- Existing Developer work already provides file-selection adapters (4.1), canonical analysis mapping (4.2), and local analysis orchestration (4.4). Screen integration must consume these boundaries; it must not introduce cloud file analysis or claim an engine is active where it is not.
- Quarantine UI must remain truthful while platform feasibility, key lifecycle and retention decisions are unresolved. No demo quarantine items, automatic isolation, fake restore, deletion or retention promises.

#### A5.2 — Screen-runtime dependency and platform bridge foundation

**Status: Done — Expo 58 / React Native 0.88 dependencies, the Next.js React Native Web bridge, safe-area/icon-font support and frozen-lockfile install verified in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Prepare the existing Web and Android workspaces to consume the preserved Expo/React Native screens and Next.js preview wrappers without altering the pinned source snapshot.

**Acceptance criteria**
- [x] Inventory all direct imports used by SCR-02–SCR-09 and their exact Expo 58 / React Native 0.88 compatible versions.
- [x] Add only required direct dependencies to the appropriate client packages and update `pnpm-lock.yaml` using pnpm 12; frozen-lockfile installation remains enabled.
- [x] Bring across only the necessary Next.js React Native Web bridge files/configuration and icon-font handling; exclude unrelated preview UI, admin routes, CMS and dependencies.
- [x] Android and Web typecheck/build from clean CI; no `ignoreBuildErrors` workaround and no changes to the pinned snapshot.

**Verification:** frozen-lockfile install, format, typecheck, Web production build and Android export in GitHub Actions.
**Dependencies:** A5.1 complete.
**Estimated scope:** Medium/Large.

#### A5.3 — SCR-02 Dashboard integration on Web

**Status: Done — the preserved dashboard renders at /security; preview records and sample counts are removed; responsive and interaction checks passed in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Render the preserved dashboard screen through its existing Next.js preview wrapper/React Native Web bridge and connect only supported navigation and real account state.

**Acceptance criteria**
- [x] Dashboard route renders the preserved hierarchy, styling, icons and responsive sidebar/mobile navigation.
- [x] Remove all hard-coded scan/history/quarantine sample records from the production adaptation; show an honest empty state until real records exist.
- [x] File-selection action navigates to the existing Web file-selection flow; website-check action enters the actual consent/gate flow or reports unavailable without dispatch.
- [x] No sample account identity, scan counts, threat verdicts, retention settings or fake action success.
- [x] Web dashboard route and interactions have automated tests.

**Verification:** Web build, route/component tests and Playwright phone/tablet/desktop smoke and interaction checks.
**Dependencies:** A5.2.
**Estimated scope:** Medium.

#### A5.4 — SCR-02 Dashboard integration on Android

**Status: Done — owner manually installed the E2E APK and verified the authenticated SCR-02–SCR-09 Android journey on 2026-12-04 (finding F1).** The automated Maestro flow remains flaky at the Android SAF/DocumentsUI picker; this automation limitation is recorded separately and does not negate the observed app journey.

**Description:** Render the preserved dashboard component in the Expo application and connect it to the existing authenticated app shell.

**Acceptance criteria**
- [x] Dashboard is reachable through the existing authenticated session flow without weakening session restoration or account actions.
- [x] Preserve responsive navigation and layout from the source component.
- [x] Use real persisted/API state only; otherwise show empty/unavailable states. Remove sample records and simulated actions.
- [x] File-selection action opens the existing Android file adapter; URL action does not bypass the website consent and authorization gates.
- [x] Account/session actions remain reachable and server-authoritative.

**Verification:** Android typecheck/export and component/navigation tests; emulator evidence when available through CI.
**Dependencies:** A5.2.
**Estimated scope:** Medium.

#### A5.5 — SCR-03 File Selection integration on Web and Android

**Status: Done — Web file selection and the Android document-picker adapter expose verified metadata only; selection does not read bytes, upload or start analysis. Web regression passed in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Adapt the preserved file-selection screen to the existing Web and Android file-access adapters.

**Acceptance criteria**
- [x] Remove fictional recent files, documents, images and downloads; do not enumerate device storage or invent file metadata.
- [x] Browse/select invokes the platform adapter; selection displays only verified metadata already exposed by the adapter.
- [x] Selection does not read bytes, upload, or start analysis automatically.
- [x] Unsupported, cancelled, revoked and unreadable access states remain distinct and truthful.
- [x] Continue action is enabled only for a valid current selection and hands off to the real analysis lifecycle.

**Verification:** Web/Android adapter and UI tests for selection, cancellation, revoked access, metadata and no-read/no-upload invariants.
**Dependencies:** A5.2–A5.4; existing outcome 4.1.
**Estimated scope:** Medium/Large.

#### A5.6 — SCR-04 Scan Progress and SCR-05 File Result integration

**Status: Done — the shared progress/result screens use the canonical failure lifecycle and truthfully show that analysis was not performed while no approved local engine is configured; fake progress and sample verdicts are not used. Verified in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Connect the preserved progress/result screens to the existing local analysis orchestration and canonical result model.

**Acceptance criteria**
- [x] Remove simulated percentage/timer progress and sample threat result content.
- [x] Progress reflects actual engine lifecycle events only; if no approved engine is available, show a truthful unavailable/could-not-decide state without pretending a scan ran.
- [x] Cancellation, interruption, retry and all four canonical outcomes remain distinct.
- [x] Result metadata comes only from the actual analysis result; no hard-coded dates, threat names or quarantine state.
- [x] No selected file bytes cross the backend/network boundary.

**Verification:** deterministic lifecycle/result tests, cancellation/failure tests, Web and Android build and interaction coverage.
**Dependencies:** A5.5; existing outcome 4.2 and 4.4.
**Estimated scope:** Large.

#### A5.7 — SCR-06 Website/Link Input integration

**Status: Done — URL validation and explicit consent precede the server request; the clients do not fetch destinations; server-authoritative permission, Pro and Owner activation gates remain in force. Consent/denial behaviour passed in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Adapt the preserved URL input screen to the existing server-side URL-check consent and authorization boundary.

**Acceptance criteria**
- [x] Preserve HTTP/HTTPS validation and user-facing layout; remove example URLs that could be mistaken for product evidence.
- [x] Show required disclosure and obtain explicit consent before any request is dispatched.
- [x] Pro entitlement, owner activation and `website.check` permission remain independent server-authoritative gates; false/unknown/unavailable denies.
- [x] The client never fetches the submitted destination, crawls or follows arbitrary redirects.
- [x] Unavailable/gated states are explicit and no provider call is made on denial.

**Verification:** UI validation/consent tests plus API integration tests asserting denied cases produce zero provider calls.
**Dependencies:** A5.2; existing authorization and URL-check service boundaries.
**Estimated scope:** Medium.

#### A5.8 — SCR-07 Link Result integration

**Status: Done — link results preserve canonical known-threat, suspicious, no-match and inconclusive outcomes plus blocked/cancelled/unavailable states; no-match is not presented as safe. Verified in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Render the preserved link-result screen from actual approved-provider/fake-provider outcomes only.

**Acceptance criteria**
- [x] Remove the sample "Likely dangerous" verdict and any hard-coded URL/timestamp.
- [x] Map actual provider outcomes to the approved canonical result vocabulary; no-known-match is not called safe.
- [x] Outage, timeout, denied, cancelled and inconclusive states are not mapped to a clean result.
- [x] Copy/open actions are safe, explicit and do not automatically navigate to a potentially harmful URL.

**Verification:** contract mapping tests and Web/Android interaction tests for each result/failure state.
**Dependencies:** A5.7.
**Estimated scope:** Medium.

#### A5.9 — SCR-08 Quarantine List and SCR-09 Quarantine Details integration

**Status: Done — quarantine list/details show truthful unavailable/empty states; no sample records, invented retention, encryption, restore/delete or secure-erasure claims remain. Verified in [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215).**

**Description:** Integrate the preserved quarantine screens while respecting unresolved platform and product-policy gates.

**Acceptance criteria**
- [x] Remove sample quarantined files, fake dates, hard-coded retention/purge calculations and fictional encrypted-storage claims.
- [x] Render actual quarantine records only when the platform adapter and approved policy make them available; otherwise show a truthful unavailable/empty state.
- [x] Restore/delete controls are disabled or explicitly unavailable until their respective verified service operations exist.
- [x] Any destructive operation requires explicit confirmation; source-file removal remains a separate confirmation and is never automatic.
- [x] No secure-erasure, backup, key-recovery or device-wide isolation guarantee is invented.

**Verification:** UI state tests, platform capability tests where supported, and regression checks proving no demo item/action is treated as real data.
**Dependencies:** A5.2; applicable outcome 5.x platform/policy gates.
**Estimated scope:** Large.

#### A5.10 — Cross-platform responsive, visual and interaction verification

**Status: Done — owner acceptance on 2026-12-04.** Web responsive/interaction verification passed, and the owner installed the E2E APK and manually completed the full SCR-02–SCR-09 Android journey (finding F1). The automated Maestro/SAF-picker flow remains flaky and is a non-blocking test-infrastructure limitation. Do not represent automated Android emulator instrumentation as passed.

**Description:** Verify the integrated SCR-02–SCR-09 screen set against the pinned owner-supplied source and approved product behaviour.

**Acceptance criteria**
- [x] Capture Web visual/interaction evidence at phone, tablet and desktop viewport classes, including wide desktop behaviour.
- [x] Owner manually installed the E2E APK and exercised the authenticated SCR-02–SCR-09 flow end-to-end on Android; see `engineering-system/facts/findings.md` F1. This is the accepted closure evidence. Automated GitHub-hosted emulator/Maestro execution remains unverified/flaky and is not claimed as passed.
- [x] Compare hierarchy, spacing, assets, typography, responsive breakpoints and interaction affordances against the preserved source.
- [x] Cover loading, empty, unavailable, denied, cancellation, error and real-result states; no preview-only state is silently retained.
- [x] Relevant CI formatting, typecheck, unit, PostgreSQL integration, API/Web/Android builds and Web responsive/interaction tests passed; see run [46297385067](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385067). [ ] Automated Android emulator/Maestro UI tests are not green/verified; this remains a documented non-blocking automation limitation, not a product acceptance claim.

**Verification:** Playwright visual/interaction suite and full core CI passed; owner manually verified the installed Android E2E APK. Automated Android Maestro/SAF-picker flow remains flaky and is explicitly not claimed as passed.
**Dependencies:** A5.3–A5.9.
**Estimated scope:** Large.

**Execution order:** A5.2 → A5.3 → A5.4 → A5.5 → A5.6 → A5.7 → A5.8 → A5.9 → A5.10. All implementation subtasks are closed. The remaining automated Android picker-flakiness follow-up is tracked as test-infrastructure and does not reopen Outcome 2.7.


## Phase B — Identity and authorization

### B1. Account creation and stable identity

**Status: Complete — API, PostgreSQL integration tests, Web and Android registration surfaces built and verified in CI run 46138520229.**

**Description:** Implement the shared account principal and email/password registration path across the API and both clients. Apply only the approved email canonicalization: trim surrounding whitespace, compare the domain case-insensitively, preserve local-part semantics and do not apply provider-specific alias rules.

**Acceptance criteria**
- [x] A successful registration creates one stable account principal separate from email and password credentials.
- [x] Duplicate canonical email identifiers cannot create a second account.
- [x] Only an Argon2id verifier is stored; plaintext passwords never enter database records or logs.
- [x] Registration does not require phone, social login, MFA or passkeys.
- [x] Account creation can leave the email explicitly unverified.
- [x] Public registration remains disabled unless the owner-approved password acceptance and abuse-control policy is configured; tests use isolated policy fixtures, not production defaults.

**Verification**
- [x] PostgreSQL integration tests cover account creation, duplicate canonical email, case-sensitive local part and domain normalization.
- [x] Security tests inspect persisted records and captured logs for plaintext password absence.
- [x] Web and Android registration journeys call the same API contract.

**Dependencies:** A1–A4.  
**Files likely touched:** apps/api/src/modules/identity/*, apps/api/migrations/*, packages/contracts/src/auth*, packages/domain/src/identity*, apps/web/app/(auth)/*, apps/android/src/auth/*.  
**Estimated scope:** Large; split into service, API and client subtasks before coding.

### B2. Email verification boundary and fake delivery

**Status: Complete — verified-only recovery/security-notification boundaries, challenge lifecycle, response-secret assertions and captured-log redaction are covered by unit and PostgreSQL tests. Clean full CI passed in [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089). The full recovery challenge flow remains the separate B5 outcome.**

**Description:** Implement single-use verification challenges and a delivery port with a deterministic fake adapter only.

**Acceptance criteria**
- [x] New accounts may remain explicitly unverified.
- [x] Recovery and security-notification boundaries consume only `EmailVerificationService.getVerifiedEmail`; fake-delivery tests verify unverified addresses are never recipients. Full recovery challenge consumption remains in B5.
- [x] Challenges are single-use and time-limited.
- [x] No real email provider is called in core CI.
- [x] Challenge expiry/resend values are required policy configuration, not invented production defaults.

**Verification**
- [x] Tests cover success, expiry, replay, altered challenge, concurrent verification and fake delivery failure.
- [x] API responses contain no challenge secret (request-response body assertions passed in PostgreSQL integration run 46145316979).
- [x] Logs contain no challenge secret (API error handler logs a fixed code without exception details; captured-log regression test passed in CI run 46147584370).

**Dependencies:** B1.  
**Files likely touched:** apps/api/src/modules/identity/verification*, delivery port/adapters, migrations, contracts, tests.  
**Estimated scope:** Medium.

### B3. Sign-in and session lifecycle

**Status: Complete — shared principal, server-backed sessions, expiry and fail-closed auth/database outage behavior are verified across the Web/Android API boundary. Clean full CI passed in [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089).**

**Description:** Authenticate credentials at the trusted API boundary and issue revocable server-backed sessions shared across Web and Android account identity.

**Acceptance criteria**
- [x] Valid credentials resolve to the same stable principal across Web/Android sign-in sessions (PostgreSQL integration test verifies identical `accountId` with independent session IDs).
- [x] Session credentials are unguessable and only their hashes are persisted (32-byte random opaque token; PostgreSQL stores SHA-256 hash, verified in `apps/api/test/sessions.integration.test.ts`).
- [x] Server enforces 7-day inactivity and 30-day absolute expiry (PostgreSQL clock-controlled integration test).
- [x] Multiple active sessions are allowed for one account (integration test creates two active sessions and independently revokes one).
- [x] Web credentials use an HttpOnly/Secure production cookie with explicit `SameSite=Lax` policy and no token in browser-readable JSON (verified in `apps/web/app/api/sessions/route.test.ts`, full green CI run 46145669565).
- [x] Android credentials use Expo SecureStore; read/write/clear fail closed when secure storage is unavailable (unit tests in `apps/android/test/session-storage.test.ts`).
- [x] Database/auth dependency failure denies protected access (injected authentication-service outage returns a generic 500 and no principal/session data).

**Verification**
- [x] PostgreSQL tests cover valid/invalid credentials, token persistence, inactivity expiry, absolute expiry, logout and revocation in `apps/api/test/sessions.integration.test.ts` (full green CI run 46145669565).
- [x] Web cookie attributes and token non-disclosure are tested in `apps/web/app/api/sessions/route.test.ts` (full green CI run 46145669565).
- [x] Android secure-storage failure paths are tested in `apps/android/test/session-storage.test.ts`.
- [x] Cross-client API integration test proves both client sign-ins resolve to the same stable account principal.

**Dependencies:** B1, A3, A4.  
**Files likely touched:** apps/api/src/modules/sessions/*, apps/api/migrations/*, apps/web auth client, apps/android auth client, tests.  
**Estimated scope:** Large; split API, Web and Android work.

### B4. Logout, rotation and revocation

**Status: Complete — current logout, logout-all, individual revocation, atomic credential rotation and client credential replacement/clearing are implemented and tested. Concurrent rotation replay is rejected. Clean full CI passed in [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089).**

**Description:** Implement current-session logout, logout-all, individual-session revocation service support and credential rotation at trust-boundary changes.

**Acceptance criteria**
- [x] Logout immediately revokes the current session at the API; Web clears the HttpOnly cookie and Android clears SecureStore. If upstream revocation is unavailable, clients report that server revocation was not confirmed.
- [x] Logout-all revokes all sessions for the principal through the API route; PostgreSQL integration test replays prior credentials.
- [x] Superseded credentials cannot authorize requests after atomic rotation.
- [x] Individual-session revocation exists in the service without adding a detailed session-management screen.
- [x] Revocation checks are server-authoritative.

**Verification**
- [x] Replay tests cover current logout, logout-all and rotation.
- [x] Concurrent rotation of the same old credential permits only one successful rotation; stale replay is rejected.

**Dependencies:** B3.  
**Files likely touched:** session services/repositories/routes, Web and Android auth state, integration tests.  
**Estimated scope:** Medium.

### B5. Recovery and fresh-authentication boundaries

**Recovery sub-slice (Architect outcome 3.3): Complete.** Verified-email challenge issuance, expiry, one-time consumption, password replacement, session revocation and fake security notification are implemented and passed full CI run [46152754260](https://github.com/REMAREMA6/zero-deck/actions/runs/46152754260). **Fresh-authentication guard (Architect outcome 3.5): Complete and verified** for transaction-bound current-password verification, account/credential row locks, invalid/valid credential handling, disabled-account denial and rollback on protected-action failure. Full clean CI passed in [run 46154392546](https://github.com/REMAREMA6/zero-deck/actions/runs/46154392546). The guard is the required boundary for future password/passkey changes, verified recovery-email changes and account deletion endpoints; passkeys remain deferred and account-deletion execution belongs to 3.8.

**Description:** Implement verified-email recovery, fake security notifications and fresh authentication for sensitive account-security actions.

**Acceptance criteria**
- [x] Recovery uses a single-use, time-limited verified-email challenge; challenge lifetime is explicitly injected and no production expiry default is invented.
- [x] Successful recovery revokes existing sessions and emits a security notification through the fake delivery adapter.
- [x] Unverified email is never used for recovery or security notifications.
- [x] A transaction-bound fresh-authentication guard verifies the current password before a sensitive mutation. Future sensitive action routes must invoke it; passkeys remain deferred and account-deletion execution is tracked separately under 3.8. PostgreSQL tests cover valid/invalid credentials, disabled-account denial and transaction rollback.
- [x] Fresh authentication is operation-scoped and is not added to ordinary session authentication or routine requests.
- [ ] Expiry, resend, rate and notification retry policy values are not invented.

**Verification**
- [x] PostgreSQL integration tests cover expiry, consumed/replayed challenges, revocation, verified-recipient notification and recovery-delivery failure.
- [x] Fake notification transport failure does not undo completed recovery; PostgreSQL step-up tests cover invalid/valid password, disabled account and rollback on protected-action failure. Full CI run 46154392546 passed.
- [ ] No challenge/token is exposed in logs or URLs.

**Dependencies:** B2–B4.  
**Files likely touched:** recovery module, challenge migrations, notification port, Web/Android security settings, tests.  
**Estimated scope:** Large; split challenge, recovery, step-up and UI slices.

### B6. Entitlement, permission and owner-activation gates

**Status: Complete — Architect outcome 3.6 implemented and verified in [full CI run 46180414239](https://github.com/REMAREMA6/zero-deck/actions/runs/46180414239).**

**Description:** Implement server-owned authorization state and reusable fail-closed guards.

**Acceptance criteria**
- [x] Pro entitlement and owner activation are independent gates; MVP-03 additionally requires the explicit `website.check` permission.
- [x] False, unknown, stale or unavailable permission/entitlement/activation state denies protected work. Gate records use explicit `fresh`/`stale`/`unknown` state; new and existing records default to unknown. No numeric freshness TTL is invented.
- [x] Client-supplied role/Pro/activation flags never authorize an operation; only the authenticated account principal and server-owned PostgreSQL records are evaluated.
- [x] Each authorization evaluation reads current server state and locks the account and applicable gate rows for the transaction. Permission revocation is observed on the next evaluation. Queued/dispatched-work revocation and follow-on-call cancellation remain Architect outcome 3.7, not part of 3.6.

**Verification**
- [x] PostgreSQL tests cover all 125 combinations of permission, Pro-entitlement and owner-activation values/freshness states.
- [x] Tests cover missing, false, stale, unknown, disabled-account and unavailable-database denial.
- [x] Tampered client flags are ignored; permission revocation is denied on the next authorization evaluation.
- [x] Full CI passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds in run 46180414239.

**Dependencies:** A3, A4, B1.  
**Files implemented:** `apps/api/src/modules/authorization/authorization.ts`, `apps/api/migrations/0006_account_permissions.sql`, `apps/api/src/modules/website/url-checking.ts`, `apps/api/src/modules/website/url-check-routes.ts`, `apps/api/test/authorization.integration.test.ts`, `apps/api/test/url-checking.integration.test.ts`.  
**Estimated scope:** Medium/Large.

### B6.7. Shared revocation invariant for queued and dispatched work

**Status: Complete — Architect outcome 3.7 implemented and verified in [full CI run 46182003289](https://github.com/REMAREMA6/zero-deck/actions/runs/46182003289).**

**Description:** Make protected work admission, queueing, dispatch and in-flight cancellation share the same server-authoritative permission/entitlement/activation gates. Revocation must prevent queued work from dispatching and signal dispatched work to cancel where its provider transport supports cancellation.

**Acceptance criteria**
- [x] Protected work is admitted only after the current account and applicable authorization gates are positively established under row locks in the same transaction that creates its queued record.
- [x] Dispatch re-evaluates the same gates and atomically transitions only still-queued work to dispatched.
- [x] PostgreSQL revocation triggers cancel queued work and request cancellation for dispatched work when an account is disabled or its required permission, Pro entitlement or owner activation becomes false, stale, unknown or is removed.
- [x] Revocation events are delivered through transactional PostgreSQL notifications; the application subscribes before queue admission so the admission/dispatch gap cannot lose a revocation event.
- [x] Dispatched work receives an AbortSignal; URL-check provider adapters are contractually required to honor it before each outbound call and pass it to cancellable transports.
- [x] A cancelled operation never returns a provider result to the caller; URL-check cancellation is exposed as an explicit conflict response.
- [x] Provider adapter cancellation contract checks the AbortSignal before each outbound follow-on request; a deterministic fake-provider test proves revocation prevents the follow-on call.
- [x] Deterministic PostgreSQL integration tests and full GitHub Actions verification pass on main.

**Verification**
- [x] Deterministic race test revokes permission after queue admission but before dispatch; operation is never invoked and queued work is cancelled.
- [x] Dispatched-provider test revokes permission, observes AbortSignal, rejects provider work, proves no result is returned and asserts the fake provider's follow-on call was never invoked.
- [x] PostgreSQL trigger tests cover account disablement, permission revocation, Pro-entitlement revocation and owner-activation revocation for queued and dispatched work.
- [x] Full CI: formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds passed in run 46182003289.

**Dependencies:** B6.  
**Files implemented:** `apps/api/migrations/0007_protected_work_revocation.sql`, `apps/api/src/modules/authorization/authorization.ts`, `apps/api/src/modules/authorization/protected-work.ts`, `apps/api/src/modules/website/url-checking.ts`, `apps/api/src/modules/website/url-check-routes.ts`, `apps/api/test/url-checking.integration.test.ts`.  
**Estimated scope:** Medium/Large.

### B7. Account deletion

**Status: Complete — owner-approved 30-day personal-data deletion schedule, 12-calendar-month post-deletion audit retention, Web/Android confirmation, PostgreSQL executor and daily 02:00 UTC GitHub Actions scheduler are implemented and verified by full CI run [46223248332](https://github.com/REMAREMA6/zero-deck/actions/runs/46223248332). Production execution still requires the repository `DATABASE_URL` Actions secret and legal review for applicable markets.**

**Description:** Implement user-confirmed account closure with immediate access disablement and session revocation; keep personal-data deletion schedule behind an approved policy.

**Acceptance criteria**
- [x] Fresh authentication with the current password and explicit typed confirmation are required.
- [x] Account access is disabled and every active session is revoked in the same PostgreSQL transaction.
- [x] The API reports deletion as scheduled, never completed, before the documented due time; the executor deletes the disabled account only after that time.
- [x] The retained deletion audit row requires a purpose, reason and explicit retention-until timestamp; its account reference is cleared when personal data is deleted, and the audit row is purged only after its declared retention period.
- [x] No deletion schedule or legal retention category is invented. The production API is intentionally unavailable until an approved policy is injected.
- [x] Owner-approved policy: delete personal data 30 days after the confirmed request; retain only the minimal deletion audit record for 12 calendar months after personal-data deletion, with purpose and reason recorded.
- [x] Daily 02:00 UTC GitHub Actions schedule invokes the due-deletion worker on `main`; manual dispatch is also available.
- [ ] Configure the repository `DATABASE_URL` Actions secret and confirm one successful scheduled/manual production-database run; complete applicable-market legal review before production activation.

**Verification**
- [x] PostgreSQL tests prove wrong-password and missing-policy denial do not disable the account.
- [x] PostgreSQL tests prove successful request immediately disables the account and revokes its sessions.
- [x] A pre-due execution leaves the account intact; a due execution deletes the account, credentials and sessions while retaining the audit record until its declared expiry.
- [x] Web and Android require fresh password plus typed confirmation; Web clears its cookie and Android clears secure storage only after the server accepts the request.
- [x] Full CI passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds in run [46223248332](https://github.com/REMAREMA6/zero-deck/actions/runs/46223248332), on `main` at commit `32ccc644b79a2b76f3b81b758712436e9905e3e8`.
- [ ] Production worker execution remains unverified until the repository `DATABASE_URL` Actions secret is configured and a scheduled/manual run succeeds; legal review remains a production-readiness check.

**Dependencies:** B3–B6; owner/legal disposition of ZD-Q-AUTH-012.  
**Files implemented:** `apps/api/migrations/0008_account_deletion.sql`, `apps/api/src/modules/identity/account-deletion.ts`, `apps/api/src/modules/identity/account-deletion-routes.ts`, `apps/api/src/modules/identity/account-deletion-worker.ts`, `apps/api/test/account-deletion.integration.test.ts`, `apps/web/app/account/page.tsx`, `apps/web/app/api/account/deletion/route.ts`, `apps/android/App.tsx`.  
**Worker command:** `pnpm --filter @zerodeck/api account-deletions:execute`. The `.github/workflows/account-deletion-scheduler.yml` workflow runs it daily at 02:00 UTC and supports manual dispatch. Configure the repository Actions secret `DATABASE_URL` before enabling production execution.  
**Estimated scope:** Medium/Large.


### B8. Authentication/authorization abuse and cross-platform security verification

**Status: Complete — implementation and focused tests passed full Core CI run [46225238669](https://github.com/REMAREMA6/zero-deck/actions/runs/46225238669) on `main` at commit `2148c4ba1b335b01eaa1f2f1af3c548309fce332`.** This slice closes the 3.9 verification gaps without inventing security thresholds or weakening the server-authoritative identity model.

**Abuse and security cases**
- [x] Account enumeration: registration duplicates return the same generic acceptance response; unknown-account and wrong-password sign-in return the same status and response body.
- [x] Credential exposure: passwords are stored only as Argon2id verifiers; session and recovery credentials are persisted only as hashes. Web session tokens stay in HttpOnly cookies and are omitted from browser-readable JSON. Android session tokens stay in secure storage and are omitted from rotation metadata. Registration and authentication database errors do not echo credentials or internal database details.
- [x] Replay: recovery challenges are single-use; superseded session tokens are rejected; concurrent rotation of one session permits only one successful rotation.
- [x] Stale clients: Web clears a cookie when the API definitively returns 401; Android clears secure storage on definitive 401 during restore or rotation. A 503/network outage does not erase a possibly valid Android credential or Web cookie.
- [x] Database outage: session profile/sign-in/rotation failures return sanitized errors; authorization denies when its database dependency is unavailable; no client-supplied entitlement or role flags can override server state.
- [x] Cross-platform principal: Web and Android sign-ins resolve to the same server account principal while receiving distinct session identities.
- [x] No secrets in error responses: API failure tests assert passwords, tokens and injected internal error details are absent.

**Verification files**
- API: `apps/api/test/account-registration.integration.test.ts`, `apps/api/test/sessions.integration.test.ts`, `apps/api/test/account-recovery.integration.test.ts`, `apps/api/test/authorization.integration.test.ts`.
- Web: `apps/web/app/api/sessions/route.test.ts`, `apps/web/app/api/session/route.test.ts`, existing rotation/logout tests.
- Android: `apps/android/test/session-client.test.ts`, `apps/android/test/session-storage.test.ts`; `App.tsx` delegates restore to the tested session client boundary.

**Unresolved thresholds and release boundary**
- No login/recovery rate limit, lockout count, abuse-scoring threshold, resend cadence, or alert threshold has been selected without Product Owner/security approval. Existing challenge lifetimes remain explicit injected configuration; no production default is invented.
- The tests verify fail-closed behavior and credential boundaries, not a production abuse-detection service. These numeric policy choices remain an explicit owner/security disposition before production reliance; they must not be silently inferred from test fixtures.

**Verification:** full GitHub Actions Core CI [46225238669](https://github.com/REMAREMA6/zero-deck/actions/runs/46225238669) passed formatting, typecheck, unit tests, PostgreSQL integration tests and API/Web/Android builds. The run includes the new API/Web/Android tests and passed against the CI PostgreSQL 17 service.

### C1. File access and capability adapters

**Status: Complete — Web and Android selectors/access adapters, cancellation, unavailable/revoked handles, unreadable access, unsupported/unassessed input handling and network-boundary tests are verified. File-type support remains `not_evaluated`; the product does not invent formats or limits and does not start a scan on selection. Clean full CI passed in [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089).**

**Description:** Add explicit user-selected file access for Web and Android and truthfully handle revoked/unreadable/unsupported inputs.

**Acceptance criteria**
- [x] Analysis does not start on file selection; a scan can only be initiated by a later explicit user action when a supported engine is configured.
- [x] Original file is not modified; adapters expose read-only access and contain no write/move/delete operation.
- [x] Permission loss/unreadable reads map to failed `could_not_decide`; unsupported and `not_evaluated` sources fail closed without reading bytes.
- [x] File bytes never cross the backend/network boundary in the current local path; Web/Android adapter and domain tests stub `fetch` and assert no request.

**Verification:** Web/Android adapter tests, permission-loss tests and network-boundary tests.  
**Dependencies:** A1, A4.  
**Likely files:** apps/web file adapter, apps/android platform adapter, shared domain tests.  
**Estimated scope:** Medium.

### C2. Analysis engine port and result mapping

**Status: Complete — local engine port, canonical four-outcome mapping and deterministic fake-engine tests passed full CI run [46146977405](https://github.com/REMAREMA6/zero-deck/actions/runs/46146977405), including formatting, typecheck, unit tests, PostgreSQL integration and API/Web/Android builds. No production engine is selected or activated.**

**Description:** Define the platform-independent engine boundary and deterministic fake used only for tests.

**Acceptance criteria**
- [x] Four result outcomes remain distinct.
- [x] No-match is not described as safe.
- [x] Engine failure never becomes a clean result.
- [x] Fake engine is never activated as a production scanner.

**Verification:** Engine contract tests and mapping tests in `packages/domain/src/index.test.ts`; full CI run 46146977405.  
**Dependencies:** A4.  
**Likely files:** packages/domain analysis port, apps/* adapters, tests.  
**Estimated scope:** Small/Medium.

### C3. Local analysis orchestration

**Status: Complete — local orchestration emits lifecycle events, accepts only engine-supported valid progress, handles cancellation/interruption/retry truthfully, and fails closed for unassessed, unsupported or unreadable file sources. Domain and both platform adapter tests verify no network fetch is initiated. No production engine is selected, so the UI does not fabricate progress or a verdict. Clean full CI passed in [run 46150614089](https://github.com/REMAREMA6/zero-deck/actions/runs/46150614089).**

**Description:** Orchestrate analysis lifecycle, cancellation where supported, interruption, retry and local-only processing.

**Acceptance criteria**
- [x] File bytes are never uploaded or backend-persisted by the local orchestration path; source and platform adapter tests assert no network fetch.
- [x] Cancellation/interruption are represented only when observed (pre-start cancellation, engine-supported cancellation and unsignalled `AbortError` interruption are tested).
- [x] Inconclusive/failure remains distinct from no-known-threat (engine exceptions and malformed output map to failed/could-not-decide).
- [x] No default scan history or content persistence is introduced by the domain orchestrator.

**Verification:** lifecycle, cancellation, interruption and network-boundary tests.  
**Dependencies:** C1, C2.  
**Likely files:** packages/domain, Web/Android local orchestration, tests.  
**Estimated scope:** Medium.

### C4. Analysis client surfaces

**Status: Partial — the current Web shell contains a newly authored file-selection surface that truthfully shows engine-unavailable/unsupported states, but it does not yet integrate the owner's original screen source. Android parity and responsive/accessibility tests remain. Outcome 2.7 covers source-screen integration; preserve valid domain wiring but do not treat the current layout as a replacement design.**

**Description:** Connect the preserved SCR-03 File Selection, SCR-04 Scan Progress and SCR-05 File Result screens to the existing analysis domain and platform adapters. Preserve the supplied visual structure; do not create a replacement interface.

**Acceptance criteria**
- [ ] Both clients present the same four outcome meanings.
- [x] No fake result is shown as a real scan (Web explicitly states that no scan was performed).
- [x] Unsupported formats/capabilities are disclosed (Web states supported formats and size limits are not yet approved).
- [ ] Responsive/accessibility behavior is verified.

**Verification:** Playwright and Android UI tests.  
**Dependencies:** C1–C3.  
**Likely files:** Web analysis routes/components, Android analysis screens, tests.  
**Estimated scope:** Large; split Web and Android slices.

### C5. Engine and threat-intelligence evidence and rule extraction (Architect outcome 4.3)

**Status: Complete — reference-derived capability/rule extraction and current official documentation verification are recorded in [MVP-01 engine and threat-intelligence evaluation](../reports/mvp-01-engine-threat-intelligence-evaluation.md). No production engine/source is selected or enabled; empirical ZeroDeck benchmarking and production selection remain separate owner-gated follow-up.**

**Description:** Extract and document the detection, file-processing, signature-database, threat-data, update-trust, privacy, failure and platform capabilities needed to reproduce MVP-01. Use existing software and platform references as evidence, not presumed ZeroDeck dependencies. Evaluate detection quality, licensing/redistribution, update trust, privacy, Web/Android support, resource use and cost only to understand the evidence and open decisions. Preserve the owner-approved local-by-default boundary; no production selection without explicit owner approval.

**Completed**
- [x] Compare ClamAV/libclamav, YARA-X, Hypatia Android prior art and Play Protect scope.
- [x] Compare ClamAV CVD, MalwareBazaar, ThreatFox, VirusTotal and HypatiaDatabases source/terms/update/privacy constraints.
- [x] Record public evidence, provenance limits, license risks, platform gaps, known feed failure and cost unknowns.
- [x] Extract reference-derived capability/rule families from Hypatia/HypatiaDatabases source rules, Phase 7 reference runtime evidence and the existing ZeroDeck local-engine port; explicitly separate these from Product Manager inference and ZeroDeck implementation facts.
- [x] Record that all investigated products are evidence references only; no third-party dependency or provider is recommended or selected.
- [x] Define empirical detection, platform/resource, update-trust and cost evaluation protocols.
- [x] Keep fake engine test-only; do not add a real engine, feed, provider, cloud path or sample upload.
- [x] Recheck current official ClamAV, YARA-X, MalwareBazaar, ThreatFox and VirusTotal documentation; record current licensing/platform/update/API constraints and YARA-X truncation/timeout/block-scanning limits without calling a live provider API.

**Separate owner-gated follow-up (not blockers to outcome 4.3)**
- [ ] Obtain owner/security approval for an isolated lab and lawful labelled benign/malicious corpus before any held-out detection-quality evaluation and independent result review.
- [ ] Obtain an approved browser/Android target matrix and resource budgets before benchmarking scan latency, CPU, memory, battery, bundle/database size and update costs.
- [ ] Complete qualified license/redistribution review and obtain commercial terms/quotes if a third-party component is later proposed.
- [ ] Obtain explicit owner approval of any future engine, rule/signature source, update-trust policy, detection criteria and external hash/IOC disclosure before production selection.

**Verification:** The report records reference-derived capability/rule families with exact Phase 4/7 evidence IDs, source provenance, ZeroDeck-specific open decisions and evaluation limitations. Current official source checks are recorded as EV-43-16..20. Product/vendor comparisons are contextual evidence only, not dependency recommendations. Existing Phase 7 upstream CI observations are labelled as reference-project evidence, not ZeroDeck detection results. No malware was executed, no sample was uploaded, and no live provider/feed API or external hash/IOC query was made.  
**Dependencies:** 4.2 engine port; owner/security approval for lab, corpus, platform matrix and release policy.  
**Estimated scope:** Large; split empirical detection, platform/resource and supply-chain/license reviews after approvals.

## Phase D — MVP-02 quarantine and disposition

### D1. Platform feasibility experiments

**Description:** Prove storage, permission, persistence, uninstall/data-clear and key-protection capabilities on Web and Android using non-sensitive fixtures.

**Acceptance criteria:** capability differences are documented; no device-wide isolation or secure-erasure guarantee is claimed.  
**Verification:** browser capability tests and Android instrumentation.  
**Dependencies:** C1.  
**Likely files:** platform adapter probes, capability matrix, tests.  
**Estimated scope:** Medium.

### D2. Quarantine domain lifecycle

**Description:** Define eligibility, explicit confirmation, verified-copy ordering, restore and purge state transitions behind interfaces.

**Acceptance criteria:** automatic quarantine is impossible; original is never automatically removed; failed copy/integrity preserves source; suspicious/inconclusive items are not eligible for restore.  
**Verification:** state-machine and failure-injection tests.  
**Dependencies:** C2, D1.  
**Likely files:** packages/domain quarantine model and tests.  
**Estimated scope:** Medium.

### D3. Approved quarantine storage operations

**Description:** Integrate the preserved SCR-08 Quarantine List and SCR-09 Quarantine Details screens with the quarantine domain and platform adapters. Implement only storage guarantees whose cryptographic/key lifecycle, integrity, retention and capacity decisions have been approved.

**Acceptance criteria:** unsupported actions are disabled; contents/keys are not backed up by default; no secure erase is promised.  
**Verification:** platform storage, interruption, disk-full, key-unavailable and restore tests.  
**Dependencies:** D1, D2 and owner/security policy approval.  
**Likely files:** Android native adapter, Web capability adapter, storage tests.  
**Estimated scope:** Large; blocked until release gates clear.

## Phase E — MVP-03 website/link checking

### E1. URL input and consent

**Description:** Implement HTTP/HTTPS-only URL validation, disclosure and explicit consent before sending data to a provider.

**Acceptance criteria:** unsupported schemes reject; credentials/sensitive URL components are redacted; no provider call before consent.  
**Verification:** adversarial parser, consent and redaction tests.  
**Dependencies:** A4.  
**Likely files:** URL contracts, API input validator, Web/Android UI, tests.  
**Estimated scope:** Medium.

### E2. Independent Pro and owner-activation gates

**Description:** Add server-owned gate evaluation and dispatch-time revalidation.

**Acceptance criteria:** both gates must be positively true; unknown/false/stale/unavailable/revoked denies; client state cannot override.  
**Verification:** exhaustive truth-table and race/revocation tests.  
**Dependencies:** B6.  
**Likely files:** authorization module, URL service, DB migrations, tests.  
**Estimated scope:** Medium.

### E3. Deterministic fake provider boundary

**Status: Implementation added 2026-12-08; verification pending.** A reusable test fake records every lookup and can return a controlled response or failure. Integration coverage now includes denied zero-call cases, no destination fetch, non-persistence in the protected-work record, invalid response and provider failure. Do not mark complete until the owner runs the tests in Codespaces and reviews the result; no Actions run is initiated by this change.

**Description:** Implement a fake provider port with response validation and call recording; prohibit destination fetching/crawling.

**Acceptance criteria:** denied cases record zero provider calls; only adapter dispatches; raw URLs/full responses/results are not persisted by default; failure is inconclusive.  
**Verification:** zero-call tests, SSRF/network-boundary tests and provider-failure tests.  
**Dependencies:** E1, E2.  
**Likely files:** provider port, fake adapter, URL service, tests.  
**Estimated scope:** Medium.

### E4. URL-check client surfaces

**Description:** Integrate the preserved SCR-06 Website/Link Input and SCR-07 Link Result screens with URL validation, consent, Pro/activation state and the fake provider. Preserve the supplied visual structure and styling.

**Acceptance criteria:** no-match is not safe; no whole-site inspection claim; unavailable/denied/inconclusive states are clear.  
**Verification:** Playwright and Android UI tests.  
**Dependencies:** E1–E3, B3/B6.  
**Likely files:** Web URL pages, Android URL screens, tests.  
**Estimated scope:** Large; split per client.

## Phase F — Cross-platform verification and core exit

### F1. Web end-to-end and responsive verification

**Description:** Exercise identity, analysis, quarantine capability and URL gates through visible browser journeys using the preserved screen baseline and outcome 2.7 integration.

**Acceptance criteria:** accessible controls, visible state transitions, failure states and responsive layouts are verified.  
**Verification:** Playwright with semantic locators, no fixed sleeps, screenshots/traces.  
**Dependencies:** B, C, D and E.  
**Likely files:** apps/web/e2e, Playwright config and fixtures.  
**Estimated scope:** Large.

### F2. Android end-to-end verification

**Description:** Exercise authentication, file access, local analysis and quarantine capability boundaries on representative Android emulators/devices.

**Acceptance criteria:** permission revocation, process interruption and secure session storage are verified or explicitly marked unsupported.  
**Verification:** Android instrumentation/E2E artifacts.  
**Dependencies:** B, C, D and E.  
**Likely files:** Android tests, platform adapters and CI workflow.  
**Estimated scope:** Large.

### F3. Security, privacy and recovery validation

**Description:** Validate authorization, redaction, failure handling, concurrency, dependency security, DB recovery and operational boundaries.

**Acceptance criteria:** no high-risk unresolved issue is silently accepted; all release gates have evidence or explicit blockers.  
**Verification:** automated tests, CI security checks and evidence report.  
**Dependencies:** all feature slices.  
**Likely files:** tests, workflows, security checklist and runbooks.  
**Estimated scope:** Large.

### F4. Core-stage completion report

**Description:** Reconcile all 53 Architect outcomes to completed, blocked or not applicable with links to implementation and test evidence.

**Acceptance criteria:** core can be exercised without hosted integrations; production capabilities are not claimed without approval/evidence; known limitations and open decisions are explicit.  
**Verification:** clean CI, PostgreSQL, Web E2E, Android evidence and report review.  
**Dependencies:** F1–F3.  
**Likely files:** developer-workspace/reports/core-stage-completion.md and handoff notes.  
**Estimated scope:** Medium.

## Checkpoint rule

Do not mark a task complete from code existence alone. Require its stated tests and evidence. If a release gate remains unresolved, keep the affected capability disabled and mark the task blocked rather than inventing a policy. Hosted integrations and deployment remain a separate later stage.
