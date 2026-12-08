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
