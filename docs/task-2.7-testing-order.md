# Task 2.7 Testing Order

## Decision

Task 2.7 investigation must proceed without building the Android application or starting an Android emulator until the final verification stage.

The Android emulator workflow is expensive: it performs native Android prebuilds, compiles separate production and E2E APKs, boots an emulator, installs the applications, and exercises native screens. These steps can take a substantial amount of time before runtime evidence is available.

## Investigation order

1. Run normal software checks first: unit tests, type checks, lint/format checks, and relevant API/integration tests that do not require an Android APK or emulator.
2. Investigate shared application logic used by Web and Android, including validation, state handling, API behaviour, permissions, security rules, and error handling.
3. Run Web runtime scenarios in a real browser and capture actual behaviour, screenshots, geometry, network activity, console output, and other relevant evidence.
4. Investigate Android-specific code and behaviour using tests and static/runtime techniques that do not require compiling or installing the native Android application.
5. For each confirmed defect, record reproduction steps and observed evidence, identify the cause, discuss the finding, make only justified fixes, and rerun fresh focused tests to prove recovery.
6. Keep a clear list of questions that cannot be settled without a native Android runtime.

## Deferred final stage

Only after the non-emulator investigation and fixes are complete should we:

- Prebuild and compile the Android application.
- Start the Android emulator.
- Install and exercise the native application.
- Capture Android device, activity, window, logcat, screenshot, and Maestro evidence.
- Diagnose any remaining defects that occur only in the Android runtime/environment.

## Guardrails

- Do not start the Android emulator or compile APKs during the investigation-first stage.
- Do not treat a passing shared-logic test as proof that native Android runtime behaviour is correct.
- Do not attribute a defect to Android merely because it was observed through Android; first determine whether shared logic is responsible.
- Do not make speculative production changes.
- Do not run the final comprehensive CI gate until the investigation and confirmed fixes are complete.
- Report actual test execution and evidence. Never describe a test as run when it was only inspected or configured.
