# Outcome 4.7 — Runtime evidence

**Date:** 2026-12-07  
**Outcome:** 4.7 — Scan-result and diagnostic data minimization  
**Runtime status:** Partial — shipped flow and test-engine plumbing observed; production engine unavailable; Android SAF defect open  
**Machine-readable summary:** [`checks.json`](checks.json)

## What was run

Two kinds of evidence were collected, kept separate:

1. **Shipped-flow runtime evidence** — the real Web and Android apps, plus the real test PDF,
   driven through the visible selection flow. No app code was changed for this evidence.
2. **Instrumented lifecycle evidence** — a temporary, env-gated, untracked test harness that
   called the real platform adapter and the real `runLocalFileAnalysis` with a clearly labelled
   test engine. It recorded only buffer length and zero/non-zero state.

The app has **no production analysis engine**. The test engine is not a product engine, and no
real scan is claimed.

## Runtime identity

| Item | Value |
|---|---|
| Repository | `REMAREMA6/zero-deck` |
| Main ref at capture | `d844a371aa5bfd4f0eaa659b5c2338b2186b942d` |
| Codespace HEAD | `30e629487afdb0715899c956043e066548995918` |
| Domain files | `packages/domain/src/{index,index.test,support-matrix,support-matrix.test}.ts` match main blobs `d82ffe16…`, `8e03f2de…`, `59cf39cf…`, `a74319c5…` |
| Web build | Next.js BUILD_ID `T-beQCJFlydhDAj_BvEkB` (sha256 `ad7ffdc5…`); clean build with the test route removed |
| Web browser | Chromium `HeadlessChrome/159.0.8154.6` via Playwright; codespace Linux |
| Android shipped APK | sha256 `bbee1f4b102609982ac01bce857190ad72722fad6b90a695a2ec704ba104c24f`; 78,181,171 bytes; `EXPO_PUBLIC_ZD_ANDROID_E2E=1` |
| Android harness APK | sha256 `920acdd880f82f0bfdf852e8d5382ec3ec70794d44140202b4b8f86fbfe4e8ea`; 78,185,531 bytes; `EXPO_PUBLIC_ZD_ANDROID_E2E=1 EXPO_PUBLIC_ZD_47_HARNESS=1` |
| Android device | Emulator `zd_e2e`, API 35 `google_apis`, x86_64; app UID 10209; Maestro 2.13.0 |
| App source after harness | `App.tsx` restored to sha256 `004f15795f693267aab69b2549b9602352584f46d0ca2584f950f830089d3fa8` |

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

The PDF itself is not committed. Its contents are not reproduced in this evidence. A synthetic
canary marker was searched in logs and storage; there were zero marker hits.

## Results

| Check | Result | Evidence |
|---|---|---|
| Web shipped flow: real PDF selected, metadata only, “Analysis unavailable” | **Pass** | [`web/runtime-evidence.json`](web/runtime-evidence.json), [`web/`](web/) screenshots |
| Web: no unintended scan persistence or upload | **Pass** — 15 requests, one `/api/session` shim, 0 unexpected API, 0 marker requests; localStorage/sessionStorage/IndexedDB/cookies empty before and after; 0 console/page errors | same |
| Android shipped flow: real PDF selected, no bytes read, “Analysis unavailable” / “Not performed” | **Pass, with visible defect** | [`android-shipped/run.txt`](android-shipped/run.txt), [`android-shipped/ui-selection.txt`](android-shipped/ui-selection.txt), screenshots |
| Android: no scan persistence or upload | **Pass** — app-data diff 0 lines, no PDF copy; 0 proxy HTTP requests; 0 app content/filename hits | [`android-shipped/data-diff.txt`](android-shipped/data-diff.txt), [`android-shipped/tinyproxy.log`](android-shipped/tinyproxy.log), [`android-shipped/app-logcat.txt`](android-shipped/app-logcat.txt) |
| Web lifecycle: success / forced failure / cancellation | **Pass** — buffer 6,487 bytes, zeroed true in all three; 0 API requests; 0 console | [`web-harness/lifecycle-evidence.json`](web-harness/lifecycle-evidence.json) |
| Android lifecycle: success / forced failure / cancellation | **Pass through a test-only wrapper** — buffer 6,487 bytes, zeroed true in all three; the real product classification was `not_evaluated` | [`android-harness/harness-logcat.txt`](android-harness/harness-logcat.txt) |

The Android lifecycle harness used a test-only `supportStatus: 'supported'` wrapper so the
orchestrator would read the bytes; the product’s own classification was `not_evaluated`. This is
not product behaviour and does not prove a real Android scan.

## Findings

1. **Android displays the SAF document ID, not the filename.** The system picker shows
   `zd-4.7-runtime-2026-12-07.pdf`; after selection the app shows
   `Selected: msf:1000000018` and `6487 bytes · application/pdf`.
   `File.pickFileAsync()` returns the MediaStore/SAF document ID as `name`; the app trusts it.
   Not fixed during runtime verification.
2. **A valid PDF is classified `not_evaluated` on Android.** The support matrix checks the file
   extension only. `msf:1000000018` has no extension, so the real PDF would be refused before
   bytes are read if an analysis engine were wired. The Android UI mapping also drops
   `supportStatus` and `readBytes`, and the shipped UI never invokes the orchestrator. The
   harness recorded `productSupportStatus: "not_evaluated"`. This affects 4.6 integration; it was
   not fixed. Owner decision required.
3. **No production engine.** All engine outcomes are from the labelled `zd47-test-engine`.
   Production-engine data handling and explanations remain unverified; 4.7 stays Partial.

## Diagnostic attribution

- The shipped Android run had **0** MediaProvider file-open lines and **0** app filename/content
  hits. The harness run had **4** MediaProvider lines for the test PDF path, UID 10095; these are
  platform SAF access logs, not app diagnostics. The extra lines are consistent with one direct
  read plus three orchestrator reads. See
  [`android-harness/platform-path-logcat.txt`](android-harness/platform-path-logcat.txt).
- One Maestro UI-hierarchy line in the full harness logcat reproduced synthetic PDF footer text.
  That is the test driver’s own dump, not an application log. It was excluded from this evidence;
  the app-PID log had **0** content hits. Full logcat and Maestro hierarchy artifacts are not
  committed for that reason.
- The shipped app log has no content, filename, token, password or authorization hits. The app
  itself does not log the selected path.

## Excluded / not committed

- The test PDF (contents not committed).
- Harness source (temporary, env-gated, untracked, per the plan).
- APK binaries (hashes recorded instead).
- Full logcat, `ui-selection` debug trees and Maestro hierarchy dumps that contain synthetic
  test-document text. Sanitized extracts and screenshots are included.

## Evidence map

- `web/` — shipped-flow JSON and 5 screenshots.
- `web-harness/` — lifecycle JSON and screenshot.
- `android-shipped/` — run log, UI hierarchy, screenshots, app data, proxy, app log.
- `android-harness/` — harness log, app log, platform-path log, screenshots, data, proxy,
  APK/app-source hashes.
- `apk-hashes.txt` — both APK hashes.
- `checks.json` — structured results, defects, blockers and limits.

## Verdict

Runtime verification was completed for the shipped flow and for the surrounding buffer-lifecycle
plumbing on Web and Android. No scan-content persistence, upload or sensitive diagnostic leak was
observed in the shipped flow. Outcome 4.7 remains **Partial**: there is no production engine, and
the Android SAF filename/support defect must be decided and fixed before a real Android scan can
work.
