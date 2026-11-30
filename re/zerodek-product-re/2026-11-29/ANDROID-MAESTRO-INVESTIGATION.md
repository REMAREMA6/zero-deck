# Android Maestro Investigation Record

**Project:** ZeroDeck  
**Branch:** `ci/task-2-7/non-android-investigation`  
**Investigation stage:** Evidence gathering only — no application fixes are authorized or being performed by this run  
**Last updated:** 2026-12-01

## 1. Purpose and scope

The remaining Android runtime investigation step is to execute the existing Maestro UI scenarios against the APKs already built by GitHub Actions. This run is intended to gather evidence about actual application behaviour and the test/emulator environment. It is not an implementation or repair task.

The result must distinguish:
- application behaviour observed by Maestro;
- Maestro selector or test-harness problems;
- evidence-collection problems; and
- emulator / GitHub Actions infrastructure failures.

A failed run is not automatically proof of an application defect. Preserve the intermediate observations and artifacts so the cause can be assessed.

## 2. Critical no-rebuild rule

**Do not run Expo prebuild, Gradle, `assembleRelease`, or any other APK compilation step to execute this investigation.**

The APKs already exist in the GitHub Actions artifact from the earlier Android workflow:

- **Workflow run:** [46494749055](https://github.com/REMAREMA6/zero-deck/actions/runs/46494749055)
- **Artifact name:** `zerodeck-android-emulator-e2e`
- **Artifact ID:** `15414563313`
- **Artifact URL:** https://github.com/REMAREMA6/zero-deck/actions/runs/46494749055/artifacts/15414563313
- **Build commit:** `285a8641609d59070e7a0523dfb9e9dee5a3e33a`
- **Artifact APK paths after extraction:**
  - `e2e/artifacts/zerodeck-product-release.apk`
  - `e2e/artifacts/zerodeck-native-e2e-release.apk`
  - `android/app/build/outputs/apk/release/app-release.apk`

The artifact ZIP was downloaded and its contents inspected. Both named APKs are present (approximately 78 MB each). A separate expanded search of the existing Codespace and its usual workspace/home/temp locations found no APK/AAB files. This does **not** mean the built app was lost: the compiled APKs are preserved in the GitHub Actions artifact. The source project remains in the existing Codespace.

**Required execution method:** download artifact `15414563313` from run `46494749055`, validate that both APK files exist and are non-empty, then install and test those exact APKs. Never silently fall back to rebuilding if artifact retrieval fails; stop and report the blocker.

## 3. Maestro scenarios to execute

Use the existing test definitions from the investigation branch:

1. **Production app smoke / navigation**
   - APK: `zerodeck-product-release.apk`
   - Maestro flow: `apps/android/e2e/maestro/product-app-smoke.yaml`
   - Evidence includes the home screen, sign-in screen, registration screen, assertions and screenshots.

2. **Native security workspace / file and link flows**
   - APK: `zerodeck-native-e2e-release.apk`
   - Fixture: `apps/android/e2e/fixtures/zerodeck-native-e2e-fixture.txt`
   - Maestro flow: `apps/android/e2e/maestro/security-workspace.yaml`
   - Evidence includes dashboard, file selection, analysis status, quarantine, website-link input and result screens.

Both Maestro flows must be executed against the already-built artifacts. Do not alter production source or test selectors merely to force a green result during this evidence-gathering run.

## 4. Test-only workflow

A separate workflow is used so the existing build-and-test workflow is not accidentally rerun:

- **Workflow file:** `.github/workflows/android-maestro-reuse-apks.yml`
- **Purpose:** retrieve the preserved APK artifact, boot an Android emulator, install the APKs, run the two existing Maestro flows, and upload evidence.
- **Build steps:** none. The workflow must not call Expo prebuild, Gradle, or an APK build command.
- **Artifact retrieval:** use the existing GitHub Actions run ID `46494749055` and artifact name `zerodeck-android-emulator-e2e`.
- **Credential handling:** use the workflow's built-in `GITHUB_TOKEN` with the explicit `actions: read` permission for same-repository artifact download. Do not depend on the `CHATGPT` secret for this operation.

If the workflow cannot download the old artifact or boot the emulator, record that as an infrastructure/setup blocker. Do not create a replacement APK.

## 5. Prior evidence and reason for this run

The previous build-and-test workflow run `46494749055` successfully produced both APKs and uploaded the artifact. The emulator later reported `emulator-5554` offline, preventing the Maestro execution from completing. The earlier run's successful build is not a reason to rebuild.

An earlier run (`46490898472`) reached the production app and demonstrated that the Back action returned to the product home. Its exact multiline heading assertion then mismatched the accessible text. The selector was subsequently updated to assert the complete heading:
`See clearly.\\nStay in control.`

The first test-only attempt, run [46533182845](https://github.com/REMAREMA6/zero-deck/actions/runs/46533182845), stopped at artifact download. The supplied `CHATGPT` personal token did not have the required Actions scope. The APK validation, emulator boot and Maestro steps were skipped; no APK was rebuilt and no application behaviour was exercised. The workflow has been corrected to use its own `GITHUB_TOKEN` with `actions: read`, avoiding a request to expose or change the personal token.

## 6. Evidence to retain and report

Upload and inspect:
- Maestro JUnit XML for each flow;
- Maestro screenshots and debug output;
- explicit screenshots captured after each flow;
- Android logcat;
- foreground activity and window diagnostics;
- emulator/ADB preflight and failure diagnostics;
- APK SHA-256 hashes and file sizes;
- workflow run URL, run ID, tested branch/commit, and execution status.

For each flow, report:
- whether Maestro actually started and completed the flow;
- the last successful action/assertion and first failing action/assertion, if any;
- what the screenshot/view state shows;
- whether the failure is application, selector/test-harness, evidence collection, or CI/emulator infrastructure;
- what the evidence establishes and what remains unknown.

## 7. Investigation boundary

This step is still **investigation, not fixes**. Do not edit app behaviour, modify test selectors to hide failures, or start a new build. After reviewing the Maestro evidence, update the investigation findings and identify the next evidence-backed question. Any implementation correction must be a separately authorized next phase.


## 8. Test-only attempt 2 — emulator booted, Maestro command was malformed

- **Workflow run:** [46533329478](https://github.com/REMAREMA6/zero-deck/actions/runs/46533329478)
- **Workflow commit:** `0ef2cf1ee82ec0ab433b3cb30c680b6c88c69fe9`
- **Execution status:** failed in the emulator/Maestro step.
- **Artifact download:** passed. The existing artifact was downloaded from run `46494749055`; its digest matched the artifact service's expected digest.
- **APK validation:** passed. Both preserved APKs were present and non-empty:
  - Product APK SHA-256: `20413b28e862a6f7c5f292a4b2fd94588083f60dcc6ee9992ab186ecb8b058b7`
  - Native E2E APK SHA-256: `2815b668fa1c7ad0142eb021096b446a6c84bb6a23c2f25a9438bc520e1bda56`
- **Emulator:** booted successfully; Android reported `sys.boot_completed=1`.
- **Install:** production APK installed successfully (`adb install` returned `Success`).
- **Maestro:** the flow did not start. The emulator-runner script passed the multi-line Maestro command in a way that made Maestro interpret the trailing continuation character as part of the flow path. The log reported: `Flow path does not exist: .../\\`.
- **Failure classification:** workflow/test-harness command formatting. This run does not establish application behaviour and does not count as a failed app assertion.
- **Security-workspace flow:** not reached.
- **Rebuild status:** none. Both APKs were reused; no Expo prebuild or Gradle compilation was run.
- **Evidence artifact:** [15432877281](https://github.com/REMAREMA6/zero-deck/actions/runs/46533329478/artifacts/15432877281).

The workflow was corrected to invoke each `maestro test` command on one shell line, avoiding shell line-continuation ambiguity. The next run should use the same source artifact and should be interpreted as the next attempt to obtain the missing Maestro runtime observations.


## 9. Test-only attempt 3 — production smoke passed; native flow exposed a selector mismatch

- **Workflow run:** [46533957465](https://github.com/REMAREMA6/zero-deck/actions/runs/46533957465)
- **Workflow commit:** `22a30e35232b03c68ee01d89463bc3c78afd24ba`
- **Artifact:** [15433755436](https://github.com/REMAREMA6/zero-deck/actions/runs/46533957465/artifacts/15433755436)
- **Preserved APK retrieval and validation:** passed. The workflow downloaded the same original artifact and recorded the APK hashes above.
- **Emulator boot:** passed. Android reached `sys.boot_completed=1`.
- **Production app smoke flow:** passed. JUnit reports one test, zero failures. Home, sign-in and registration screenshots were captured.
- **Native security workspace flow:** started and reached the file-selection interaction. The tap on `zerodeck-native-e2e-fixture.txt` completed. The following assertion for the bare filename failed.
- **Evidence from the screenshot and native view hierarchy:** the app displayed the selected fixture. The accessible TextView text is `Selected: zerodeck-native-e2e-fixture.txt`; another visible status TextView reads `Selected zerodeck-native-e2e-fixture.txt. No file contents have been read.`. The Maestro assertion was checking only the bare filename, which did not match the full accessible node text.
- **Failure classification:** test-selector/assertion mismatch. The observed UI indicates that the file selection itself occurred; this failure is not evidence that the app failed to select the fixture.
- **Security flow remainder:** not reached in this attempt.
- **Rebuild status:** none. The exact same preserved APKs were reused.

To continue collecting evidence without modifying application code or rewriting the original flow, a separate probe was added at `apps/android/e2e/maestro/security-workspace-investigation.yaml`. It asserts the exact accessible text observed in the view hierarchy (`Selected: zerodeck-native-e2e-fixture.txt`) and then continues through the existing analysis-status, quarantine, and website-link steps. The original `security-workspace.yaml` remains unchanged as the record of the initial test definition. The test-only workflow now runs the evidence-aligned probe.


## 10. Test-only attempt 4 — file selection and analysis-status evidence captured

- **Workflow run:** [46535486205](https://github.com/REMAREMA6/zero-deck/actions/runs/46535486205)
- **Workflow commit:** `d06fbe47bfbb354f50d5a5ac759b345b58161a42`
- **Evidence artifact:** [15435116076](https://github.com/REMAREMA6/zero-deck/actions/runs/46535486205/artifacts/15435116076)
- **Preserved APK retrieval and fingerprint validation:** passed. The same original product and native E2E APKs were used.
- **Production app smoke:** passed (JUnit: one test, zero failures).
- **Native security flow:** passed the dashboard, file-picker navigation, fixture selection, analysis-unavailable screen, and analysis-status screen.
- **Fixture selection:** the selected filename was visible in the app's accessibility tree and screenshot after asserting the exact observed text.
- **Analysis status observation:** the screen displayed the selected fixture, reported that analysis was unavailable because the available local engine could not analyse the file, and showed scan date `Not performed`, engine `Not configured`, and result `Not performed`. The UI is evidence that the fixture was selected but no scan was performed.
- **Next interaction:** the flow could not find `View quarantine` at the current viewport. The screenshot shows the analysis-status page's scrollable content ending at the `What happened?` section; the hierarchy confirms a full-screen scrollable `android.widget.ScrollView`. The button may be below the current viewport; this run does not establish that the quarantine destination is absent.
- **Failure classification:** test navigation/viewport handling is the current hypothesis, not a confirmed application defect. The evidence-based next probe scrolls the page until `View quarantine` is visible before tapping it.
- **Rebuild status:** none.

A second overlapping attempt, [46535590583](https://github.com/REMAREMA6/zero-deck/actions/runs/46535590583), ran concurrently because the concurrency safeguard was added while another test-only run was already active. Its product smoke stopped at the initial heading assertion. The failure screenshot shows an Android system dialog, **“Pixel Launcher isn't responding”**, covering the app; the expected heading is visible behind the dialog. This is classified as emulator/hosted-device instability and not as an application heading defect. The duplicate run did not reach the native security flow. Its evidence artifact is [15433757003](https://github.com/REMAREMA6/zero-deck/actions/runs/46535590583/artifacts/15433757003).

## 11. Scroll-aware probe

To avoid changing anything under `apps/android/**` (which would match the legacy build workflow's path filter), the next diagnostic flow is stored outside the application source tree:

- `re/zerodek-product-re/2026-11-29/maestro/security-workspace-investigation.yaml`

It preserves the existing test sequence, uses the exact observed accessibility text for the selected fixture and analysis-unavailable explanation, and uses Maestro `scrollUntilVisible` before attempting the quarantine navigation and its follow-up controls. The original `apps/android/e2e/maestro/security-workspace.yaml` remains unchanged.

The test-only workflow now references this separate investigation flow. Its concurrency group is shared with the legacy Android build workflow so a test-only run supersedes any accidental build workflow on the same branch. Continue to use the existing artifact only; no build step is permitted.


## 12. Test-only attempt 5 — picker returned an opaque display name

- **Workflow run:** [46536470347](https://github.com/REMAREMA6/zero-deck/actions/runs/46536470347)
- **Workflow commit:** `fb5196fd93346e6c57b09fa0fac079b8125a008f`
- **Evidence artifact:** [15435665058](https://github.com/REMAREMA6/zero-deck/actions/runs/46536470347/artifacts/15435665058)
- **Preserved APK retrieval, validation, emulator boot, and production smoke:** passed. The product smoke flow again passed (one flow, zero Maestro failures).
- **Native file-selection observation:** the test tapped the fixture in Downloads, but the app displayed `Selected: msf:1000000017` rather than `Selected: zerodeck-native-e2e-fixture.txt`. The same selected item was reported as `129 bytes · text/plain`. The selection indicator and size were visible; the test failed only because it required the original filename string.
- **Comparison:** in run `46535486205`, the same flow displayed the original filename. The two observations show that the selected-file display name is not stable across these emulator executions.
- **Source context:** `apps/android/src/file-selection.ts` returns `handle.name` unchanged as the selected file's name. `apps/android/App.tsx` displays `selectedFile.name` directly. This is consistent with the UI reflecting the native file handle's name, but the evidence does not yet establish why Android's picker returned the opaque `msf:1000000017` value in this attempt.
- **Failure classification:** observed metadata/display-name variation at the native picker boundary; root cause inconclusive. It is not evidence that the file bytes were read or scanned. The UI explicitly stated no file contents had been read.
- **Rebuild status:** none.

The diagnostic flow now asserts the selected-state indicator and the observed 129-byte size rather than assuming the picker always supplies the original filename. The screenshot and hierarchy remain the evidence for the actual displayed name. This allows the probe to continue to the analysis, quarantine, and link-check screens without changing app code.


## 13. Test-only attempt 6 — Maestro text matching requires the full selected-state label

- **Workflow run:** [46537236944](https://github.com/REMAREMA6/zero-deck/actions/runs/46537236944)
- **Workflow commit:** `98215f0dc413a7771373848a5bd0bd1f4bf2be9b`
- **Evidence artifact:** [15435451042](https://github.com/REMAREMA6/zero-deck/actions/runs/46537236944/artifacts/15435451042)
- **Production app smoke:** passed (one flow, zero failures).
- **Native flow:** selected the fixture; the screenshot and accessibility hierarchy show the selected-state labels `Selected msf:1000000017. No file contents have been read.` and `Selected: msf:1000000017`, plus `129 bytes · text/plain`.
- **Assertion result:** `assertVisible: 'Selected'` failed even though the screenshot shows that word. Maestro's text selector is matching the full accessibility text node rather than this partial substring. This is another selector/assertion mismatch, not evidence that the file was not selected.
- **Rebuild status:** none.

The diagnostic probe now asserts the stable full metadata node `129 bytes · text/plain` and leaves the variable selected-name value visible in the captured screenshot/hierarchy. It then continues through the analysis-status and quarantine navigation. No app code is changed.


## 14. Test-only attempt 7 — quarantine evidence gathered; link button was covered by keyboard

- **Workflow run:** [46538002554](https://github.com/REMAREMA6/zero-deck/actions/runs/46538002554)
- **Workflow commit:** `e1c1f37bf40b8abc763db2e46a3e7e8c89e9fcab`
- **Evidence artifact:** [15434742945](https://github.com/REMAREMA6/zero-deck/actions/runs/46538002554/artifacts/15434742945)
- **Production app smoke:** passed (one flow, zero failures).
- **Native security flow:** passed fixture selection, analysis-unavailable state, analysis-status page, quarantine list, quarantine details, and return to dashboard.
- **Analysis result:** no scan was performed; the UI reports the local engine is not configured.
- **Quarantine list:** screenshot shows `0 files quarantined`, `No matching files`, and that quarantine is unavailable in this build; no files are stored or isolated.
- **Quarantine details:** the app displayed `Quarantine details unavailable` and stated that no quarantined item is available to display. The screenshot also shows the details layout very narrow on this portrait emulator; retain this as visual evidence for later responsive-layout assessment, not as a fix in this investigation.
- **Link-check step:** the flow returned to the dashboard and entered the URL field. It then failed to locate test ID `dashboard-url-check`. The failure screenshot shows the Android keyboard still open and covering the lower part of the dashboard. The source component `packages/ui-screens/src/SecurityScannerDashboard.tsx` confirms the button has `testID="dashboard-url-check"`; the screenshot and UI state point to keyboard/viewport obstruction rather than a missing component.
- **Failure classification:** Maestro navigation/viewport handling. No website-check behaviour was exercised in this attempt.
- **Rebuild status:** none.

The diagnostic flow now dismisses the keyboard and scrolls until the dashboard check button is visible before tapping it. The next run will continue the link-check scenario and capture its result.


## 15. Test-only attempt 8 — full link-check result captured

- **Workflow run:** [46538893370](https://github.com/REMAREMA6/zero-deck/actions/runs/46538893370)
- **Workflow commit:** `35404cf7fcfd738168daf3c0e03bb66797f600b4`
- **Evidence artifact:** [15435517405](https://github.com/REMAREMA6/zero-deck/actions/runs/46538893370/artifacts/15435517405)
- **Production app smoke:** passed (one flow, zero failures).
- **Native security flow:** passed fixture selection, analysis status, quarantine list/details, return to dashboard, URL entry, consent, and submission; it reached the link-result screen.
- **Link result:** the screen displayed `Check unavailable`, with the exact explanation `No production website reputation provider is configured in this test build.` It also displayed `No provider result is available`, warned not to interpret the result as safe, and stated that no page was opened or crawled.
- **Network/provider interpretation:** this run does not demonstrate a production reputation check. The test build explicitly returned an unavailable result because no production provider is configured; the screen says no page was opened or crawled.
- **Assertion failure:** the flow expected only the substring `No production website reputation provider is configured`, while the accessible text node contains the full sentence ending `in this test build.`. This is a text-selector mismatch; the screenshot confirms the intended unavailable result was displayed.
- **Rebuild status:** none.

The diagnostic flow now asserts the full observed sentence. The next run is intended to verify that both Maestro flows can complete end-to-end and produce clean JUnit evidence, still using the original preserved APKs only.


## 16. Final Maestro investigation run — both flows passed

<badge>SUCCESS</badge>

- **Maestro workflow run:** [46539786325](https://github.com/REMAREMA6/zero-deck/actions/runs/46539786325)
- **Workflow commit:** `6ec78b624a4417a3c13bf4295f0725ce107b230d`
- **Actionlint validation:** [46539786286](https://github.com/REMAREMA6/zero-deck/actions/runs/46539786286) — passed.
- **Evidence artifact:** [15435383442](https://github.com/REMAREMA6/zero-deck/actions/runs/46539786325/artifacts/15435383442)
- **Artifact name:** `zerodeck-android-maestro-investigation-46539786325`
- **Workflow result:** success. APK download, APK validation, Java/Maestro setup, KVM preflight, emulator boot, both Maestro flows, diagnostics, and evidence upload all completed successfully.

### JUnit results

| Maestro flow | Tests | Failures | Result |
|---|---:|---:|---|
| `product-app-smoke` | 1 | 0 | Passed |
| `security-workspace-investigation` | 1 | 0 | Passed |
| **Total** | **2** | **0** | **Passed** |

### Final runtime observations

1. **Production app:** home, sign-in and registration flow completed. Screenshots and JUnit evidence are in the artifact.
2. **File selection:** the native file picker selected the 129-byte `text/plain` fixture. The displayed name varied between the original filename and an opaque `msf:1000000017` value in different executions; the final flow verified the selected-file metadata and retained the screenshots.
3. **Analysis:** the app reported analysis unavailable because an approved local analysis engine is not configured. Scan date/result were `Not performed`. No file content was read or uploaded.
4. **Quarantine:** the app reported quarantine unavailable, zero quarantined files, and no quarantined item available for details. No file was moved or isolated.
5. **Website link:** the test submitted `https://example.invalid` through the consent flow. The result was `Check unavailable` because no production website reputation provider is configured in this test build. The UI stated no provider verdict was available and no page was opened or crawled.

### APK identity and no-rebuild confirmation

The test-only workflow downloaded the original artifact from run `46494749055` and verified the same hashes recorded in the earlier attempts:

- Product APK SHA-256: `20413b28e862a6f7c5f292a4b2fd94588083f60dcc6ee9992ab186ecb8b058b7`
- Native E2E APK SHA-256: `2815b668fa1c7ad0142eb021096b446a6c84bb6a23c2f25a9438bc520e1bda56`

The test-only workflow contains no Expo prebuild, Gradle, or APK compilation step. Both APKs were downloaded from the preserved artifact and installed as-is.

### Investigation conclusion

The requested final Maestro evidence has been collected. Both flows passed end-to-end. The evidence establishes the current build's explicit unavailable states for file analysis, quarantine and production website reputation checks. It also records the native picker display-name variation and the narrow portrait quarantine-details layout for later review.

**No application fixes were implemented in this investigation.** The only changes made were investigation documentation, the isolated Maestro probe, and CI workflow configuration needed to reuse the existing APKs and collect reliable evidence.

## 17. Correction and containment record — legacy workflow path filter

The first attempt to keep the diagnostic flow under `apps/android/e2e/maestro/` matched the legacy `android-emulator-e2e.yml` push path filter. This unintentionally started the old build-and-test workflow. The exact execution evidence is:

- [Run 46534706873](https://github.com/REMAREMA6/zero-deck/actions/runs/46534706873) was cancelled during the production Android build step. Its logs show Gradle configuration and dependency/library tasks had started (including library `assembleRelease` tasks), but cancellation occurred before the standalone production app APK was produced. Its uploaded artifact [15432759065](https://github.com/REMAREMA6/zero-deck/actions/runs/46534706873/artifacts/15432759065) is only a 632-byte emulator diagnostics log; it contains no APK.
- [Run 46535474997](https://github.com/REMAREMA6/zero-deck/actions/runs/46535474997) was cancelled during workspace dependency installation, before the Gradle/Android build steps.

**Correction to the earlier status update:** the first unintended run did begin Gradle dependency/library work; it was not stopped before Gradle started. It did not produce a new application APK. No new APK was used by any Maestro run.

Containment:
- The investigation Maestro probe is stored under `re/zerodek-product-re/2026-11-29/maestro/`, outside `apps/android/**`.
- The test-only workflow shares the legacy Android workflow's concurrency group and cancels in-progress conflicting runs.
- The final successful Maestro run used only the preserved APKs and produced no build output.
