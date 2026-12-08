# Outcome 4.7 — Runtime verification report

**Date:** 2026-12-07  
**Repository:** `REMAREMA6/zero-deck`  
**Runtime status:** **Partial** — shipped flow and test-engine plumbing observed; no production engine; D1/D2 fixed and re-verified after this report (see fix addendum)  
**Evidence index:** [`developer-workspace/evidence/2026-12-07-4-7-runtime/`](../evidence/2026-12-07-4-7-runtime/README.md)  
**Machine-readable results:** [`checks.json`](../evidence/2026-12-07-4-7-runtime/checks.json)  
**Handoff:** [2026-12-07-outcome-4-7-runtime-verification-handoff.md](2026-12-07-outcome-4-7-runtime-verification-handoff.md)  
**Fix report:** [2026-12-07-android-saf-fix-report.md](2026-12-07-android-saf-fix-report.md)

> **Fix addendum (2026-12-07):** After this report, the owner approved fixing the
> Android filename/support defect. D1 is fixed (the app displays the provider
> display name) and D2's classification failure is fixed (the real PDF is
> `supported`; extensionless names can use a known MIME fallback). The Android
> shipped flow and the test-only lifecycle harness were re-run; see the
> [fix report](2026-12-07-android-saf-fix-report.md) and
> [fix evidence](../evidence/2026-12-07-android-saf-fix/README.md). The body below
> records the state at the time of the original capture; its statements that the
> SAF defect is open and that the harness required a `supported` wrapper are
> superseded. Outcome 4.7 remains **Partial** because no production engine is wired.


## Verdict

The real Web and Android apps were launched, the real test PDF was selected through the visible
flow, and network, storage and diagnostics were observed. The surrounding buffer-lifecycle
plumbing was exercised with a clearly labelled test engine through the real platform adapters and
the real `runLocalFileAnalysis`.

- **Shipped Web flow:** pass. The PDF was selected; the app showed “Analysis unavailable” and
  `Failed: Could not decide`; there were zero unexpected API requests, zero storage writes, zero
  console messages and zero page errors.
- **Shipped Android flow:** pass for what the shipped app does, with a **visible defect**. The PDF
  was selected and no bytes were read; app data was unchanged and the proxy saw zero requests.
  However, the app displays `Selected: msf:1000000018` instead of the filename. The real PDF is
  also classified `not_evaluated` by the extension-only support matrix, so if an engine were wired
  the orchestrator would refuse it.
- **Web lifecycle harness:** pass. Success, forced failure and mid-flight cancellation all ended
  with the exact 6,487-byte orchestrator buffer zeroed.
- **Android lifecycle harness:** pass through a test-only `supportStatus: 'supported'` wrapper. The
  real product classification was `not_evaluated`; the wrapper was required to reach the
  orchestrator. This is not product behaviour.
- **Production engine:** none. No real scan is claimed. Production-engine data handling remains
  unverified.

Outcome 4.7 therefore remains **Partial**. The handoff completion gate requires
production-engine-specific behaviour; that is still unavailable.

## Runtime identity

| Item | Value |
|---|---|
| Main ref at capture | `d844a371aa5bfd4f0eaa659b5c2338b2186b942d` |
| Codespace HEAD | `30e629487afdb0715899c956043e066548995918` |
| Domain sync | `packages/domain/src/{index,index.test,support-matrix,support-matrix.test}.ts` match main blobs `d82ffe16…`, `8e03f2de…`, `59cf39cf…`, `a74319c5…` |
| Web build | Next.js `T-beQCJFlydhDAj_BvEkB` (sha256 `ad7ffdc5…`); clean build after removing the test-only route |
| Web runtime | Chromium `HeadlessChrome/159.0.8154.6` via Playwright, Linux codespace, `127.0.0.1:3100` |
| Android shipped APK | `bbee1f4b102609982ac01bce857190ad72722fad6b90a695a2ec704ba104c24f` (78,181,171 bytes) |
| Android harness APK | `920acdd880f82f0bfdf852e8d5382ec3ec70794d44140202b4b8f86fbfe4e8ea` (78,185,531 bytes) |
| Android runtime | Emulator `zd_e2e`, API 35 `google_apis`, x86_64; release build; Maestro 2.13.0; app UID 10209 |
| App source after harness | `App.tsx` restored to sha256 `004f15795f693267aab69b2549b9602352584f46d0ca2584f950f830089d3fa8` |
| Engine | **None in product**; `zd47-test-engine` is a labelled test engine only |

The shipped and harness Android builds are separate APKs. The harness APK contains the temporary
`EXPO_PUBLIC_ZD_47_HARNESS=1` code; `App.tsx` was restored afterwards. The harness source was not
committed, per the plan.

## Test asset

| Field | Value |
|---|---|
| Identifier | `zd-4.7-runtime-2026-12-07` |
| File name | `zd-4.7-runtime-2026-12-07.pdf` |
| Pages | 3 |
| Size | 6,487 bytes |
| MIME | `application/pdf` |
| sha256 | `838a3c4abf8549ec314a34542b3167d5675c3156db49167397a5539bb92cf24b` |
| Sensitivity | Synthetic, non-sensitive; no personal data or secrets |

The PDF is not committed; its contents are not reproduced in this report. A synthetic canary
marker was searched in logs and storage; zero hits were found. The asset is in the codespace under
`runtime-verification/` (untracked), not in the repository.

## Shipped Web flow — pass

`/security` was driven with the real PDF. Only `GET /api/session` was stubbed with a test profile;
the file-selection flow itself was unmocked.

| Check | Result |
|---|---|
| PDF selected with correct name and size | Pass |
| Continue reaches “Analysis unavailable” | Pass |
| Result shows `Failed: Could not decide` and the generic explanation | Pass |
| Unexpected API requests | 0 (15 requests total; one `/api/session` shim) |
| Marker-bearing requests / console / page errors | 0 / 0 / 0 |
| localStorage / sessionStorage / IndexedDB / cookies before and after | empty / empty / empty / 0; unchanged |
| Console messages / page errors | 0 / 0 |

Evidence: [`web/runtime-evidence.json`](../evidence/2026-12-07-4-7-runtime/web/runtime-evidence.json)
and screenshots `web/01-dashboard.png` … `web/05-result.png`.

## Shipped Android flow — pass with visible defect

The release APK was exercised on the emulator. The system picker showed the exact PDF filename;
the app then showed:

```
Selected msf:1000000018. No file contents have been read.
Selected: msf:1000000018
6487 bytes · application/pdf
```

Continuing produced “Analysis unavailable”, “no scan was started”, and an “Analysis status” result
of “Not performed”.

| Check | Result |
|---|---|
| PDF selected via SAF | Pass — picker showed `zd-4.7-runtime-2026-12-07.pdf` |
| Size / MIME | 6,487 bytes / `application/pdf` |
| File contents read by shipped flow | No — UI says so; no MediaProvider read lines; app data unchanged |
| Visible filename | **Fail** — app shows `msf:1000000018` |
| App-data diff before/after | 0 lines; no PDF copy; only fonts, `profileInstalled` and Expo prefs |
| Proxy HTTP requests | 0 (tinyproxy startup/shutdown notices only) |
| App content / filename hits in app-PID log | 0 / 0 |
| Maestro result | `maestro_rc=0` |

Evidence: [`android-shipped/`](../evidence/2026-12-07-4-7-runtime/android-shipped/), especially
`run.txt`, `ui-selection.txt`, `ui-selection.xml`, `02-pdf-selected.png`,
`03-analysis-unavailable.png`, `04-result.png`, `data-diff.txt`, `tinyproxy.log` and
`app-logcat.txt`.

### Defect D1 — Android displays the SAF document ID

- The picker shows the filename; after selection the app displays `msf:1000000018`.
- `expo-file-system` `File.pickFileAsync()` returns a `File` whose `name` is the MediaStore/SAF
  document ID. `apps/android/src/file-selection.ts` and `App.tsx` trust `handle.name`.
- Impact: the user cannot confirm which file was selected, and the extension is lost downstream.
- **Not fixed** during runtime verification. Owner decision required.

### Defect D2 — valid PDF is classified `not_evaluated` on Android

- `evaluateFileSupport()` checks the filename extension only and ignores MIME.
  `msf:1000000018` has no extension, so the real PDF is `not_evaluated` even though its declared
  MIME is `application/pdf` and its size is within the 25 MB cap.
- The Android `browseFile` mapping passes only `name`, `sizeBytes` and `declaredType` to the UI; it
  drops `supportStatus` and `readBytes`. The shipped UI never invokes the orchestrator, so the
  failure is latent today. If an engine were wired, `runLocalFileAnalysis` would refuse the file.
- The harness recorded `productSupportStatus: "not_evaluated"` for the real PDF. This is confirmed
  by the source path, not inferred from the UI.
- Impact: the Android file-analysis path cannot accept a valid PDF as currently integrated. This
  also affects the 4.6 support-matrix integration; 4.6’s automated tests do not cover SAF document
  IDs.
- **Not fixed.** Owner decision required; 4.6 status was not changed unilaterally.

## Web lifecycle harness — pass (test-only)

A temporary untracked `/runtime-check` route used the real Web adapter, the real
`runLocalFileAnalysis`, and the labelled test engine. It recorded only buffer length and zero
state; no file content was logged or stored.

| Mode | Lifecycle | Outcome | Engine ID | Buffer length | Zeroed |
|---|---|---|---|---|---|
| Success | `completed` | `no_known_threat_found` | `zd47-test-engine` | 6,487 | true |
| Forced failure | `failed` | `could_not_decide` | null | 6,487 | true |
| Cancellation (mid-flight) | `cancelled` | `could_not_decide` | null | 6,487 | true |

Network: page assets only; zero API requests. Console: 0. The route was removed before the clean
shipped Web build and its evidence run.

Evidence: [`web-harness/lifecycle-evidence.json`](../evidence/2026-12-07-4-7-runtime/web-harness/lifecycle-evidence.json)
and `web-harness/lifecycle.png`.

## Android lifecycle harness — pass through test-only wrapper

The temporary env-gated harness ran after the real SAF selection. It used the real Android adapter
and the real orchestrator. The product classification was `not_evaluated`; to reach the
orchestrator the harness wrapped the same real `readBytes()` source with
`supportStatus: 'supported'`. This is a test-only bypass, not product behaviour.

| Check | Result |
|---|---|
| Direct read through real adapter | 6,487 bytes |
| Product support status | `not_evaluated` |
| Wrapper support status used for lifecycle | `supported` |
| Success | `completed`, `no_known_threat_found`, `zd47-test-engine`, buffer 6,487, zeroed true |
| Forced failure | `failed`, `could_not_decide`, engine null, buffer 6,487, zeroed true |
| Cancellation (mid-flight) | `cancelled`, `could_not_decide`, engine null, buffer 6,487, zeroed true |
| App-data diff | 0 lines |
| Proxy HTTP requests | 0 |
| App content hits | 0 |

Evidence: [`android-harness/harness-logcat.txt`](../evidence/2026-12-07-4-7-runtime/android-harness/harness-logcat.txt),
`app-logcat.txt`, `platform-path-logcat.txt`, `data-diff.txt`, `tinyproxy.log`, and screenshots.

## Diagnostic attribution

- **Shipped Android run:** 0 MediaProvider file-open lines; 0 app content/filename hits. This is
  consistent with the UI statement that no file contents were read.
- **Harness run:** 4 MediaProvider lines for the test PDF path, UID 10095. These are platform SAF
  access logs caused by the one direct read plus three orchestrator reads; they are not app
  diagnostics. The app-PID log has 0 content/filename hits.
- **Excluded:** one Maestro UI-hierarchy line in the full harness logcat reproduced synthetic PDF
  footer text. That is the test driver’s dump, not the app. It was excluded; full logcat and
  Maestro hierarchy dumps are not committed. The app logs had 0 content hits.
- The app does not log the selected path. No token, password, authorization or secret string was
  found in the app-PID logs.

## What remains unverified / limits

- **Production engine behaviour.** No production engine exists in the running app. Successful
  engine explanations, engine-owned copies, and production data handling are unverified.
- **Android real-device behaviour.** The run used an emulator, not a physical device.
- **Network completeness.** Android evidence is proxy-based. Direct sockets or DoH could bypass
  the proxy; the app code contains no `fetch`, and the harness made no network calls.
- **Web auth.** The Web session was an `/api/session` test shim; the file flow was real.
- **Memory erasure.** Typed-array zero-fill is best-effort in a managed runtime. It is not
  forensic erasure, and an engine can keep independent copies.
- **Shipped UI.** It never invokes the orchestrator, so the buffer lifecycle is only observable
  through the harness.
- **Android support bypass.** The lifecycle harness had to bypass the product’s `not_evaluated`
  classification; the product path itself never reached the engine.

## Deviations / corrections

- The Android picker flow used the picker’s **Recent** view rather than **Downloads**; the exact
  PDF was visible and selected. This is a test-path change only.
- Cancellation was **mid-flight**, not pre-start: the test engine received the buffer and the
  signal was aborted while it held the buffer. This is a stronger buffer-clearing check than
  pre-start cancellation.
- The first Web run carried a stale build label (`5bb5d89`). It was discarded; the shipped Web
  flow was rerun at `2026-12-07T11:14:09.446Z` with the correct identity on a clean build. The
  evidence includes the corrected result.
- The Android shipped evidence was captured after the harness evidence, using the separately
  preserved shipped APK. The two APKs and hashes are distinct.

## Reproduction notes

- **Web shipped:** build `@zerodeck/contracts`, `@zerodeck/domain`, `@zerodeck/web`; serve at
  `127.0.0.1:3100`; run the untracked Playwright spec with
  `ZD_BUILD_ID="codespace@30e6294 + domain-synced from main@d844a371; web-build-2026-12-07"`.
  The spec stubs `/api/session` only.
- **Android shipped:** build with `EXPO_PUBLIC_ZD_ANDROID_E2E=1 ./gradlew assembleRelease
  --no-daemon`; install; push the PDF to `/sdcard/Download/`; run the Maestro flow
  Scan file → Browse device → Recent → PDF → Continue. Capture logcat, app data and proxy.
- **Android harness:** same build plus `EXPO_PUBLIC_ZD_47_HARNESS=1`; select the PDF; the harness
  logs `ZD47_HARNESS` JSON with length/booleans only. Restore `App.tsx` afterwards. The harness
  source is intentionally not committed.

## Status decision

Outcome 4.7 remains **Partial**:

- the real running flow was demonstrated on Web and Android;
- the working-buffer lifecycle was observed for success, failure and cancellation;
- the shipped flow showed no unintended scan-content retention, transmission or content-bearing
  diagnostics;
- **but** no production engine is available, and
- **and** the Android SAF filename/support defect prevents a real Android analysis path.

The data-minimization boundary is runtime-verified for the surrounding plumbing. The
production-engine portion and the Android integration defect stay open. 4.6 is not marked changed
here; its runtime integration finding is recorded for owner review in this report and in
[`checks.json`](../evidence/2026-12-07-4-7-runtime/checks.json).
