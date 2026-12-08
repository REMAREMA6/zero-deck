# Outcome 4.7 — Runtime verification plan

**Date:** 2026-12-07
**Repository:** `REMAREMA6/zero-deck`
**Branch:** `main`
**Source under test:** `5bb5d89df18e` (runtime code identical to 4.7 implementation `796ae2111e68` except docs)
**Platforms:** Web and Android — separate observations
**Owner instruction:** runtime-test Outcome 4.7 with a real PDF, in the codespace, not locally; plan and tracker documented before starting.

## 1. Facts established before planning

These are verified from the current tree, not memory:

1. The codespace checkout is at `30e6294`. Against `main` at `5bb5d89`, only one source file differs:
   `packages/domain/src/index.ts` — codespace blob `182dcf53`, main blob `d82ffe16`.
   The 4.7 orchestrator change is therefore **not yet on the codespace** and must be synced before testing.
2. The shipped UI **selects a PDF but never invokes the analysis orchestrator**:
   - Web `/security` reads only file metadata (`apps/web/app/security/page.tsx`), never `readBytes()`.
   - Android `App.tsx` strips `readBytes`/`supportStatus` before the shared flow.
   - `runLocalFileAnalysis` is imported only by domain tests.
   - No analysis engine exists in `apps/` or `packages/`; no file-analysis API route exists.
   - The result screen is statically `could_not_decide` / `failed` ("Analysis unavailable").
3. The local-analysis path has no persistence API, no `fetch`, and no analytics/crash SDK. The only
   session persistence is the web httpOnly cookie and Android `expo-secure-store` key `zerodeck.session`.
4. There is no diagnostic hook exposing buffer identity/length/zero state; the handoff requires a
   temporary one (item 5).
5. Codespace tooling: node `v24.22.2`, pnpm `12.0.0`; Android SDK at `~/android-sdk` with
   API 35 `google_apis/x86_64`, emulator and AVD `zd_e2e`; `/dev/kvm` exists but needs `chmod 666`;
   Playwright browsers not installed; `/` has ~1.6 GB free, `/tmp` ~111 GB.

## 2. What this means for the verification

Two kinds of runtime evidence are required, and they must not be confused:

- **A — Shipped-flow runtime evidence.** Launch the real Web and Android builds, select the real PDF,
  run the visible flow, and observe network, storage and diagnostics. This proves what the product
  actually does today. It **cannot** prove buffer clearing, because the shipped UI never reads bytes.
- **B — Instrumented runtime evidence.** Build a clearly labelled, env-gated test harness into the
  running apps (temporary, untracked, not shipped) that reads the selected PDF through the real Web /
  Android adapter and calls the real `runLocalFileAnalysis` with a labelled test engine. It records
  only buffer length and zero/non-zero state after success, forced failure and cancellation. This
  satisfies handoff item 5 for the surrounding plumbing. Production-engine behaviour stays unverified.

Because no production engine is selected, Outcome 4.7 **cannot** be declared fully Done. The most it
can reach after this work is Verified-for-plumbing with the production-engine blocker retained, or
Partial if any runtime check fails.

## 3. Test asset

Create locally, hash it, and upload to the codespace (base64 over SSH):

- Identifier: `zd-4.7-runtime-2026-12-07`
- Content: original, non-sensitive prose (3 pages) plus a drawn diagram; no personal data, no secrets
- Marker: non-sensitive canary string `ZD47-CANARY-<random>` used only to detect accidental leakage
- Record in evidence: identifier, page count, byte size, MIME type, sha256 — **not** the document text
- Placement: `/workspaces/zero-deck/runtime-verification/` (untracked), `/sdcard/Download/` on the AVD,
  and the Playwright fixture path

## 4. Phases

### Phase 0 — Sync and build identity

1. Transfer `packages/domain/src/index.ts` (and test) from main to the codespace; verify blob SHA equals main.
2. Record build identity: source commit `5bb5d89`, codespace local commit/tree hash, aggregate source
   hashes, APK/web bundle hashes.
3. Free space safely: move old generated Android build output and old e2e artifacts to `/tmp` (keep them;
   delete nothing).
4. Prepare emulator: `chmod 666 /dev/kvm`, start `zd_e2e` headless, wait for `sys.boot_completed=1`.

### Phase A — Web runtime, shipped flow

1. Build `@zerodeck/domain`, `@zerodeck/ui-screens`, `@zerodeck/web`; serve at `127.0.0.1:3100`.
2. Playwright (Chromium) drives the real `/security` route with the real PDF. Session is stubbed at
   `/api/session` only (auth shim; disclosed) so the file flow itself is unmocked.
3. Capture: every request/response, console messages, page errors, screenshots, localStorage,
   sessionStorage, IndexedDB database names, before/after file selection and after the flow.
4. Assert: PDF name/size shown; continue reaches "Analysis unavailable"; no file bytes read/uploaded;
   no scan content in storage; no sensitive content in console/errors.

### Phase B — Android runtime, shipped flow

1. Rebuild the E2E APK (`EXPO_PUBLIC_ZD_ANDROID_E2E=1`) from the synced source; record APK sha256.
2. Install on `zd_e2e`; push the PDF to `/sdcard/Download/`.
3. Drive the real flow: Scan file → Browse device → Downloads → PDF → Continue.
   Capture Maestro/UIAutomator screenshots and `adb logcat -d -v threadtime`.
4. Storage: `adb root`, recursive listing and sizes of `/data/data/com.zerodeck.app/` before/after
   (names/sizes only, no content). Confirm no PDF copy and no scan-content file.
5. Network: host-level capture (tcpdump/pcap) plus emulator proxy logging during the flow; inspect for
   any request carrying the canary or PDF bytes. Record zero requests if none occur.
6. Diagnostics: record the visible unavailable state and logcat/console for content, paths, secrets.

### Phase C — Instrumented lifecycle harness (test-only)

1. Web: untracked `apps/web/app/runtime-check/page.tsx` — picks the PDF, reads real bytes through the
   Web adapter, runs the orchestrator with a labelled test engine; exposes only
   `{bufferLength, zeroAfter}` for success, forced failure and pre-start cancellation.
2. Android: untracked env-gated harness in `App.tsx` (`EXPO_PUBLIC_ZD_47_HARNESS=1`) — same three runs
   through the real Android adapter; logs only lengths/booleans, never content.
3. Verify with the real PDF on both platforms. Record buffer identity/length/zero state; never dump bytes.
4. Harness code stays on the codespace only (no commit, no push); the report states it was test-only.

### Phase D — Evidence and status

1. Package sanitized evidence (logs, screenshots, JSON, captures) under `developer-workspace/evidence/2026-12-07-4-7-runtime/`.
2. Write the honest report: what passed, what failed, what remains unverified.
3. Update the runtime-verification tracker; update the 4.7 status with the production-engine blocker explicit.
4. Push plan, tracker, evidence index and report to `main`.

## 5. Handoff requirement mapping

| # | Requirement | Phase / evidence |
|---|---|---|
| 1 | Identify runtime, commit, platform, environment | Phase 0 record; both reports |
| 2 | Confirm engine availability; no fake engine claimed as production | Fact section + report blocker |
| 3 | Non-sensitive PDF; record id/size/type only | Section 3 + evidence index |
| 4 | Real user flow, visible result and errors | Phase A, Phase B |
| 5 | Working-buffer lifecycle success + failure/cancellation | Phase C only (test engine, labelled) |
| 6 | Persistence before/after | Phase A (web storage), Phase B (app data) |
| 7 | Outbound traffic and payload inspection | Phase A request log, Phase B host capture/proxy |
| 8 | Controlled failure diagnostics | Phase A/B visible failure surface; Phase C forced failure |
| 9 | Separate Web and Android observations | Phases A and B/C |
| 10 | Reproducible evidence: steps, timestamps, build id, sanitized logs/screenshots | Phase D |

## 6. Stop conditions

- Any runtime defect in the PDF selection flow → stop, report, do not fix code without owner approval.
- Any evidence of file-content persistence, transmission, or diagnostic leakage → stop and report as a fail.
- Emulator/device unavailable after real attempts → report Android as blocked, not passed.
- Harness would require changing shipped behaviour → do not; mark lifecycle evidence blocked instead.

## 7. Limits to disclose in the report

- Web session is an auth shim; the file flow is real.
- Android runs on an emulator, not a physical device.
- No production engine: all engine behaviour is a labelled test engine.
- Typed-array zero-fill is best-effort in a managed runtime; not forensic erasure.
- Harness is test-only and untracked; it proves plumbing, not product-engine data handling.

## 8. Result — 2026-12-07

Runtime verification was executed. The shipped Web and Android flows were observed with the real
PDF; the test-engine lifecycle was observed on both platforms. Outcome 4.7 remains **Partial**
because there is no production engine. The Android SAF picker/extension-only support defect found
in the first pass was fixed and re-verified on 2026-12-07: the app displays the real filename, the
real PDF is `supported`, and the lifecycle harness uses the real product support status. The report is
[`2026-12-07-outcome-4-7-runtime-verification-report.md`](../reports/2026-12-07-outcome-4-7-runtime-verification-report.md);
the evidence index is
[`2026-12-07-4-7-runtime/README.md`](../evidence/2026-12-07-4-7-runtime/README.md).
The post-verification fix is in
[`2026-12-07-android-saf-fix-report.md`](../reports/2026-12-07-android-saf-fix-report.md).
