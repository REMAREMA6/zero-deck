# Task 2.7 — Investigation Evidence

**Date:** 2026-11-30  
**Branch:** `ci/task-2-7/non-android-investigation`  
**Final non-Android verification commit:** `cb56510736bc3002abe56716c96f9dfb02d9e975`

## Final non-Android verification

GitHub Actions run [#46422858562](https://github.com/REMAREMA6/zero-deck/actions/runs/46422858562) completed successfully.

| Check | Result |
|---|---|
| Locked dependency installation | Passed |
| Prettier formatting check | Passed |
| TypeScript type checks | Passed |
| Workspace unit tests | Passed |
| Android shared-logic unit tests | 21 passed |
| PostgreSQL API integration tests | 48 passed |
| Web browser runtime scenarios | 17 passed |
| Overall workflow | **Passed** |

The run did not build an APK, boot an Android emulator, or run Maestro. The browser evidence was uploaded as artifact [15379168593](https://github.com/REMAREMA6/zero-deck/actions/runs/46422858562/artifacts/15379168593).

## Web browser runtime evidence

The Web runtime job ran the Playwright security-workspace scenarios in an actual Chromium browser.

- **17 scenarios passed, 0 failed.**
- The original responsive coverage included 320, 390, 768, 1440, 1680, 1920, and 2560 pixel viewports.
- Three additional result-screen scenarios exercised 320px, 390px, and 768px.
- The result-screen checks measured both the URL/action row and the full result card. All three final runtime snapshots reported no horizontal overflow candidates, and no interactive controls were outside the viewport.
- Interaction coverage included authentication navigation, unauthenticated redirects, file metadata-only selection, consent-gated URL checks, denied/cancelled result states, inconclusive results, and quarantine unavailable states.

Evidence artifact: [Web runtime evidence — artifact 15379168593](https://github.com/REMAREMA6/zero-deck/actions/runs/46422858562/artifacts/15379168593). It contains the Playwright result data, screenshots, traces, and videos.

The browser URL-check scenario verifies that the browser does not navigate to or request the submitted destination. API integration coverage separately verifies policy-denied/unavailable cases do not dispatch provider calls.

## Defects found and corrected

### 1. Android session-client test typing

TypeScript reported that `.mock` did not exist on the `SessionTokenStorage` interface methods in `apps/android/test/session-client.test.ts`.

The tests now use `vi.mocked(storage.write)` and `vi.mocked(storage.clear)` when reading mock call metadata. The final type-check passed.

### 2. Account-deletion integration test isolation

The CI-029 and CI-030 tests queried all audit rows with `deletion_due_at <= now`, while reusing fixed timestamps. Earlier completed audit records from other tests and the earlier workspace test pass were therefore included in the row count. This produced misleading failures such as “expected 1, received 2/3/4”; it did not demonstrate repeated deletion of the target account.

The tests now use a fresh clock per test and select the exact `deletion_due_at` created by that test. The rerun observations confirmed:

- Sequential rerun: first execution deleted 1 account; second deleted 0; exactly 1 matching audit row remained.
- Concurrent workers: combined deletions equalled 1; the account was absent; exactly 1 matching completed audit row remained.

### 3. URL-result mobile overflow

Inspection of the original browser artifact [15375803495](https://github.com/REMAREMA6/zero-deck/actions/runs/46414323350/artifacts/15375803495) found an issue that the page-width assertion had missed:

- At 390px, the URL/action row had a 312px client width but a 342px scroll width.
- Its containing result card also had horizontal overflow. The outer page concealed this with clipping, so the page itself still reported a 390px width.

The 320px runtime screenshot exposed further sources inside the same result screen:

- Fixed 128px detail labels left too little width for long URL/result values.
- The desktop details column retained 43px horizontal padding when stacked on mobile.
- Action buttons retained 278px/264px minimum widths inside a narrower card.

The component was corrected with a wrapping mobile URL/action row, shrinkable detail values and labels, mobile details-column padding/separator rules, and full-width mobile buttons with no oversized minimum width. The Playwright test now asserts that the entire result card—not just the page—fits its own client width at 320px, 390px, and 768px.

The final artifact contains 17 runtime snapshots; **none reports a horizontal overflow candidate**. The mobile screenshot at 320px confirms the detail text and both actions remain inside the card.

### 4. Misleading provider-status icon

The original result screen used a green shield-check icon for the provider-status card even when the provider was unavailable or inconclusive. The text correctly said that no provider result was available, but the green check could imply a safe result.

The icon was changed to a neutral blue information symbol. The unavailable-state wording remains explicit that the result must not be interpreted as safe. The final browser screenshot confirms the neutral treatment.

### 5. Formatting

Prettier identified formatting in `apps/api/test/account-deletion.integration.test.ts` and, during the new UI changes, in `packages/ui-screens/src/LinkScanResultScreen.tsx`. Both were formatted. The final formatting check passed.

## Android shared-logic investigation

The final software run exercised the Android shared-logic tests without building or running the native app:

| Test file | Coverage | Result |
|---|---|---|
| `apps/android/test/file-selection.test.ts` | Picker cancellation, metadata-only selection, explicit byte reads, local-read/network boundaries, revoked/unreadable file handling, metadata mismatch | 7 passed |
| `apps/android/test/session-client.test.ts` | Session rotation, 401 invalidation, transient failure preservation, secure-storage failure handling | 10 passed |
| `apps/android/test/session-storage.test.ts` | Secure-storage read/write/clear behavior and fail-closed handling | 4 passed |

**Interpretation:** the shared Android file-selection and session logic is covered by passing unit tests. These tests do not establish that Android's system picker, native permissions, emulator startup, or actual device UI interactions work.

The CI-021 observation recorded a single rotation request returning 503 while retaining the possibly valid stored credential and making zero secure writes or clears. That supports the intended behavior: a temporary service failure does not destroy a credential that may still be valid.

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

The diagnostics step uses `if: always()`, but that did not guarantee evidence preservation: it was still running when the job ended. The upload step never started. The workflow's diagnostics shell also had no per-command time limits around its ADB diagnostics. Those are concrete weaknesses in the evidence-capture path, not proof of an application defect.

### Static cross-check of the native UI flow

I compared the two Maestro YAML flows with the current Android app and shared screen source:

- The production smoke flow's expected home heading, sign-in label, registration heading, and registration-policy text are present in `apps/android/App.tsx`.
- The E2E build sets `EXPO_PUBLIC_ZD_ANDROID_E2E=1`; the app uses that flag to start on the security workspace and provide an E2E profile. The production APK is built separately without that E2E flag.
- The security flow's expected dashboard heading and “Scan file” action exist in `SecurityScannerDashboard.tsx`.
- The file-selection screen contains the expected “Choose a file to review”, “Browse device”, and “Continue to analysis status” labels. The dashboard URL controls expose the test IDs used by the flow.
- The shared flow routes file selection to the unavailable-analysis state and quarantine screens; the URL E2E branch returns an explicit unavailable result instead of calling a production reputation provider.

This source comparison finds no obvious mismatch in the app-owned text labels or navigation wiring used by the Maestro scripts. It cannot validate Android's system document-picker labels (“Show roots”, “Downloads”), emulator readiness, accessibility-tree output, or actual device interaction. Those remain native-runtime questions.

### Evidence-capture workflow hardening

The investigation branch now hardens `.github/workflows/android-emulator-e2e.yml` for the final native verification:

- Job timeout increased from 60 to 90 minutes.
- The combined emulator exercise has a 60-minute step timeout, leaving a reserved window for evidence capture.
- Diagnostics have a 10-minute step timeout.
- ADB `dumpsys` and `logcat` commands are individually bounded at 20 seconds.
- Artifact upload has its own 5-minute timeout.

This change is on the investigation branch and has not been exercised by a new Android run. It is intended to preserve evidence if the final native run fails; it does not resolve the original failure.

### Interpretation and current root-cause confidence

**Confirmed:** APK compilation succeeded; the combined emulator/UI exercise failed; the diagnostics and artifact upload did not complete; the original run has no retrievable artifacts or job logs.

**Strongly indicated:** the 60-minute job time budget was exhausted or cancellation occurred at approximately that boundary. The evidence-capture stage had no guaranteed remaining time and did not finish. The workflow therefore failed to preserve the evidence needed to diagnose its emulator/UI failure.

**Not established:** whether the native app crashed, the emulator failed to boot, ADB became unresponsive, Maestro could not initialize, a system file-picker selector differed, or a screen assertion failed. No specific Android product-code defect can responsibly be named from this run.

## What the evidence means

1. The non-Android application and API investigation is complete for the agreed scope: lint, type checks, workspace tests, PostgreSQL integration, and actual Web browser runtime are green.
2. The browser artifact exposed two real Web result-screen issues: mobile content overflow and a misleading green provider-status icon. Both were corrected and verified in the final 17-scenario browser run.
3. The Android shared file-selection and session logic has passing unit coverage. This narrows the remaining uncertainty to native runtime behavior, especially emulator/device startup, Android system picker behavior, and Maestro interactions.
4. The original Android failure cannot be root-caused from its retained evidence because GitHub preserved neither job logs nor uploaded diagnostics. It would be inaccurate to claim that the app itself caused the failure.
5. No new APK build or emulator was started during this investigation. The only remaining verification is the explicitly deferred native APK/emulator run, using the hardened evidence-capture workflow.

## Remaining work

- **Deferred native stage only:** run the Android APK/emulator verification when that stage is authorized. Capture the emulator logs, screenshots, Maestro output, and diagnostics artifact; then identify the exact native failure rather than inferring it from the old cancelled run.


## Owner-authorized full-scope continuation — 2026-11-30

The Owner explicitly overruled the earlier pause and removed the 50-test ceiling. Full relevant Task 2.7 runtime investigation is active; work is not split into mini-batches. The decision and continuity handoff were updated accordingly.

### Authorization investigation — all 125 gate combinations

**Original failed run diagnosis:** [run 46470704449](https://github.com/REMAREMA6/zero-deck/actions/runs/46470704449) did not execute an authorization assertion. Its manifest selected the text for `AUTH-002`, but the intended state combination (permission false-fresh, Pro true-fresh, activation true-fresh) is `AUTH-026`. Vitest collected 129 tests, passed 0, failed 0 and skipped 129; the evidence collector found `selectedCount: 0` and exited with report code 3. This is a test-manifest selector defect, not evidence of an API authorization failure.

The selector was corrected and the exact `AUTH-026` case passed in [run 46483081377](https://github.com/REMAREMA6/zero-deck/actions/runs/46483081377).

The complete authorization integration file was then executed against isolated PostgreSQL 17 in [run 46484543020](https://github.com/REMAREMA6/zero-deck/actions/runs/46484543020).

- **129/129 assertions passed:** 125 permission × Pro entitlement × Owner activation combinations, plus four adjacent authorization safeguards.
- All 125 matrix cases had exact agreement between expected and actual authorization decisions.
- Exactly one matrix combination allowed the operation: all three gates true and fresh. The other 124 combinations denied it.
- Denial reasons observed across the matrix: permission unknown (50), permission denied (25), permission stale (25), entitlement unknown (10), Pro required (5), entitlement stale (5), activation unknown (2), activation disabled (1), and activation stale (1).
- Persisted PostgreSQL rows for permission, entitlement and activation were captured for each matrix case.
- The four additional test cases establish: (1) unknown and disabled accounts are denied and client-supplied role/Pro/activation claims are ignored; (2) permission revocation is observed on the next authorization evaluation and the database row is false/fresh; (3) database unavailability fails closed with reason `unavailable`; and (4) a malformed permission identifier is rejected with reason `permission_unknown` without opening a database connection.

Evidence artifact: [15409676345](https://github.com/REMAREMA6/zero-deck/actions/runs/46484543020/artifacts/15409676345). It contains the 129 assertion results and `authorization-runtime-observations.ndjson` with 129 records, including expected/actual decisions and persisted gate rows.

### URL-check API investigation — complete seven-scenario file

The complete `url-checking.integration.test.ts` file ran against isolated PostgreSQL 17 in [run 46484841791](https://github.com/REMAREMA6/zero-deck/actions/runs/46484841791): **7/7 assertions passed**.

Ten persisted runtime observations establish:

- Unknown eligibility, Pro denial and Owner activation denial each blocked the request with zero provider calls.
- Missing consent was rejected; when consent and all gates were satisfied, the provider was called exactly once with the submitted URL and an AbortSignal.
- `javascript:`, `file:` and malformed URL inputs were rejected before provider dispatch; provider call count remained zero.
- An unconfigured provider returned `unavailable` and created no protected-work rows.
- Permission revocation between admission and dispatch blocked the operation, made zero provider calls and persisted a cancelled work item with reason `permission_revoked`.
- Permission revocation after dispatch aborted the provider signal, returned `cancelled`, made no follow-on provider call and persisted cancellation.
- Account, permission, entitlement and Owner-activation revocation each produced the expected `cancel_requested`/`cancelled` states and corresponding cancellation reasons.

Evidence artifact: [15408669799](https://github.com/REMAREMA6/zero-deck/actions/runs/46484841791), including `url-check-runtime-observations.ndjson`.

### Existing Codespace and live service readiness

[Run 46485427487](https://github.com/REMAREMA6/zero-deck/actions/runs/46485427487) reconnected to the existing Codespace `zero-deck-investigation-v65gq964pvxxfwgxr`; it did not create a replacement.

- Existing contracts, domain, API and Web build outputs were present and complete.
- PostgreSQL was not accepting connections at the start of the readiness check; the workflow started the existing PostgreSQL 17 container and it became ready.
- API migrations applied successfully.
- The production API server and production Web server were started in the existing Codespace.
- API `/health/ready` returned HTTP 200 with `{"status":"ready"}`; Web root returned HTTP 200.
- Ports 3000, 4000 and 5432 were listening and the workflow recorded `APP_READY=true`.
- No Android build or emulator was started.

The workflow-definition validation run [46485427443](https://github.com/REMAREMA6/zero-deck/actions/runs/46485427443) also passed actionlint across all workflow files.

### Current remaining gates

- A separate Chromium probe against the live production Web service on port 3000 and API on port 4000 completed in [run 46486221186](https://github.com/REMAREMA6/zero-deck/actions/runs/46486221186): **1/1 passed**. The live API health endpoint returned HTTP 200 with `{"status":"ready"}`; the production Web home returned HTTP 200 and rendered its hero heading; `/api/session` returned HTTP 401 `UNAUTHENTICATED`; `/security` redirected the browser to `/login`; the sign-in heading and email/password controls were visible; and the browser recorded zero page errors. Evidence artifact [15408294922](https://github.com/REMAREMA6/zero-deck/actions/runs/46486221186/artifacts/15408294922) contains the structured observation, screenshots of the production home and auth redirect, Playwright trace and video. This probe covers the unauthenticated path; it does not claim authenticated account actions were exercised.
- The previously recorded 17 Web browser investigation scenarios remain passing, with their screenshots/traces/videos in the existing evidence artifact.
- Android shared-logic tests remain separate from native Android verification. After non-Android runtime investigation and any evidence-backed fixes are complete, run the final native APK/emulator stage with the hardened diagnostics/artifact capture.
- Outcome 2.7 remains **In Progress**. Do not run the final comprehensive CI workflow until the investigation, fixes and fresh verification evidence are complete.


### Native Android investigation — first runtime failure and evidence-backed correction

The hardened native workflow [run 46487061494](https://github.com/REMAREMA6/zero-deck/actions/runs/46487061494) completed both APK builds successfully, booted the Android emulator in approximately 36 seconds, installed the production APK successfully, and launched the product-app-smoke Maestro flow.

The flow established that:
- The initial product home rendered and the combined “See clearly / Stay in control” assertion passed.
- Tapping Sign in opened the sign-in screen.
- “Welcome back.” and “Email address” were visible and the sign-in screenshot was captured.
- Tapping the “Back to home” control did not return to the home screen. The next home-heading assertion failed; the captured failure screenshot still showed the sign-in screen.

**Runtime diagnosis:** the failed-state screenshot and accessibility hierarchy show the top-right Back button bounds at `[1190,58][1363,190]`, overlapping the Android status-bar bounds at `[0,0][1440,144]`. The Maestro tap was issued at the button center (approximately y=124), within the system status-bar area. The button's source handler already calls `setScreen('home')`; the runtime hierarchy showed the sign-in screen remained mounted, and the captured logcat had no React Native fatal exception or JS error explaining a crash.

**Confirmed source cause:** `apps/android/App.tsx` wrapped the app in `SafeAreaProvider` from `react-native-safe-area-context` but imported `SafeAreaView` from `react-native`. That native SafeAreaView did not consume the provider's insets, leaving the top bar and its touch target under the Android status bar. The same overlap was visible on the initial home screenshot.

**Fix applied:** `SafeAreaView` is now imported from `react-native-safe-area-context`, matching the existing `SafeAreaProvider`. No navigation handler or product flow was changed. This is an evidence-backed native layout fix, not a Maestro selector workaround.

- Failed-run evidence: [run 46487061494](https://github.com/REMAREMA6/zero-deck/actions/runs/46487061494), artifact [15411621744](https://github.com/REMAREMA6/zero-deck/actions/runs/46487061494/artifacts/15411621744). The artifact contains both APKs, JUnit XML, Maestro command log, device logcat, accessibility hierarchy, failure screenshot and emulator diagnostics.
- Fresh post-fix native verification: [run 46490898472](https://github.com/REMAREMA6/zero-deck/actions/runs/46490898472) is running on the corrected source revision. Do not call the fix verified until this run's Maestro flows and artifacts are inspected.


**Post-fix runtime confirmation and second-run diagnosis:** [run 46490898472](https://github.com/REMAREMA6/zero-deck/actions/runs/46490898472) rebuilt both APKs and booted the emulator. The sign-in screenshot now shows the Back control below the status bar; the post-tap failure screenshot and accessibility hierarchy show that tapping Back successfully returned to the product home. The content viewport begins at y=144, below the status-bar bounds, confirming the safe-area correction took effect. The run failed only because the Maestro flow then asserted the exact text node `See clearly.`, while the actual accessible Text node is the complete multiline string `See clearly.\nStay in control.`. The screenshot visibly shows the home page; this is a test-selector mismatch, not a remaining navigation defect. The Maestro assertion was corrected to match the full heading. Fresh verification is running in [run 46494749055](https://github.com/REMAREMA6/zero-deck/actions/runs/46494749055). Evidence artifact [15413641517](https://github.com/REMAREMA6/zero-deck/actions/runs/46490898472/artifacts/15413641517) contains the post-fix screenshots and accessibility hierarchy.


## Follow-up investigation — 2026-12-01

**Branch head verified:** `cc839a90c57efc1403f8b0ed4aa7478b544cb9ea`  
**Prior verified head:** `63d22abecbc9339dfaed650f83494622364d64ef`

### Android document-picker correction

The follow-up native investigation identified that the picker adapter was exposing a file handle name rather than reliably preserving the Android document provider's display name. The source correction adds `apps/android/src/document-picker-port.ts` and wires it into `apps/android/App.tsx`.

The adapter now:
- requests one document with `copyToCacheDirectory: false`;
- uses the provider-returned `asset.name`, `asset.size`, and `asset.mimeType` as the selected-file metadata;
- constructs the file handle from the returned content URI;
- defers reading file bytes until the caller explicitly invokes `readBytes()`;
- preserves picker cancellation without constructing a file handle.

The fixture is 129 bytes, matching the test's declared size. The new adapter test checks the provider display name, metadata-only selection, deferred byte read, and cancellation behavior.

### Fresh source verification

GitHub Actions run [#46634411746](https://github.com/REMAREMA6/zero-deck/actions/runs/46634411746) completed successfully on commit `cc839a90c57efc1403f8b0ed4aa7478b544cb9ea`.

| Check | Result |
|---|---|
| Locked dependency installation | Passed |
| Prettier check | Passed |
| TypeScript type checks | Passed |
| Workspace tests | **31 files, 278 tests passed** |
| Dedicated PostgreSQL API integration rerun | **10 files, 172 tests passed** |
| Evidence artifact upload | Passed |

Android-specific tests in the workspace run:
- `file-selection.test.ts`: 7 passed.
- `document-picker-port.test.ts`: 2 passed.
- `session-client.test.ts`: 10 passed.
- `session-storage.test.ts`: 4 passed.

The run also repeated the 129-assertion authorization matrix and the URL-check integration cases as part of the API test coverage. The dedicated API integration rerun independently passed 172 tests across 10 files.

Evidence artifact: [15480782736 — Task 2.7 no-build verification](https://github.com/REMAREMA6/zero-deck/actions/runs/46634411746/artifacts/15480782736).

### Native runtime verification status — not yet confirmed

A separate Android Emulator E2E workflow [#46634384448](https://github.com/REMAREMA6/zero-deck/actions/runs/46634384448), triggered on commit `8c55c72f1f2bb48f4c9b6a8f80e85ec11cf196cc`, was still reported by GitHub as `in_progress` at the last live check. Its job had completed dependency installation and source preflight and was at **“Prebuild and compile the standalone production Android APK”**. The native E2E APK, emulator, and Maestro steps were still pending.

The job-log download endpoint returned `BlobNotFound` while this job remained in progress. No artifact from this run was available at that check. Therefore:
- The source correction and its unit tests are verified.
- The new Android system document-picker behavior is **not yet verified on an emulator/device**.
- Do not mark the native fix complete until this run reaches a terminal state and its Maestro output, screenshots, logs, and artifact are inspected.

The run was not represented as stopped: the GitHub Actions API still returned `in_progress` at the last check, despite the user reporting that they had stopped the retry. Recheck the run before taking any further action.
