# Outcome 6.1 — tracker update (2026-12-08)

**Branch:** `task-6-1-website-consent-url-handling`  
**Draft PR:** https://github.com/REMAREMA6/zero-deck/pull/8  
**Current state:** **Verified — 2026-12-08** in the GitHub Codespace. Lint, typecheck, 190 unit/component/API tests, 44 PostgreSQL-backed integration tests, all builds, Web Playwright 14/14, and both Android API-35 emulator flows passed. PR #8 remains open and draft; main remains **Partial** until merge. Exact URL normalization remains deferred by Owner decision; no production provider is selected/configured.

## Owner direction recorded

The Owner directed that exact URL normalization remain deferred until a production reputation provider is selected and its contract can be reviewed. No provider-independent normalization policy is to be invented.

Decision record: [URL normalization owner direction](../notes/2026-12-08-url-normalization-owner-direction.md).

Consequences:
- Keep the existing URL parser/serializer behavior unchanged for this outcome.
- Keep the existing UI-trims/API-rejects-surrounding-whitespace discrepancy documented; do not silently resolve it.
- Revisit scheme, hostname, IDN, port, path, query and fragment semantics against the selected provider contract, with explicit test vectors before implementation.
- Provider selection remains a separate unresolved gate.

## Verification ledger

| Evidence | Result | Meaning |
|---|---|---|
| Core CI [47984314408](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314408) | Passed | Formatting, typecheck, unit tests, PostgreSQL integration tests, all builds and Web Playwright E2E passed after the capture update. |
| Core CI [47986115505](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115505) | Passed | Formatting, typecheck, unit tests, PostgreSQL integration tests, all builds and Web Playwright E2E passed after removing the invalid nested `test.use()`. |
| Software Rules validation [47985402436](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402436) | Passed | Capture schema, completeness and cross-reference validation passed on the latest pre-fix documentation revision. |
| Software Rules validation [47984314427](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314427) | Passed | Capture schema, completeness and cross-reference validation passed. |
| Android E2E [47986115472](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115472) | Native exercise step failed; diagnostics hung | Production and E2E APK compilation, Maestro install and emulator preflight passed. The app/emulator exercise step failed. Diagnostic collection did not finish, so the failure cause is not yet known. This is not a passing Android runtime test. |
| Android E2E retry [47985365952](https://github.com/REMAREMA6/zero-deck/actions/runs/47985365952) | Cancelled | A newer branch revision superseded this attempt before setup completed; no runtime evidence. |
| Core CI [47985366049](https://github.com/REMAREMA6/zero-deck/actions/runs/47985366049) | Superseded | A newer revision triggered the current validation. |
| Software Rules validation [47985366065](https://github.com/REMAREMA6/zero-deck/actions/runs/47985366065) | Passed | Revalidated the capture on the preceding documentation revision. |

## Remaining work

1. Inspect the Core CI rerun for commit `81b3e79c9bc824cc93e2dd4418e0e2a642638cbd`; confirm Web Playwright actually executes and passes.
2. Inspect Android E2E for the corrected revision; confirm APK compilation, emulator boot and native UI execution.
3. Reconcile the main implementation tracker and PR summary with final run results.
4. Keep PR #8 open and draft. Do not merge without explicit Owner authorization.

Related implementation report: [Outcome 6.1 start and verification report](../reports/2026-12-08-outcome-6-1-start.md).  
Task breakdown: [Outcome 6.1 task breakdown](2026-12-08-outcome-6-1-task-breakdown.md).


| Software Rules validation [47986115572](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115572) | Passed | Capture schema, completeness and cross-reference validation passed on the corrected implementation revision. |
| Android E2E retry [47988863865](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863865) | Queued | Uses bounded ADB/dumpsys/logcat diagnostics from commit `da0ea359d567d5410d776cb69b76ff9f0736e1d0`; inspect result and logs before claiming native verification. |
| Core CI [47988863882](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863882) | In progress | Revalidates the workflow diagnostics adjustment. |
| Software Rules validation [47988863860](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863860) | Passed | Capture schema, completeness and cross-reference validation passed. |


## Android run 96 diagnosis and correction

| Evidence | Result | Meaning |
|---|---|---|
| Android E2E [47989317049](https://github.com/REMAREMA6/zero-deck/actions/runs/47989317049) | Failed at file-selection assertion | APK builds, emulator boot, product smoke and fixture push passed. Tapping the file name opened Android's external viewer chooser instead of selecting the file. Screenshot and Maestro hierarchy confirmed the test interaction error. |
| Android Maestro correction | Committed | Changed selection to `com.google.android.documentsui:id/item_root`, matching the previously verified DocumentsUI selection flow; added selected-file summary assertions. Commit `2f48de90fb8c3ee040a8f7d56cf70de0e8307078`. |
| Android E2E [47991908995](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908995) | In progress | Re-runs native file selection and URL-check flow with the corrected picker interaction. |
| Core CI [47991909036](https://github.com/REMAREMA6/zero-deck/actions/runs/47991909036) | In progress | Validates the latest Android test revision. |
| Software Rules validation [47991908948](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908948) | Passed | Capture schema, completeness and cross-reference validation passed. |


| Android E2E [47991908995](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908995) | Failed at offscreen action | DocumentsUI file selection succeeded and the analysis-status page appeared. “View quarantine” was below the fold, so the test needed to scroll the screen. |
| Android Maestro scroll correction | Committed | Added `scrollUntilVisible` before “View quarantine” and “View quarantine details” in commit `07024aa5abbfaeaa850bbc98b8b70aa4770365ae`. |
| Android E2E [47994568361](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568361) | In progress | Validates the corrected scroll behavior and remaining URL-check interaction. |
| Core CI [47994568366](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568366) | In progress | Validates latest test changes. |
| Software Rules validation [47994568370](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568370) | In progress | Revalidates capture records and references. |


## Latest Android follow-up (2026-12-08)

Android run [47994568361](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568361) passed both APK builds, emulator boot, DocumentsUI file selection, analysis-status navigation, quarantine list and quarantine details. It then reached the dashboard URL input but failed to locate the Check button while the keyboard was open / action was outside the visible viewport. The test now dismisses the keyboard with Maestro `pressKey: BACK`, scrolls the Check action into view, and allows 20 seconds for that scroll. Correction committed in `ab056070c4eba06534d6dc00a55366562f3673d2`. A new Android/Core CI/Software Rules run is pending or in progress; do not claim Android native verification until that rerun passes.


Android run [47997920635](https://github.com/REMAREMA6/zero-deck/actions/runs/47997920635) passed the dashboard keyboard dismissal and scroll interaction, submitted the URL with consent, and reached the link-result screen. The only remaining failure was an overly exact test assertion: the UI correctly says “No production website reputation provider is configured in this test build,” while the test omitted “in this test build.” Updated the assertion to match the explicit UI disclosure in commit `e13afd90de0b16aa2d02e06614f600e53e9351ef`. This is a test expectation correction; no provider has been enabled and no real reputation lookup is claimed.


## Final Codespace runtime ledger (2026-12-08)

| Evidence | Result | Meaning |
|---|---|---|
| Codespace runtime verification at `c722282` plus Prettier-only Web-spec formatting | **Passed** | Lint and typecheck passed; 190 unit/component/API tests in 31 files passed; 44 PostgreSQL-backed API integration tests in 10 files passed; all builds passed; Web Playwright 14/14 passed; Android product smoke 1/1 and native security-workspace E2E 1/1 passed on an API-35 Pixel 7 Pro AVD with KVM. |
| Native security-workspace flow | **Passed** | Traversed dashboard URL input, explicit consent checkbox, submission and result screen; asserted “Link scan result”, “Check unavailable” and the test-build provider disclosure. |
| Build/runtime boundary | **Limited as stated** | No production provider is configured; the Android result is the explicit test-build unavailable path. Web Playwright mocks `/api/url-checks`; the Fastify/PostgreSQL tests cover the live service separately. No live provider lookup or deployed-production logging is claimed. |
| Owner gates | **Unchanged** | `ZD-Q-WEB-003` exact URL normalization remains deferred until provider selection and contract review. PR #8 remains open and draft; do not merge without explicit Owner authorization. |

Evidence directory: [`2026-12-08-outcome-6-1-runtime`](../evidence/2026-12-08-outcome-6-1-runtime/README.md).
