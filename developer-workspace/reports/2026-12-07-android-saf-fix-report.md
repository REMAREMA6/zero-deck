# Android SAF filename/support fix report

**Date:** 2026-12-07  
**Repository:** `REMAREMA6/zero-deck`  
**Base:** `main` at `dd4ac22b0ae28bbafa9dc701b2f1b2031719eb74`  
**Fix commit:** `43798d84fde46a7af8c25af3a765122c2f7f3a3d`  
**Trigger:** Owner approved fixing D1/D2 from the
[Outcome 4.7 runtime verification report](2026-12-07-outcome-4-7-runtime-verification-report.md)
and re-running the Android flow.  
**Evidence:** [`developer-workspace/evidence/2026-12-07-android-saf-fix/`](../evidence/2026-12-07-android-saf-fix/README.md)  
**Machine-readable:** [`checks.json`](../evidence/2026-12-07-android-saf-fix/checks.json)

## Verdict

D1 and D2's classification failure are fixed and re-verified on Android with the real
PDF:

- The app now displays `Selected: zd-4.7-runtime-2026-12-07.pdf`, not
  `msf:1000000018`. The UI hierarchy, the Maestro assertion and the screenshot all
  show the real name.
- The product adapter now reports `productSupportStatus: "supported"` for the real
  PDF. The lifecycle harness no longer needs the test-only `supported` wrapper.
- The real PDF's bytes were read by the test harness, and the orchestrator buffer was
  6,487 bytes and zeroed after success, forced failure and mid-flight cancellation.
- The shipped flow still reads no file content, writes nothing to app data and makes
  no app-originated network request.

**Outcome 4.7 remains Partial.** No production analysis engine is wired, and the
shipped UI still does not invoke `runLocalFileAnalysis`. The `SelectedFileForScreen`
mapping remains metadata-only (name/size/type); carrying `supportStatus`/`readBytes`
into the screen is part of the production-engine integration, not this fix.

## Root causes

### D1 — document ID shown as filename

`apps/android/App.tsx` wired `File.pickFileAsync()` from `expo-file-system`. The
`File.name` getter derives a name from the URI. MediaStore returns
`content://com.android.providers.media.documents/document/msf%3A1000000018`, so the
app received `msf:1000000018` rather than the provider's display name.

### D2 — valid PDF classified `not_evaluated`

`packages/domain/src/support-matrix.ts` checked only the extension of the selected
name. The document ID has no extension, so a valid `application/pdf` selection was
`not_evaluated`. The adapter already received the provider MIME type; the matrix
ignored it.

## Change

### Android picker — provider display name

- Added `expo-document-picker@~58.0.5` to `apps/android`.
- `App.tsx` now calls:

  ```ts
  DocumentPicker.getDocumentAsync({
    type: '*/*',
    copyToCacheDirectory: false,
    multiple: false,
  })
  ```

  and maps `asset.name`, `asset.size`, `asset.mimeType` and `asset.uri` into the
  existing `AndroidPickedFileHandle` through the new tested
  `toAndroidPickedFileHandle` mapper.
- The handle still uses `new File(asset.uri)` for `exists` and `arrayBuffer()`.
  `copyToCacheDirectory: false` deliberately avoids copying the selected file into
  app cache; the harness proves `expo-file-system` can read the returned content URI
  on this device/provider.
- `apps/android/src/file-selection.ts` now owns the asset-to-handle mapping, so the
  URI cannot be used as the display name.

### Support matrix — MIME fallback for extensionless names

- `support-matrix.ts` now has one extension → MIME map. The extension list and MIME
  fallback cannot drift.
- The extension remains authoritative when present.
- A known MIME type is accepted **only when the name has no extension**.
- An explicit unknown extension (for example `.exe`) stays `not_evaluated`, even if
  the provider claims a supported MIME type. This preserves fail-closed behavior.
- MIME matching is case-insensitive and ignores parameters (`; charset=...`).
- `docs/file-support-matrix.md` documents the rule and the extensionless row.

### Files changed

- `apps/android/App.tsx`
- `apps/android/src/file-selection.ts`
- `apps/android/test/file-selection.test.ts`
- `apps/android/package.json`
- `pnpm-lock.yaml`
- `packages/domain/src/support-matrix.ts`
- `packages/domain/src/support-matrix.test.ts`
- `docs/file-support-matrix.md`
- `developer-workspace/...` brief, plan, tracker, report, evidence

## Verification

### Automated

| Check | Result |
|---|---|
| Domain tests | 62 passed; support matrix 34 |
| Android tests | 25 passed; file selection 11 |
| Web tests | 25 passed |
| UI-screens tests | 11 passed |
| Root typecheck | clean |
| Prettier on changed source | clean |

The domain tests include every supported MIME type for an extensionless name, MIME
case/parameter normalization, unknown extension + supported MIME refusal, unknown
MIME refusal, and the 25 MB cap under MIME fallback. The Android tests include the
display-name mapper and a real PDF classified `supported`.

### Android shipped flow

Build: `EXPO_PUBLIC_ZD_ANDROID_E2E=1`; APK SHA-256
`6e2965cb14a41516877de2a950c1d7a965b8034a34f4084c142a024b32586d50`.

Maestro rc 0. The flow asserted:

- the system picker shows `zd-4.7-runtime-2026-12-07.pdf`;
- the app shows `Selected: zd-4.7-runtime-2026-12-07.pdf`;
- the app shows `6487 bytes · application/pdf`;
- Continue reaches “Analysis unavailable” and the status screen shows “Not performed”.

`uiautomator dump` independently contains:

```text
Selected: zd-4.7-runtime-2026-12-07.pdf
6487 bytes · application/pdf
```

The completion message also states: “Selected zd-4.7-runtime-2026-12-07.pdf. No file
contents have been read.”

Other shipped-flow observations:

- App-data diff: **0 lines**; no PDF copy.
- App log: **0 filename hits**, **0 content-marker hits**.
- Proxy: one system RCS `CONNECT` (`rcs-acs-tmo-us.jibe.google.com:443`); the app UID
  `10209` is absent from the netstats app map. No app-originated request was observed.

### Test-only lifecycle harness

Build: shipped env plus `EXPO_PUBLIC_ZD_47_HARNESS=1`; APK SHA-256
`6236ab3f58d06dd1a296d9bfa8e5081b0da03a17f82aef8e1af0279836b5ed83`. The harness
source was removed and `App.tsx` restored before the source was committed.

The harness used the real `selected.supportStatus` (no `supported` wrapper):

```json
{"mode":"success","productSupportStatus":"supported","directReadOk":true,"directReadLength":6487,"lifecycle":"completed","outcome":"no_known_threat_found","engineId":"zd47-test-engine","bufferLength":6487,"zeroed":true}
{"mode":"forced_failure","productSupportStatus":"supported","directReadOk":true,"directReadLength":6487,"lifecycle":"failed","outcome":"could_not_decide","engineId":null,"bufferLength":6487,"zeroed":true}
{"mode":"cancellation","productSupportStatus":"supported","directReadOk":true,"directReadLength":6487,"lifecycle":"cancelled","outcome":"could_not_decide","engineId":null,"bufferLength":6487,"zeroed":true}
```

- `directReadOk: true`, length 6,487: the DocumentPicker content URI is readable with
  `copyToCacheDirectory: false` on this device/provider.
- Product support status is `supported`.
- Success, forced failure and cancellation all captured the 6,487-byte buffer and
  zeroed it.
- App-data diff: **0 lines**.
- App log: **0 filename hits**. Four system MediaProvider `Open` lines
  (UID 10095) are consistent with one direct read plus three lifecycle reads; they
  are platform logs, not app diagnostics.
- Proxy: one system Google-services `CONNECT` (`android.googleapis.com:443`); the app
  UID is absent from the netstats app map.

## CI status (post-push)

- **Core CI:** run `47821532208`, success (formatting, typecheck, unit tests,
  PostgreSQL integration tests, build).
- **Refresh UI Dependency Lockfile:** run `47821532068`, success.
- **Android Emulator E2E:** run `47821531993`, **cancelled**. The job hit its
  60-minute limit after step 14 (`Boot Android emulator and exercise native
  app/screens`) failed; the diagnostics step then hung. No logs or artifacts were
  produced. The workflow has no successful run in its listed history (2026-12-01
  to 2026-12-07), so it has never been a green gate; the failure cause is
  unobservable without logs/artifacts, and it is not evidence for this fix.
  The workflow was not changed. Local emulator evidence above is the runtime
  verification.

## Limits

- **No production engine.** The successful harness outcome is from the labelled
  `zd47-test-engine`; no real scan is claimed. 4.7 stays Partial.
- **No engine wiring.** The shipped UI still does not pass `supportStatus` or
  `readBytes` to an engine. The screen mapping is metadata-only. That remains the
  production-engine integration task.
- **Harness is test-only.** It is not committed and is not product behavior.
- **Android only re-run.** Web runtime was not re-run; the domain change is covered by
  domain and Web unit tests/typecheck.
- **Provider coverage.** The read path was verified with the MediaStore/Recent
  provider on the emulator. Other content providers were not tested.
- **Network evidence is proxy/netstats-based.** Direct sockets or DoH could bypass the
  proxy; the app code contains no fetch and app UID netstats show no traffic.
- **Memory erasure is best-effort.** Zero-fill is not forensic erasure and does not
  control engine-owned copies.

## Status

- **D1:** fixed and verified.
- **D2 classification:** fixed and verified (`supported`).
- **D2 UI mapping:** unchanged; metadata-only screen remains, tied to the missing
  production engine.
- **Outcome 4.7:** **Partial** — production engine still unavailable.
