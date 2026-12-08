# Outcome 6.1 — tracker update (2026-12-08)

**Branch:** `task-6-1-website-consent-url-handling`  
**Draft PR:** https://github.com/REMAREMA6/zero-deck/pull/8  
**Current state:** Partially verified; Web/Core CI and Software Rules capture are verified. Native Android runtime verification is pending.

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
| Software Rules validation [47984314427](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314427) | Passed | Capture schema, completeness and cross-reference validation passed. |
| Android E2E [47984314426](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314426) | Cancelled during APK compilation | The hosted run was cancelled before native UI automation/emulator execution. This is not a passing Android runtime test and no app failure was established. |
| Android E2E retry [47985365952](https://github.com/REMAREMA6/zero-deck/actions/runs/47985365952) | Pending at this update | Retry requested; inspect completion before claiming Android runtime verification. |
| Core CI [47985366049](https://github.com/REMAREMA6/zero-deck/actions/runs/47985366049) | Pending at this update | Revalidates the current documentation revision. |
| Software Rules validation [47985366065](https://github.com/REMAREMA6/zero-deck/actions/runs/47985366065) | In progress at this update | Revalidates the current capture revision. |

## Remaining work

1. Inspect all three current workflow runs and fix any genuine regression.
2. If Android compilation succeeds, confirm the emulator actually boots and the native UI test executes; a successful APK build alone is not runtime verification.
3. Reconcile the main implementation tracker and PR summary with final run results.
4. Keep PR #8 open and draft. Do not merge without explicit Owner authorization.

Related implementation report: [Outcome 6.1 start and verification report](../reports/2026-12-08-outcome-6-1-start.md).  
Task breakdown: [Outcome 6.1 task breakdown](2026-12-08-outcome-6-1-task-breakdown.md).
