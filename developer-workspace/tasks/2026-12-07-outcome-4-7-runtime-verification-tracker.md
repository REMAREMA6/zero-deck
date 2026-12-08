# Outcome 4.7 — Runtime verification tracker

**Started:** 2026-12-07  
**Completed:** 2026-12-07  
**Post-verification fix re-run:** 2026-12-07  
**Plan:** `developer-workspace/plans/2026-12-07-outcome-4-7-runtime-verification-plan.md`  
**Source under test:** codespace `30e629487afdb0715899c956043e066548995918` + domain files synced to main `d844a371aa5bfd4f0eaa659b5c2338b2186b942d`  
**Status legend:** Not started · In progress · Done · Blocked · Failed

> A check is marked Done only when its evidence exists at the path named here. No claim of a pass
> without evidence.

## Build identity

| Field | Value |
|---|---|
| Source commit (main) | `d844a371aa5bfd4f0eaa659b5c2338b2186b942d` |
| Codespace HEAD | `30e629487afdb0715899c956043e066548995918` |
| Domain blob sync | `index.ts d82ffe16…`, `index.test.ts 8e03f2de…`, `support-matrix.ts 59cf39cf…`, `support-matrix.test.ts a74319c5…` (all equal main) |
| Web build | Next.js `T-beQCJFlydhDAj_BvEkB`; BUILD_ID sha256 `ad7ffdc5…` |
| Android shipped APK | `bbee1f4b102609982ac01bce857190ad72722fad6b90a695a2ec704ba104c24f`; 78,181,171 bytes |
| Android harness APK | `920acdd880f82f0bfdf852e8d5382ec3ec70794d44140202b4b8f86fbfe4e8ea`; 78,185,531 bytes |
| App source after harness | `App.tsx` sha256 `004f15795f693267aab69b2549b9602352584f46d0ca2584f950f830089d3fa8` |
| Web runtime | Next.js build, Chromium `159.0.8154.6` via Playwright, Linux codespace |
| Android runtime | Emulator `zd_e2e`, API 35 `google_apis`, x86_64; Maestro 2.13.0; app UID 10209 |
| Engine | **None in product**; `zd47-test-engine` only in the test harness |

## Phase 0 — Sync and build identity

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R0.1 | Sync the four `packages/domain/src` files to main blobs | Done | all four hashes equal main at `d844a371`; see build identity |
| R0.2 | Record build identity | Done | commits, web BUILD_ID, APK hashes, App.tsx hash above |
| R0.3 | Free disk safely (move old build output/artifacts to `/tmp`) | Done | `/tmp/old-android-build`, `/tmp/old-e2e-artifacts`; no source deleted |
| R0.4 | Boot `zd_e2e` headless with KVM | Done | `sys.boot_completed=1`; `/dev/kvm` opened |

## Phase 1 — Test asset

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R1.1 | Create real-content, non-sensitive 3-page PDF with canary | Done | id `zd-4.7-runtime-2026-12-07`; 6,487 bytes; 3 pages |
| R1.2 | Upload PDF to codespace and Web fixture dir | Done | base64 over SSH; also `/sdcard/Download/` |
| R1.3 | Record id, pages, bytes, MIME, sha256 only | Done | sha256 `838a3c4abf8549ec314a34542b3167d5675c3156db49167397a5539bb92cf24b`; contents not in evidence |

## Phase 2 — Web runtime (shipped flow)

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R2.1 | Build domain/ui-screens/web; serve at 3100 | Done | clean build after removing test route; BUILD_ID `T-beQCJFlydhDAj_BvEkB` |
| R2.2 | Install Playwright Chromium | Done | HeadlessChrome `159.0.8154.6` |
| R2.3 | Drive `/security` with the real PDF (session shim disclosed) | Done | 5 screenshots; `/api/session` shim only |
| R2.4 | Capture all network requests; check no PDF/canary upload | Done | 15 requests; one `/api/session`; 0 unexpected; 0 marker |
| R2.5 | Snapshot localStorage/sessionStorage/IndexedDB before/after | Done | all empty; cookies 0; unchanged |
| R2.6 | Capture console/page errors and visible result | Done | 0 console, 0 page errors; “Failed: Could not decide” |
| R2.7 | Package Web evidence | Done | `developer-workspace/evidence/2026-12-07-4-7-runtime/web/` |

## Phase 3 — Android runtime (shipped flow)

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R3.1 | Rebuild E2E APK from synced source; record sha256 | Done | shipped APK `bbee1f4b…`; `EXPO_PUBLIC_ZD_ANDROID_E2E=1` |
| R3.2 | Install APK; push PDF to `/sdcard/Download/` | Done | app UID 10209; picker showed the PDF |
| R3.3 | Drive Scan file → Browse device → PDF → Continue | Done | Maestro rc 0; Recent view; exact PDF selected |
| R3.4 | Capture logcat for the flow | Done | app-PID log; 0 content hits; 0 app filename hits |
| R3.5 | Inspect app data dir before/after (names/sizes only) | Done | diff 0 lines; no PDF copy; only fonts/profile/prefs |
| R3.6 | Capture network (proxy); check canary/PDF bytes | Done | 0 proxy HTTP requests; 13 startup/shutdown notices; no payload |
| R3.7 | Package Android evidence | Done | `…/android-shipped/`; includes `ui-selection.xml`, `ui-selection.txt`, screenshots |

## Phase 4 — Instrumented lifecycle harness (test-only, untracked)

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R4.1 | Web harness route: real adapter + real orchestrator, labelled test engine | Done | `/runtime-check`, untracked; removed from clean shipped build |
| R4.2 | Web: success / forced failure / cancellation; buffer zero state | Done | 6,487 bytes; zeroed true in all three; 0 API; 0 console |
| R4.3 | Android harness build (`EXPO_PUBLIC_ZD_47_HARNESS=1`) | Done | harness APK `920acdd8…`; App.tsx restored |
| R4.4 | Android: success / forced failure / cancellation; buffer zero state | Done | 6,487 bytes; zeroed true; productSupportStatus `not_evaluated`; test wrapper disclosed |
| R4.5 | Confirm harness not committed/pushed | Done | harness source not in this commit; App.tsx hash restored; plan rule followed |

## Phase 5 — Evidence and status

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R5.1 | Sanitized evidence package + index | Done | `developer-workspace/evidence/2026-12-07-4-7-runtime/README.md`, `checks.json` |
| R5.2 | Honest report (passed / failed / unverified) | Done | `developer-workspace/reports/2026-12-07-outcome-4-7-runtime-verification-report.md` |
| R5.3 | 4.7 status decision with production-engine blocker | Done | initial tracker 4.7 row set to Partial; production engine retained; the Android SAF defect was later fixed in Phase 6 |
| R5.4 | Push tracker, report, evidence index to `main` | Done | evidence/report commit `e747cd6e0e82511ba1f93e16868b9815cf281df9`; this tracker bookkeeping follows |

## Phase 6 — Post-verification Android SAF filename/support fix (2026-12-07)

**Trigger:** Owner approved fixing D1/D2 after the runtime report and re-running Android.  
**Fix commit:** `43798d84fde46a7af8c25af3a765122c2f7f3a3d`.

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R6.1 | Replace URI-derived filename with provider display name and MIME metadata | Done | `expo-document-picker@58.0.5` `getDocumentAsync({copyToCacheDirectory: false})`; mapper in `apps/android/src/file-selection.ts` |
| R6.2 | Add extensionless MIME fallback; keep unknown extensions fail-closed | Done | `packages/domain/src/support-matrix.ts`; explicit `.exe` + PDF MIME stays `not_evaluated` |
| R6.3 | Add/rerun automated tests | Done | domain 62 (support matrix 34), Android 25, Web 25, UI 11; root typecheck clean; logs in fix evidence `tests/` |
| R6.4 | Rebuild shipped APK and re-run shipped flow | Done | APK `6e2965cb…`; Maestro rc 0; app shows `Selected: zd-4.7-runtime-2026-12-07.pdf`, 6,487 bytes/application/pdf |
| R6.5 | Capture UI, storage, network and diagnostics evidence | Done | UI hierarchy + screenshot; app-data diff 0; 0 app filename/content hits; no app-originated proxy; app UID absent from netstats |
| R6.6 | Re-run lifecycle harness with real product `supportStatus` | Done | APK `6236ab3f…`; `productSupportStatus: supported`; direct read 6,487; success/failure/cancel all 6,487 zeroed true |
| R6.7 | Restore product source; confirm no harness committed | Done | `App.tsx` restored to product `89bff24a…`; harness source not present |
| R6.8 | Package fix report/evidence; update 4.6 runtime note | Done | [fix report](../reports/2026-12-07-android-saf-fix-report.md), [fix evidence](../evidence/2026-12-07-android-saf-fix/README.md) |
| R6.9 | Push fix source, tests, docs and evidence | Done | pushed in `43798d8`; Core CI and lockfile refresh passed; Android Emulator E2E has no successful run in its history and was cancelled after its 60-minute limit; its failure cause is unobservable |

## Findings log

| # | Finding | Source | Impact |
|---|---|---|---|
| F1 | Shipped UI selects PDF but never reads bytes or calls `runLocalFileAnalysis` | web/Android source | Buffer lifecycle is unreachable from the product flow |
| F2 | No analysis engine wired; result is static “Analysis unavailable” / `could_not_decide` | source | Production-engine behaviour cannot be verified |
| F3 | Codespace was behind main at start | blob comparison | Resolved: all four domain files now equal main |
| F4 | No storage/fetch/analytics in the local path | code + tests | Observed: zero writes/requests on Web; zero proxy requests on Android |
| F5 | AVD/Playwright/disk setup gaps | codespace probe | Resolved: emulator booted; Chromium installed; disk freed |
| F6 | Android displays SAF document ID `msf:1000000018`, not the filename | shipped run + `ui-selection.xml` | **Fixed 2026-12-07 (Phase 6):** app displays the provider display name; UI hierarchy proves `Selected: zd-4.7-runtime-2026-12-07.pdf` |
| F7 | Valid PDF classified `not_evaluated` (extension-only matrix + SAF id) | harness + `support-matrix.ts` | **Fixed 2026-12-07 (Phase 6):** MIME fallback for extensionless names; harness reports real `productSupportStatus: supported` |
| F8 | Harness produced 4 MediaProvider SAF path logs (UID 10095) | harness logcat | Platform logs, not app diagnostics; consistent with 4 reads |
| F9 | One Maestro hierarchy line captured synthetic PDF footer text | harness full logcat | Test-driver artifact, not app; excluded from evidence; app logs had 0 content hits |

## Blockers

| # | Blocker | Status | Note |
|---|---|---|---|
| B1 | Production analysis engine not selected/wired | Open | Retained per handoff; prevents full Done |
| B2 | Android SAF picker automation previously flaky | Closed | Recent + `item_root` flow passed; Maestro rc 0 |
| B3 | Android filename/support defect (D1/D2) | Closed | Fixed and re-verified on 2026-12-07 in Phase 6; see fix report/evidence |
| B4 | Shipped UI never invokes the orchestrator | Known | Runtime buffer evidence is harness-only |

## Final disposition

**Partial.** Runtime evidence was collected for the shipped flow and for the test-engine buffer
lifecycle on Web and Android. No scan-content persistence, transmission or content-bearing
diagnostics were observed in the shipped flow. The Android SAF filename/support defect was fixed
and re-verified on 2026-12-07: the app displays the real filename, the real product support status
is `supported`, and the lifecycle harness no longer needs a test-only wrapper. The absence of a
production engine and the unwired shipped UI keep the outcome Partial. 4.6 remains Done; its
runtime integration note is resolved in the implementation tracker. See the
[fix report](../reports/2026-12-07-android-saf-fix-report.md) and
[fix evidence](../evidence/2026-12-07-android-saf-fix/README.md).
