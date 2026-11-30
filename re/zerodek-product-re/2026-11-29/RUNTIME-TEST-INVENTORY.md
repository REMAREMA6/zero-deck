# Runtime Test Inventory — 2026-11-29

## Status

**Inventory in progress.** Apply Product Owner decision [ZD-WF-DEC-2026-11-29-06](../../../developer-workspace/decisions/2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md): runtime evidence is the primary test output; investigate one problem at a time; verify each correction before moving on. Round 001 launched ten independent CI runs; CI-001 has been inspected and its harness defects are recorded in the [Round 001 execution record](./ROUND-001-TEN-INDEPENDENT-CI-RUNS.md).

This inventory follows [RUNTIME-INVESTIGATIVE-AND-VERIFICATION-TEST-STRATEGY.md](./RUNTIME-INVESTIGATIVE-AND-VERIFICATION-TEST-STRATEGY.md): tests must be classified by purpose, and each independently identified test/probe must have its own CI run and evidence.

Repository revision inspected: `774a9fb9f6d5ff87b204fece6ac3b1f5ac310f0a`.

## Initial repository scan

The recursive repository tree contains 33 candidate test-related files:

- 30 source test/spec files;
- 2 Maestro YAML scenario flows;
- 1 Android E2E fixture file.

The fixture is setup data, not a test. The two Maestro files are scenario flows, not yet decomposed into independent test cases.

## Existing source-level test declarations

The 30 test/spec files contain:

| Test surface | Files | Declared test calls |
|---|---:|---:|
| Android Vitest | 3 | 21 |
| API Vitest | 14 | 59 |
| Web Vitest | 9 | 25 |
| Shared contracts Vitest | 1 | 6 |
| Shared domain Vitest | 1 | 20 |
| UI screens Vitest | 1 | 1 |
| Web Playwright E2E | 1 | 8 source declarations |
| **Total** | **30** | **140 source declarations** |

The Playwright file defines seven viewport configurations in a loop. Its one source declaration therefore expands to seven runtime test instances. The other seven Playwright declarations each produce one instance. This gives **14 Playwright test instances**.

The 29 Vitest files contain **132 declared `it(...)` blocks**. Combined with the 14 Playwright instances, the initial static count is **146 framework-level test instances**, before decomposing multi-scenario tests or Maestro flows.

## Important granularity finding: authorization matrix

`apps/api/test/authorization.integration.test.ts` currently contains one `it(...)` block that loops over three independent gate dimensions:

- permission state;
- Pro entitlement state;
- owner activation state.

Each dimension has five states, so the block evaluates **5 × 5 × 5 = 125 combinations**.

Those 125 combinations are currently executed inside one test declaration and one test lifecycle. Under the owner's one-test-per-CI rule, they must not be silently treated as one indivisible test if each combination is to be independently interrogated and reported. The inventory therefore flags this as **125 candidate independent cases requiring an explicit split/design decision**.

If all 125 combinations are split into independent cases, the Vitest candidate count rises from 132 declared blocks to 256 independently identified cases (replace the one matrix block with its 125 combinations). With the 14 Playwright instances, that gives a provisional floor of **270 cases**, before reviewing whether other tests contain multiple independent investigative questions.

This is not yet the final CI count. It is a transparent baseline, not an assumption that every existing assertion or line must become a separate CI.

## Existing execution model observed

- Root `pnpm test` runs each workspace package's configured test script.
- API `test` is `vitest run`; API integration tests are separately selectable through `test:integration`.
- Web `test` is `vitest run --exclude "e2e/**"`; Playwright E2E is `playwright test`.
- Android, contracts, domain, and UI screens expose Vitest scripts.
- Core CI currently runs formatting, type checking, the workspace test scripts, API integration tests, and builds as grouped workflow steps.
- The Android emulator workflow builds APKs and then runs Maestro scenario flows.

These existing commands run suites or flows. They did **not** provide the owner's required one-independent-CI-per-test execution/reporting model. The dedicated `.github/workflows/standalone-test.yml` provides a one-test selector and per-run evidence artifacts. Its original selected-test isolation check and artifact naming were defective; a corrected runner has been committed and is undergoing focused verification. Do not use it for a new batch until that verification is reviewed.

## Purpose classification still required

The current test names and assertions mostly describe expected behaviour. They do not explicitly label whether a test is:

- investigative / runtime intelligence;
- diagnostic;
- boundary investigation;
- verification;
- regression.

Do not infer the owner's intended investigative purpose from a test name alone. Each test must be reviewed and assigned a stated question, purpose, runtime observation, expected observations, and interpretation. Where a current test only verifies a final result but cannot reveal the cause of a suspected failure, add focused investigative probes rather than changing production code speculatively.

## Next inventory work

1. Review each existing test body and identify its independent questions, setup dependencies, and runtime observations.
2. Split matrix/loop-driven scenarios where each case needs an independent result. Begin with the 125 authorization combinations.
3. Decompose the two Maestro flows into individually meaningful navigation, screen-state, and interaction checks; keep shared emulator/APK setup as prerequisites, not fake tests.
4. Review the Playwright viewport loop and identify whether each viewport is an independent test (currently it is already reported as seven instances by Playwright).
5. Add a purpose and observation record for every test: investigative, diagnostic, boundary, verification, or regression.
6. Continue reviewing the remaining test bodies and assign each an explicit investigative or verification purpose, with concrete runtime observations for every important stage.
7. Finalize the total inventory and exact CI count. Use focused batches of up to 30 independent CI runs, never more than 30, and do not include unrelated probes merely to fill a batch. Review the evidence and resolve the current problem before starting another investigation round.

## Execution boundary

Do not launch the full test suite as a substitute for this process. Do not launch ten tests in one workflow and count them as ten independent CIs. Do not start the expensive Android emulator workflow until focused prerequisites and individually executed tests have cleared their gates. The Android emulator workflow remains the final broader verification after the individual checks. Do not infer the results of CI-002 through CI-010 from CI-001. Inspect each run only when it is relevant to the current investigation and under the Owner's latest direction. The earlier blanket wait instruction has been superseded to the extent of the Owner's explicit authorization to inspect CI-001 and proceed with the harness correction.


## Outcome 2.7 Web runtime evidence instrumentation

The existing Web Playwright file `apps/web/e2e/security-workspace.spec.ts` contains 14 independently executable browser E2E instances: seven responsive viewport cases and seven navigation/file-selection/URL/quarantine cases.

A runtime evidence hook has now been added to these browser tests. For each test it records:
- browser click/input/change/submit events and the post-dispatch visible text/DOM effect;
- DOM mutation counts;
- final DOM snapshot and body text;
- interactive element bounds, computed visibility/layout styles and possible center-point occlusion;
- network requests/responses/failures, browser console messages and page errors;
- a final screenshot, video and Playwright trace, including successful test executions.

The evidence explicitly states that generic browser event capture does not prove a particular application handler function was invoked. A targeted spy or application trace marker is still required when that distinction is material.

The standalone CI runner now supports one Playwright test per independent workflow run and retains the browser evidence directory. The first pilot exposed a setup failure before the browser test ran: the workflow had not built the shared `@zerodeck/contracts` and `@zerodeck/domain` workspace packages before the Next.js production build. That setup sequence has been corrected; the focused pilot retry is in progress. **Do not count this pilot as a browser test result until the selected Playwright test actually executes and its evidence artifact is reviewed.**


Round 002 Web runtime pilot: [ROUND-002-WEB-UI-RUNTIME-PILOT.md](./ROUND-002-WEB-UI-RUNTIME-PILOT.md). The 320px browser test exposed right-edge clipping that the old document-width assertion missed. Runtime ancestor measurements identified the narrow grid's retained `alignItems: flex-start`; `gridNarrow` now uses `alignItems: stretch`, and [run 46297400804](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804) passed with a new visible-element bounds assertion. The remaining 13 Web Playwright cases also passed as separate independent CIs with runtime evidence. Round 002 is complete; see [the full record](./ROUND-002-WEB-UI-RUNTIME-PILOT.md).


## Resolved investigation — CI-002

**Closed — no Android product defect found; runner/evidence defects corrected and verified.**

- Original run [46292066104](https://github.com/REMAREMA6/zero-deck/actions/runs/46292066104): selected test passed (1 passed, 6 skipped), but workflow failed because isolation validation counted skipped siblings and artifact upload rejected a slash-containing name.
- Inspected `apps/android/src/file-selection.ts`, `apps/android/App.tsx` and `apps/android/test/file-selection.test.ts`. The adapter returns metadata with `supportStatus: not_evaluated`; it does not call `arrayBuffer()` during selection. The explicit `readBytes()` call performs the read. The app selection handler stores the metadata and does not invoke `readBytes()`.
- No production code change was justified.
- Applied the verified runner correction to the CI-002 branch. Rerun [46299820017](https://github.com/REMAREMA6/zero-deck/actions/runs/46299820017) passed with exactly one selected assertion and a successfully uploaded evidence artifact: `zerodeck-46299820017-1-evidence`.
- Scope note: this verifies the adapter contract using a controlled file handle; it is not native Android document-provider instrumentation.
- Stop here. Do not begin CI-003 or emulator investigation until the Owner is told the next single item and authorizes continuation.


## Resolved investigation — CI-003

**Closed — no adapter/product defect found; test evidence strengthened and runner correction verified.**

- Inspected `apps/android/src/file-selection.ts` and `apps/android/App.tsx`. The adapter reads selected bytes locally from the document handle only after explicit `readBytes()` invocation; app selection wiring does not trigger the read.
- Strengthened `reads selected bytes locally without initiating a network request`: no `arrayBuffer()` call during selection, no global `fetch` calls before or after explicit read, returned bytes equal `[1, 2, 3]`, and exactly one `arrayBuffer()` call.
- Applied the verified standalone runner correction from CI-002.
- Run [46301150288](https://github.com/REMAREMA6/zero-deck/actions/runs/46301150288) passed: exactly one selected assertion passed, zero failures; evidence artifact `zerodeck-46301150288-1-evidence` uploaded.
- No production code change was warranted. Scope is mocked adapter-level behavior, not native Android provider instrumentation or proof about every possible network mechanism in the entire app.
- CI-004 onward was subsequently authorized as a batch; see the CI-004–CI-010 closure record below.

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


## Owner decision update — 2026-11-30: outcome-level investigation, fix and fresh verification

This section supersedes earlier instructions in this inventory that require numbered mini-batches, a one-problem-at-a-time stop after each batch, or a fixed maximum batch size. The reason mini-batches were introduced was uncertainty about whether the network could support broader test execution. The Owner has since tested the network and confirmed it works; the work is therefore no longer organised as CI-001/CI-002-style batches.

**Objective:** establish that Architect outcome **2.7 — integrate the existing owner-supplied interface screens into Web and Android** works as implemented. This is not a new scope expansion and does not change the SCR-02–SCR-09 boundary.

**Required sequence:**
1. Calculate the full relevant test/probe scope before execution.
2. Investigate the implementation with tests that extract runtime information whether they pass or fail. Capture actual UI state, navigation, interactions, requests/responses, storage/database effects, platform behaviour, logs, screenshots/traces and meaningful zero counts.
3. For every observed error, first reproduce and diagnose it with a focused unit/integration/runtime test. Record the evidence explaining the failure before changing code.
4. Fix the confirmed cause in the correct layer (production code versus test harness/setup).
5. Run fresh verification tests after the fix. Capture runtime evidence proving the expected behaviour is restored; do not rely on pass/fail status.
6. Repeat the error → investigation evidence → fix → fresh verification evidence cycle until all required outcome 2.7 behaviour is established.
7. Only then run the final comprehensive CI workflow. That final workflow has **not** been authorized/launched as part of this investigation stage.

**50-test ceiling check (before any new run):**
- Existing static baseline: **146 framework-level test instances** (132 Vitest declarations plus 14 Playwright instances).
- Authorization matrix: one declared test currently evaluates **125 combinations**. If treated as independent cases, the provisional count becomes **270** (256 Vitest cases plus 14 Playwright instances).
- These figures predate decomposition of Maestro flows and any additional focused probes, so the final scope may be higher.
- **Decision:** the currently identified scope already exceeds the Owner's 50-test ceiling. No Task 2.7 investigation tests have been launched under this new plan. Stop here and ask the Owner to authorize a scope reduction or a count above 50 before running. Do not silently revive the old batch approach.

The 146/270 figures are inventory counts, not test results and not evidence that outcome 2.7 works. Native Android emulator verification remains a known gap in the implementation report.


## Task 2.7 evidence investigation launch — 2026-11-30

Owner authorized full-scope investigation above 50 and rejected pass/fail-only tests. The existing Web Playwright E2E suite was inspected: its per-test teardown emits structured runtime JSON containing final DOM/body text, viewport and scroll dimensions, interactive element bounds/visibility/occlusion, overflow candidates and event trace; the runner captures network requests/responses/failures, console messages and page errors, and writes screenshots. The native Maestro flow exercises the Android SCR-02–SCR-09 journey and emits JUnit/screenshots; the workflow was extended to preserve Android logcat and activity/window state.

A dedicated Web runtime investigation job was added to the existing Android emulator E2E workflow so one PR event can run both Web runtime scenarios and native Android flow. The setup is in PR [#4](https://github.com/REMAREMA6/zero-deck/pull/4), head revision `b28ed2ee239f06f3581ec2abb8fb1b184238623d`.

**Launch status: NOT STARTED / NOT ESTABLISHED.** After PR creation, GitHub reported zero check suites and zero status checks for the head commit; querying Actions runs for the branch returned zero. Therefore no investigation test has yet executed and there is no runtime result to interpret. This is not a product pass or failure. The available GitHub integration exposes workflow-run reads and reruns but no workflow-dispatch/write action, and the PR event did not start the configured workflows. Do not claim that Task 2.7 has been investigated. Next required action is to trigger the configured PR workflows through an Actions-capable connection, then inspect the uploaded evidence artifacts before any production fix.
