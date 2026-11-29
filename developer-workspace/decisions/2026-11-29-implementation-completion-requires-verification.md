# ZD-WF-DEC-2026-11-29-06 — Implementation completion requires verified working behaviour

**Date:** 2026-11-29  
**Authority:** Explicit Product Owner instruction  
**Status:** Active — mandatory Developer operating rule  
**Scope:** All implementation work in ZeroDeck, including Outcome 2.7 and future tasks

## Decision

An implementation task is **not complete** merely because code has been written, files have been changed, a typecheck passes, an export/build succeeds, or a subset of tests passes.

A task may be reported **Done** only when:
1. The implementation satisfies the task's complete approved scope and acceptance criteria.
2. The implemented behaviour has been exercised by tests appropriate to the real target environment.
3. Every required test and quality gate passes against the exact implementation revision being reported.
4. The Developer has inspected the workflow result, logs and relevant test evidence rather than relying only on a green summary.
5. Any failure discovered during implementation or verification has been fixed and the relevant tests rerun successfully.
6. The tracker and completion report link to the exact GitHub Actions run(s), commit(s), and artifacts that prove the result.

**Verification is part of implementation, not a separate optional phase.** Code that has not been adequately tested is unfinished. Code that fails its required tests is unfinished. A build/export is evidence only for build/export; it does not prove native runtime behaviour, browser interaction, platform permissions, file-picker behaviour, or other unexecuted paths.

## Required execution procedure

- Before implementation, identify the observable acceptance criteria and the test method/environment needed to prove each one.
- Use GitHub Actions hosted runners as the remote execution environment whenever the current sandbox cannot reliably exercise the target. Follow the adopted [GitHub Actions execution procedure](../../re/zerodek-product-re/2026-11-27/GITHUB-ACTIONS-EXECUTION-PROCEDURE.md).
- Select the test technology that matches the target. Browser Playwright tests do not substitute for Android emulator/device UI tests. Android export/build does not substitute for launching and exercising the app on an emulator/device.
- Run the relevant workflow against the candidate implementation. Inspect step results, logs, reports, screenshots, traces/videos and artifacts as applicable.
- When a test fails, diagnose and correct the implementation or test defect based on evidence; do not disable, skip, weaken or relabel a required gate merely to obtain a green workflow. Rerun until the required gates pass.
- If a required test cannot be run, or a failure cannot be resolved within the available capability, mark the task **Blocked/Incomplete**, state exactly what was not verified and why, and raise it to the Product Owner for a decision. Do not silently defer the risk to later manual/production testing.
- Keep evidence scoped to what was actually executed. Never claim an emulator, physical device, live provider, deployment or other runtime path passed unless it was actually exercised.
- Only after the above conditions are met may the Developer mark the task Done and stop/report the completed execution cycle.

## Application to Outcome 2.7

Outcome 2.7 is not complete on the basis of its prior Web Playwright suite and Android Expo export alone. The remaining native Android runtime/instrumentation gap must be closed with a suitable GitHub Actions emulator workflow and actual native UI interaction evidence for the integrated SCR-02–SCR-09 flow. The Developer must fix any failures discovered and rerun the full required verification before reporting 2.7 Done.

This does not expand Outcome 2.7 into unapproved product capabilities. Where the real malware engine, quarantine service or production URL provider is not configured/approved, tests must verify the truthful unavailable/empty/gated behaviour rather than fabricate a successful capability.

## Consequences

- Developer trackers, reports and status summaries must distinguish implementation progress from verified completion.
- A green workflow is not sufficient by itself; its executed steps and target coverage must be inspected.
- Required platform-specific verification is part of the task's completion contract.
- The Product Owner must be told promptly when the implementation cannot be completed or adequately verified.

## Related records

- [GitHub Actions execution procedure](../../re/zerodek-product-re/2026-11-27/GITHUB-ACTIONS-EXECUTION-PROCEDURE.md)
- [Developer task breakdown](../tasks/todo.md)
- [Outcome 2.7 implementation report](../reports/2026-11-29-outcome-2-7-implementation-plan.md)
- [Decision index](README.md)
