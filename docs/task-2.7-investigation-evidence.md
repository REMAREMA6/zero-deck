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

## Android native run — evidence recovered

Run [#46406027790](https://github.com/REMAREMA6/zero-deck/actions/runs/46406027790), workflow run 38, was triggered on `main` at commit `99fbd794534e619f9a6ac840acef30566cde4e1f`.

### Direct GitHub evidence

- The production APK compilation step completed successfully.
- The separate native E2E APK compilation step completed successfully.
- Maestro installation and the explicit KVM-access step completed successfully.
- The combined **“Boot Android emulator and exercise native app/screens”** step completed with **failure**.
- The following **“Capture Android emulator diagnostics”** step was still `in_progress` when the job ended.
- The **“Upload native Android verification evidence”** step remained `pending`.
- The job/check run started at **11:05:50 UTC** and completed at **12:10:50 UTC**: 65 minutes. The workflow sets `timeout-minutes: 60`.
- GitHub reports the job/run conclusion as **cancelled**. The run's artifact listing is empty.
- The GitHub job-log download endpoint returned 404/BlobNotFound; the run-log endpoint returned no readable log content. There is therefore no retained emulator console, Maestro output, logcat, screenshot, JUnit report, or preflight log available from this run.

### What the workflow configuration tells us

The failed step is a single composite action. It combines emulator startup and every operation below into one step, so the step-level failure alone cannot tell us which operation failed:

1. Install the production APK.
2. Run the product-app Maestro smoke flow.
3. Capture and pull a screenshot; uninstall the production app.
4. Push the Android file-picker fixture.
5. Install the native E2E APK.
6. Run the security-workspace Maestro flow.
7. Capture and pull a second screenshot.

The configured emulator is API 35, Google APIs, x86_64, Pixel 7 Pro, with a 600-second emulator boot timeout. The workflow also gives Maestro a 240,000 ms driver-startup timeout.

The job's 65-minute lifetime is consistent with the 60-minute job timeout being reached, followed by runner cancellation/termination. It is not enough to prove whether the underlying long-running operation was emulator boot, Maestro startup, a UI interaction, or an ADB operation. The check-run conclusion is `cancelled`, not a diagnostic reason naming the operation.

The diagnostics step uses `if: always()`, but that did not guarantee evidence preservation: it was still running when the job ended. The upload step never started. The workflow's diagnostics shell also has no per-command time limits around its ADB `dumpsys` and `logcat` calls. Those are concrete weaknesses in the evidence-capture path, not proof of an application defect.

### Static cross-check of the native UI flow

I compared the two Maestro YAML flows with the current Android app and shared screen source:

- The production smoke flow's expected home heading, sign-in label, registration heading, and registration-policy text are present in `apps/android/App.tsx`.
- The E2E build sets `EXPO_PUBLIC_ZD_ANDROID_E2E=1`; the app uses that flag to start on the security workspace and provide an E2E profile. The production APK is built separately without that E2E flag.
- The security flow's expected dashboard heading and “Scan file” action exist in `SecurityScannerDashboard.tsx`.
- The file-selection screen contains the expected “Choose a file to review”, “Browse device”, and “Continue to analysis status” labels. The dashboard URL controls expose the test IDs used by the flow.
- The shared flow routes file selection to the unavailable-analysis state and quarantine screens; the URL E2E branch returns an explicit unavailable result instead of calling a production reputation provider.

This source comparison finds no obvious mismatch in the app-owned text labels or navigation wiring used by the Maestro scripts. It cannot validate Android's system document-picker labels (“Show roots”, “Downloads”), emulator readiness, accessibility-tree output, or actual device interaction. Those remain native-runtime questions.

### Interpretation and current root-cause confidence

**Confirmed:** APK compilation succeeded; the combined emulator/UI exercise failed; the diagnostics and artifact upload did not complete; the original run has no retrievable artifacts or job logs.

**Strongly indicated:** The 60-minute job time budget was exhausted or cancellation occurred at approximately that boundary. The evidence-capture stage had no guaranteed remaining time and did not finish. The workflow therefore failed to preserve the very evidence needed to diagnose its emulator/UI failure.

**Not established:** Whether the native app crashed, the emulator failed to boot, ADB became unresponsive, Maestro could not initialize, a system file-picker selector differed, or a screen assertion failed. No specific Android product-code defect can responsibly be named from this run.

**Next justified action:** Before the final Android verification stage, make the evidence-capture path bounded and give it reserved time (a timeout on the emulator exercise plus per-command timeouts for ADB diagnostics), so a repeat failure still uploads its logs and screenshots. Do not change application behavior based on this incomplete run.

## Remaining work

1. Inspect the Android failure and diagnostic artifact from run #46406027790 once available.
2. Resolve the emulator/runtime cause without conflating it with the now-passing shared, Web, type, and PostgreSQL checks.
3. Run the agreed final Android APK/emulator verification only after that investigation is complete.
