# Outcome 4.7 — Runtime verification tracker

**Started:** 2026-12-07
**Plan:** `developer-workspace/plans/2026-12-07-outcome-4-7-runtime-verification-plan.md`
**Source under test:** `5bb5d89df18e` (main)
**Status legend:** Not started · In progress · Done · Blocked · Failed

> This tracker is updated after every phase. A check is marked Done only when its evidence exists
> at the path named here. No claim of a pass without evidence.

## Build identity

| Field | Value |
|---|---|
| Source commit (main) | `5bb5d89df18e` |
| Codespace sync commit | _pending_ |
| Web bundle hash | _pending_ |
| Android APK hash | _pending_ |
| Web runtime | Next.js build, Chromium via Playwright, Linux codespace |
| Android runtime | Emulator `zd_e2e`, API 35, google_apis, x86_64 |
| Engine | **None in product**; labelled test engine only in Phase C |

## Phase 0 — Sync and build identity

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R0.1 | Sync `packages/domain/src/index.ts` (+ test) to main blob | Not started | verify blob `d82ffe16…` |
| R0.2 | Record build identity | Not started | commit/tree + hashes |
| R0.3 | Free disk safely (move old build output/artifacts to `/tmp`) | Not started | no deletions |
| R0.4 | Boot `zd_e2e` headless with KVM | Not started | `sys.boot_completed=1` |

## Phase 1 — Test asset

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R1.1 | Create real-content, non-sensitive 3-page PDF with canary | Not started | id `zd-4.7-runtime-2026-12-07` |
| R1.2 | Upload PDF to codespace and Web fixture dir | Not started | base64 over SSH |
| R1.3 | Record id, pages, bytes, MIME, sha256 only | Not started | evidence index |

## Phase 2 — Web runtime (shipped flow)

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R2.1 | Build domain/ui-screens/web; serve at 3100 | Not started | build log |
| R2.2 | Install Playwright Chromium | Not started | version |
| R2.3 | Drive `/security` with the real PDF (session shim disclosed) | Not started | screenshots + trace |
| R2.4 | Capture all network requests; check no PDF/canary upload | Not started | request JSON |
| R2.5 | Snapshot localStorage/sessionStorage/IndexedDB before/after | Not started | storage JSON |
| R2.6 | Capture console/page errors and visible result | Not started | logs JSON |
| R2.7 | Package Web evidence | Not started | evidence dir |

## Phase 3 — Android runtime (shipped flow)

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R3.1 | Rebuild E2E APK from synced source; record sha256 | Not started | `EXPO_PUBLIC_ZD_ANDROID_E2E=1` |
| R3.2 | Install APK; push PDF to `/sdcard/Download/` | Not started | `adb` log |
| R3.3 | Drive Scan file → Browse device → Downloads → PDF → Continue | Not started | screenshots |
| R3.4 | Capture logcat for the flow | Not started | `logcat.txt` |
| R3.5 | Inspect app data dir before/after (names/sizes only) | Not started | `adb root` listing |
| R3.6 | Capture network (host pcap/proxy); check canary/PDF bytes | Not started | capture + summary |
| R3.7 | Package Android evidence | Not started | evidence dir |

## Phase 4 — Instrumented lifecycle harness (test-only, untracked)

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R4.1 | Web harness route: real adapter + real orchestrator, labelled test engine | Not started | untracked |
| R4.2 | Web: success / forced failure / pre-start cancel; buffer zero state | Not started | length + boolean only |
| R4.3 | Android harness build (`EXPO_PUBLIC_ZD_47_HARNESS=1`) | Not started | untracked |
| R4.4 | Android: success / forced failure / pre-start cancel; buffer zero state | Not started | logcat, no content |
| R4.5 | Confirm harness not committed/pushed | Not started | git status |

## Phase 5 — Evidence and status

| ID | Task | Status | Evidence / note |
|---|---|---|---|
| R5.1 | Sanitized evidence package + index | Not started | `developer-workspace/evidence/2026-12-07-4-7-runtime/` |
| R5.2 | Honest report (passed / failed / unverified) | Not started | report file |
| R5.3 | 4.7 status decision with production-engine blocker | Not started | implementation tracker |
| R5.4 | Push plan, tracker, report, evidence index to `main` | Not started | commit sha |

## Findings log

| # | Finding | Source | Impact |
|---|---|---|---|
| F1 | Shipped UI selects PDF but never reads bytes or calls `runLocalFileAnalysis` | web `security/page.tsx`, android `App.tsx`; domain grep | Buffer lifecycle unreachable from product flow |
| F2 | No analysis engine wired; result is static `could_not_decide` / "Analysis unavailable" | `SecurityScannerFlow.tsx`, no engine in apps/packages | Production-engine behaviour cannot be verified |
| F3 | Codespace at `30e6294`; only `packages/domain/src/index.ts` differs from main (4.7 change missing) | blob comparison | Must sync before any runtime test |
| F4 | No storage/fetch/analytics in local path; no file-analysis API route | code + tests | Expected zero persistence/network, must be observed |
| F5 | Android AVD `zd_e2e` and SDK survive; Playwright browsers missing; `/` tight (1.6 GB) | codespace probe | Setup work needed before tests |

## Blockers

| # | Blocker | Status | Note |
|---|---|---|---|
| B1 | Production analysis engine not selected/wired | Open | Retained per handoff; prevents full Done |
| B2 | Android SAF picker automation previously flaky | Watch | Re-check at R3.3 |
