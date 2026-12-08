# Outcome 6.1 — tracker update (2026-12-08)

**Branch:** `task-6-1-website-consent-url-handling`  
**Draft PR:** https://github.com/REMAREMA6/zero-deck/pull/8  
**Current state:** Web/Core CI and Software Rules validation passed. Android APK builds and emulator preflight passed, but native emulator/app exercise failed; its diagnostic step did not finish. Diagnostics are now bounded and a fresh Android run is queued. Native Android runtime verification remains unproven.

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
