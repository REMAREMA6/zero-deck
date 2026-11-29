# Runtime Test Inventory — 2026-11-29

## Status

**Inventory in progress. Round 001 has launched 10 independent CI workflow runs.** See [Round 001 execution record](./ROUND-001-TEN-INDEPENDENT-CI-RUNS.md). The user asked that the runs be left alone until they report the round complete.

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

These existing commands run suites or flows. They did **not** provide the owner's required one-independent-CI-per-test execution/reporting model. The dedicated `.github/workflows/standalone-test.yml` now provides a one-test selector, requires Vitest to report exactly one executed test, and uploads per-run evidence.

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
6. Continue reviewing the remaining test bodies and assign each an explicit investigative or verification purpose.
7. Finalize the total inventory and exact CI count, then continue in batches of up to ten independent CI runs. Review and act on each batch before launching the next.

## Execution boundary

Do not launch the full test suite as a substitute for this process. Do not launch ten tests in one workflow and count them as ten independent CIs. Do not start the expensive Android emulator workflow until focused prerequisites and individually executed tests have cleared their gates. The Android emulator workflow remains the final broader verification after the individual checks. Do not inspect or poll Round 001 until the user says it is complete.
