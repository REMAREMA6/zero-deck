# Plan — Android SAF filename/support defect fix

**Task:** Fix D1 (SAF document ID shown as filename) and D2 (valid PDF classified
`not_evaluated`) from the Outcome 4.7 runtime verification, then re-run the Android
shipped flow.

## Current state (verified before change)

- `apps/android/App.tsx` wires `File.pickFileAsync()` from `expo-file-system`.
  `File.name` is derived from the content URI; MediaStore returns
  `content://…/document/msf%3A1000000018`, so the UI shows `msf:1000000018`.
- `packages/domain/src/support-matrix.ts` checks only `name`'s extension.
  `msf:1000000018` has none, so the PDF is `not_evaluated`.
- `apps/android/src/file-selection.ts` already receives `name`, `size`, `type`,
  `uri`, `exists` and `arrayBuffer()`; the defect is in what the picker supplies.
- `expo-document-picker` is not installed; Expo SDK 58's compatible package is
  `~58.0.5`. The app's Android project uses Expo autolinking, so no prebuild is
  expected.

## Smallest change

### 1. Android picker: use the provider display name

- Add `expo-document-picker@~58.0.5` to `apps/android`.
- Replace the `File.pickFileAsync()` wiring with
  `DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: false,
  multiple: false })`.
- Map `asset.name`, `asset.size`, `asset.mimeType`, `asset.uri` into the existing
  `AndroidPickedFileHandle`; use `new File(asset.uri)` only for `exists` and
  `arrayBuffer()`.
- Keep `copyToCacheDirectory: false` so selecting a file does not copy it into app
  cache. If the File read fails at runtime, stop and report rather than silently
  switching to a cache copy.

### 2. Support matrix: MIME fallback only for an extensionless name

- Add a single extension → MIME map so the extension list and MIME list cannot drift.
- If the name has a supported extension, keep current behavior (extension primary).
- If the name has **no extension**, accept a known MIME type reported by the provider.
- If the name has an **unknown extension**, keep `not_evaluated` even when the MIME
  claims a supported type. This preserves fail-closed behavior.
- Normalize MIME case and strip parameters.

### 3. Tests

- Domain: all supported MIME types accepted for an extensionless name; MIME case and
  parameters; unknown extension + supported MIME remains `not_evaluated`; no extension
  + unknown MIME remains `not_evaluated`; size cap still applies.
- Android: the picker-to-handle mapper preserves the display name and MIME; adapter
  reports a `.pdf` as `supported`; existing cancellation/unavailable/unreadable/
  changed-size tests remain green.

### 4. Runtime verification

- Rebuild `@zerodeck/domain`, run domain and Android tests, typecheck.
- Build the Android E2E APK, install it on `zd_e2e`, and run the existing Maestro
  shipped flow against the real PDF.
- Add an assertion for the real display name
  `zd-4.7-runtime-2026-12-07.pdf`, not only size/MIME.
- Capture the same evidence classes as the original run: UI hierarchy, screenshots,
  app-data diff, proxy requests, app logcat, APK hash.
- Rebuild the test-only lifecycle harness with the real product `supportStatus`
  (no `supported` wrapper) and record success/failure/cancellation if the harness
  source is still available; otherwise state plainly that it was not re-run.
- Restore `App.tsx` to the product version and confirm no harness source is committed.

## Verification commands

- `pnpm --filter @zerodeck/domain test`
- `pnpm --filter @zerodeck/domain build`
- `pnpm --filter @zerodeck/android test`
- `pnpm --filter @zerodeck/android typecheck`
- `pnpm --filter @zerodeck/contracts build`
- Android Gradle release build with `EXPO_PUBLIC_ZD_ANDROID_E2E=1`
- Maestro flow on the real PDF

## Status rule

4.7 stays **Partial**: a production engine is still absent. The fix removes D1/D2
from the blockers but does not satisfy the full Done contract.

## Result (2026-12-07)

Verified. The Android picker now uses the provider display name and MIME metadata; the app shows
`Selected: zd-4.7-runtime-2026-12-07.pdf`. The support matrix accepts extensionless names only when
a known MIME type is reported and keeps explicit unknown extensions fail-closed. Tests: domain 62,
Android 25, Web 25, UI 11; root typecheck clean. Shipped APK `6e2965cb…`; harness APK `6236ab3f…`.
The harness used the real product `productSupportStatus: supported` and left the 6,487-byte buffer
zeroed across success, forced failure and cancellation. Published in commit `43798d8`. Outcome 4.7 remains Partial because no
production engine is wired; the screen mapping remains metadata-only. See the
[fix report](../reports/2026-12-07-android-saf-fix-report.md) and
[evidence](../evidence/2026-12-07-android-saf-fix/README.md).
