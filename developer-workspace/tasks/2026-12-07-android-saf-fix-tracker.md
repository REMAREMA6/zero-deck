# Android SAF filename/support fix — tracker

**Started:** 2026-12-07
**Plan:** `developer-workspace/plans/2026-12-07-android-saf-fix-plan.md`
**Status:** Verified and pushed

## Tasks

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| F0.1 | Record current defect state and plan | Done | brief + plan written |
| F1.1 | Add compatible `expo-document-picker` | Done | `expo-document-picker@~58.0.5` installed; `pnpm-lock.yaml` updated |
| F1.2 | Map provider display name/MIME into Android handle | Done | `asset.name`/`size`/`mimeType` mapped by `toAndroidPickedFileHandle`; `copyToCacheDirectory: false` |
| F2.1 | Add MIME fallback for extensionless names | Done | MIME fallback only for extensionless names; explicit unknown extension stays fail-closed |
| F2.2 | Add domain tests | Done | support matrix 34 tests; domain 62 total; MIME case/parameters, conflict, size cap |
| F2.3 | Add Android mapper/adapter tests | Done | Android 25 tests; provider display name + PDF supported + extensionless MIME fallback |
| F3.1 | Run domain tests/build/typecheck | Done | domain test/build pass; root typecheck clean |
| F3.2 | Run Android tests/typecheck | Done | Android tests 25 pass; Android typecheck clean |
| F4.1 | Rebuild Android E2E APK; record hash | Done | shipped APK `6e2965cb…`; harness APK `6236ab3f…` |
| F4.2 | Run shipped Maestro flow with real PDF; assert real name | Done | Maestro rc 0; `Selected: zd-4.7-runtime-2026-12-07.pdf`; UI hierarchy confirms |
| F4.3 | Capture no-read/storage/network/logcat evidence | Done | app-data diff 0; app filename/content hits 0; no app-originated proxy; app UID absent from netstats |
| F4.4 | Re-run lifecycle harness with real supportStatus (if source available) | Done | real `productSupportStatus: supported`; direct read 6,487; success/failure/cancel zeroed true |
| F4.5 | Restore App.tsx; confirm harness not committed | Done | product `App.tsx` restored to `89bff24a…`; no harness source in repo |
| F5.1 | Write honest fix report and evidence index | Done | fix report + `evidence/2026-12-07-android-saf-fix/` + `checks.json` |
| F5.2 | Update implementation tracker, 4.7 runtime tracker, 4.6 note | Done | implementation tracker 4.1/4.6/4.7, runtime tracker Phase 6/F6/F7/B3, 4.6 runtime note; 4.7 stays Partial |
| F5.3 | Push source fix, tests, docs and evidence | Done | pushed in `43798d8`; Core CI and lockfile refresh pass; Android Emulator E2E has no successful run and was cancelled after timeout; its failure cause is unobservable |

## Findings

| # | Finding | Impact |
|---|---|---|
| F0 | `File.pickFileAsync` derives `name` from the URI, so MediaStore gives a document ID | D1 root cause |
| F1 | `evaluateFileSupport` only checks the extension | D2 root cause |
| F2 | `expo-document-picker` reports `OpenableColumns.DISPLAY_NAME` and MIME | fix path |
| F3 | `copyToCacheDirectory: false` content URI was readable by `expo-file-system` | directRead 6,487 bytes on emulator/MediaStore; no cache copy |
| F4 | MIME fallback makes an extensionless PDF `supported`; explicit `.exe` stays refused | fail-closed behavior preserved |
| F5 | App-data diff remained 0 after the picker change | selection still metadata-only; no cache copy |

## Blockers

| # | Blocker | Status |
|---|---|---|
| B1 | Production analysis engine absent | Open; 4.7 stays Partial |
| B2 | Android SAF picker automation historically flaky | Closed; same Recent + item_root flow passed again, Maestro rc 0 |
