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
