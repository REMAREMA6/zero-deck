# Task 2.7 — Investigation Evidence

**Date:** 2026-11-30  
**Branch:** `ci/task-2-7/non-android-investigation`  
**Final verification commit:** `6cdb3dab76f341a7e6fc6e6b514ac9af9f61659d`

## Final non-Android verification

GitHub Actions run [#46415591947](https://github.com/REMAREMA6/zero-deck/actions/runs/46415591947) completed successfully.

| Check | Result |
|---|---|
| Locked dependency installation | Passed |
| Prettier formatting check | Passed |
| TypeScript type checks | Passed |
| Workspace unit tests | Passed |
| PostgreSQL API integration tests | Passed |
| Overall job | **Passed** |

The final run completed in approximately 65 seconds. It did not build an APK, boot an Android emulator, or run Maestro.

## Web browser runtime evidence

The Web runtime investigation completed successfully in [run #46414323350](https://github.com/REMAREMA6/zero-deck/actions/runs/46414323350), job **Task 2.7 Web browser runtime investigation**.

- Shared contracts and domain packages built successfully.
- The Web application built successfully.
- Playwright executed all 14 scenarios; **14 passed, 0 failed**.
- Responsive viewport coverage: 320, 390, 768, 1440, 1680, 1920, and 2560 pixels.
- Interaction coverage included authentication navigation, unauthenticated redirects, file metadata-only selection, consent-gated URL checks, denied/cancelled result states, inconclusive results, and quarantine unavailable states.

Evidence artifact: [task-2-7-web-runtime-evidence — artifact 15375803495](https://github.com/REMAREMA6/zero-deck/actions/runs/46414323350/artifacts/15375803495).

An earlier independent Web run also passed 14/14 scenarios: [run #46412831525](https://github.com/REMAREMA6/zero-deck/actions/runs/46412831525), artifact 15374707582.

## Defects found and corrected

### 1. Android session-client test typing

TypeScript reported that `.mock` did not exist on the `SessionTokenStorage` interface methods in `apps/android/test/session-client.test.ts`.

The tests now use `vi.mocked(storage.write)` and `vi.mocked(storage.clear)` when reading mock call metadata. The final type-check passed.

### 2. Account-deletion integration test isolation

The CI-029 and CI-030 tests queried all audit rows with `deletion_due_at <= now`, while reusing fixed timestamps. Earlier completed audit records from other tests and the earlier workspace test pass were therefore included in the row count. This produced misleading failures such as “expected 1, received 2/3/4”; it did not demonstrate repeated deletion of the target account.

The tests now use a fresh clock per test and select the exact `deletion_due_at` created by that test. The rerun observations confirmed:

- Sequential rerun: first execution deleted 1 account; second deleted 0; exactly 1 matching audit row remained.
- Concurrent workers: combined deletions equalled 1; the account was absent; exactly 1 matching completed audit row remained.

The workspace unit tests and PostgreSQL integration tests both passed after this correction.

### 3. Formatting

Prettier identified formatting in `apps/api/test/account-deletion.integration.test.ts`. The remaining formatter diff was applied. The final formatting check passed.

## Android native run — still outstanding

The pre-existing Android run [#46406027790](https://github.com/REMAREMA6/zero-deck/actions/runs/46406027790) is separate from the non-Android investigation.

The last observed job state was:

- Production APK compilation: passed.
- Native E2E APK compilation: passed.
- Emulator boot and native UI exercise: failed.
- Android diagnostic capture: still running at the last status check.
- Evidence artifact upload: pending at the last status check.

No new APK build or emulator run was started during this investigation. Native Android runtime diagnosis remains the final-stage task under the agreed testing order.

**Cancellation note:** The connected GitHub actions interface available for this investigation exposes run/job reads and reruns, but no workflow-run cancellation action. Run #46406027790 therefore could not be cancelled from this session. Its live status should be checked and cancelled from the GitHub Actions run page if it remains active.

## Remaining work

1. Inspect the Android failure and diagnostic artifact from run #46406027790 once available.
2. Resolve the emulator/runtime cause without conflating it with the now-passing shared, Web, type, and PostgreSQL checks.
3. Run the agreed final Android APK/emulator verification only after that investigation is complete.
