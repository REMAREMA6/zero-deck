# Android SAF filename/support fix — evidence (2026-12-07)

This package supports the fix for D1 and D2 from the Outcome 4.7 runtime
verification:

- **D1:** Android showed the SAF document ID (`msf:1000000018`) instead of the
  selected filename.
- **D2:** The extension-only support matrix classified the valid PDF
  `not_evaluated`; the adapter could not recover from an extensionless provider
  name.

The fix is **not** a production analysis engine. Outcome 4.7 remains **Partial**.

**Published commit:** `43798d84fde46a7af8c25af3a765122c2f7f3a3d`.

## What changed

- `apps/android/App.tsx` now uses `expo-document-picker` 58.0.5
  (`getDocumentAsync({ type: '*/*', copyToCacheDirectory: false })`) and maps the
  provider's `name`, `size` and `mimeType` into the existing
  `AndroidPickedFileHandle`. It no longer derives the name from `File.uri`.
- `packages/domain/src/support-matrix.ts` accepts a known MIME type as a fallback
  **only** when the selected name has no extension. An explicit unknown extension
  (for example `.exe`) still returns `not_evaluated`.
- `apps/android/src/file-selection.ts` has a tested mapper from the picker asset to
  the adapter handle, so the URI cannot become the display name.
- `docs/file-support-matrix.md` documents the MIME fallback and fail-closed rule.

## Verification summary

| Check | Result | Evidence |
|---|---|---|
| Domain tests | 62 passed (support matrix 34) | `tests/domain-test.log` |
| Android tests | 25 passed | `tests/android-test.log` |
| Web tests | 25 passed | `tests/web-test.log` |
| UI screens tests | 11 passed | `tests/ui-screens-test.log` |
| Typecheck | root clean | `tests/root-typecheck.log` |
| Shipped Android flow | Maestro rc 0; real filename asserted and present in UI hierarchy | `android-shipped/run.txt`, `ui-selection.txt`, `screenshots/02-pdf-selected.png` |
| Shipped app data | diff 0; no PDF copy | `android-shipped/data-diff.txt` |
| Shipped app diagnostics | 0 filename hits, 0 content-marker hits | `android-shipped/leak-*.txt` |
| Shipped network | no app-originated proxy request; app UID absent from netstats map | `android-shipped/proxy-requests.txt`, `tinyproxy.log`, `netstats-*.txt` |
| Harness support status | `productSupportStatus: "supported"` (no wrapper) | `android-harness/harness-records.txt` |
| Harness buffer lifecycle | success/failure/cancellation: 6,487 bytes, zeroed true | `android-harness/harness-records.txt` |
| Harness direct read | 6,487 bytes read from the DocumentPicker URI | `android-harness/harness-records.txt` |
| Harness app data | diff 0 | `android-harness/data-diff.txt` |

## Build identity

- Base source: `main` at `dd4ac22b0ae28bbafa9dc701b2f1b2031719eb74`.
- Shipped APK: `6e2965cb14a41516877de2a950c1d7a965b8034a34f4084c142a024b32586d50`.
- Harness APK: `6236ab3f58d06dd1a296d9bfa8e5081b0da03a17f82aef8e1af0279836b5ed83`.
- Device: `emulator-5554` (`zd_e2e`), API 35, x86_64; app UID 10209.
- Test PDF: `zd-4.7-runtime-2026-12-07.pdf`, 6,487 bytes, SHA-256
  `838a3c4abf8549ec314a34542b3167d5675c3156db49167397a5539bb92cf24b`.
- `expo-document-picker` 58.0.5; Expo 58.0.26; React Native 0.88.0.

See `build/build-identity.txt` and `build/source-sha256.txt`. The APK was built from the
same `App.tsx`/`support-matrix.ts`/`file-selection.ts` code. Afterwards, `package.json`
dependency ordering and docs wording were normalized for the commit; the dependency set
and `expo-document-picker` version are unchanged. `source-sha256.txt` records the final
committed source.

## CI status (post-push)

- **ZeroDeck Core CI:** run `47821532208`, success.
- **Refresh UI Dependency Lockfile:** run `47821532068`, success.
- **ZeroDeck Android Emulator E2E:** run `47821531993`, **cancelled**. The job hit
  its 60-minute limit after step 14 (`Boot Android emulator and exercise native
  app/screens`) failed; the unconditional diagnostics step then hung. No logs or
  artifacts were produced. The workflow has no successful run in its listed
  history (2026-12-01 to 2026-12-07), so it has never been a green gate; the failure cause is
  unobservable without logs/artifacts, and it is not used as verification for this fix. The workflow was not changed.

See `build/ci-runs.txt` for run IDs and history.

## Attribution and limits

- The harness is a **test-only**, env-gated code path
  (`EXPO_PUBLIC_ZD_47_HARNESS=1`). It was removed before the source was restored;
  no harness source is in this package or the commit.
- The harness used the real product `supportStatus` and read the real PDF. The
  `zd47-test-engine` is labelled and is not a product engine.
- The harness has four MediaProvider `Open` lines from UID 10095 (system media
  provider), consistent with one direct read plus three lifecycle reads. The app
  log has no filename content; only the system MediaProvider logged the path.
- The shipped flow's proxy log contains one system RCS `CONNECT`; the app UID
  10209 is not present in the netstats app map. The harness proxy contains one
  system Google-services `CONNECT`; the app UID is likewise absent. These are not
  app-originated requests.
- `copyToCacheDirectory: false` was used deliberately to avoid copying the
  selected file into app cache. The harness proves `expo-file-system` can read the
  returned content URI on this device/provider. Other providers were not tested.
- Web was not re-run at runtime; the domain change is covered by domain and Web
  unit tests and typecheck. No Web UI behavior was intentionally changed.
- The shipped UI still does not surface `supportStatus` or invoke
  `runLocalFileAnalysis`; that is the outstanding production-engine work. The
  `SelectedFileForScreen` mapping therefore still carries only name/size/type.
- Outcome 4.7 remains **Partial** because no production engine is wired.
