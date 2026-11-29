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

**CI-011–CI-014 inventory check:** no manifests, branches, tracked test cases, or repository tree paths for CI-011, CI-012, CI-013, or CI-014 were found in the current repository. GitHub code search for CI-011 returned zero matches; the recursive main tree contains no matching test/manifests. These IDs are therefore **undefined / not executable**, not passed or closed. Define their diagnostic questions, manifests, target tests, and expected observations before adding them to a later batch.

**Batch outcome:** CI-004–CI-010 closed; no Android product defect identified in these seven cases; runner correction verified; no product source changed. CI-011–CI-014 remain unscoped. Native Android platform verification remains a separate requirement and is not satisfied by these adapter-level tests.