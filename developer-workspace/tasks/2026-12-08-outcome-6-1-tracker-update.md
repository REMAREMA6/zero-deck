# Outcome 6.1 — tracker update (2026-12-08)

**Branch:** `task-6-1-website-consent-url-handling`  
**Draft PR:** https://github.com/REMAREMA6/zero-deck/pull/8  
**Current state:** Partially verified. Earlier Core CI and Software Rules validation passed. Latest Core CI found a Playwright configuration error; the fix is committed and rerun is pending. Native Android runtime verification remains pending.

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
| Core CI [47985402512](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402512) | Failed at Playwright configuration | All prior checks and builds passed. Playwright refused `test.use()` inside a `describe` group before browser tests started. Removed the nested call in commit `81b3e79c9bc824cc93e2dd4418e0e2a642638cbd`; rerun required. |
| Software Rules validation [47985402436](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402436) | Passed | Capture schema, completeness and cross-reference validation passed on the latest pre-fix documentation revision. |
| Software Rules validation [47984314427](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314427) | Passed | Capture schema, completeness and cross-reference validation passed. |
| Android E2E [47984314426](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314426) | Cancelled during APK compilation | The hosted run was cancelled before native UI automation/emulator execution. This is not a passing Android runtime test and no app failure was established. |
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
