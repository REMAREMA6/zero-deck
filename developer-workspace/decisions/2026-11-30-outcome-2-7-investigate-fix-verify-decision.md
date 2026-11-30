# Owner Decision — Outcome 2.7 Investigation, Fix and Verification

**Date:** 2026-11-30  
**Status:** Active; full-scope investigation authorized and underway (Owner update, 2026-11-30)  
**Applies to:** Architect outcome 2.7 — integrate the existing owner-supplied interface screens into Web and Android

## Decision

When an error is encountered, the agent must not rush directly to a code change.

1. Run a focused unit, integration or runtime test to investigate and reproduce the error.
2. Extract and preserve actual runtime evidence explaining why it failed. Record the scenario, inputs, observed output, state/side effects, run ID and relevant logs/artifacts.
3. Diagnose the root cause from that evidence and distinguish production defects from test-harness, setup or environment failures.
4. Fix only the confirmed cause.
5. Run fresh test scenarios after the fix and capture runtime evidence demonstrating that the original failure is gone and the expected behaviour now occurs.
6. Record the fix and the recovery evidence, including limitations, so another agent can understand both why the failure occurred and why the correction is valid.
7. Move to the next issue only after the current issue has this complete evidence chain.

**Pass/fail is not evidence.** It is only a test outcome. The evidence is the observed runtime behaviour before and after the fix.

## Outcome 2.7 execution approach

The objective is to establish that the complete implemented outcome 2.7 works across its in-scope SCR-02–SCR-09 screens and Web/Android integration. The earlier mini-batches were introduced because it was uncertain whether all tests could be run in the available network environment. The Owner has since tested the network and confirmed it works. Therefore, do not organise this effort into numbered mini-batches or stop after each mini-batch.

Run the relevant investigation tests together when feasible, while retaining identifiable per-test/scenario observations. Investigate all discovered errors, fix confirmed causes, and use multiple fresh tests to verify fixes. The final comprehensive CI workflow is a separate last gate and must not run until the investigation and fix-verification work is complete.

## Investigation scope authorization (Owner update, 2026-11-30)

The Owner has explicitly authorized investigating the complete relevant Task 2.7 scope even when it exceeds 50 tests. The 50-test ceiling is removed for this effort. Do not split the work into mini-batches merely to stay under a numeric limit.

The previous inventory counts (146 framework-level instances; provisional 270 when the authorization matrix is decomposed) are not the test plan. The Owner explicitly rejected relying on the existing pass/fail-heavy test inventory. Select or create runtime investigation scenarios that emit useful evidence: actual screen state, user interaction effects, request/response details, storage/database changes, native device behaviour, logs, screenshots, traces and meaningful zero counts. A scenario that only reports passed/failed without explaining what happened is insufficient.

**Authorization:** proceed with the full relevant Task 2.7 investigation scope above 50. Run the evidence-producing investigations now. Do not wait for another approval or revive mini-batches.

## Completion condition

Outcome 2.7 is not complete merely because existing tests are green or because the investigation suite passes. Completion requires:
- actual runtime investigation evidence for the relevant behaviour;
- root-cause records for encountered errors;
- production/harness fixes as justified by evidence;
- fresh post-fix runtime evidence proving each correction;
- documented remaining limitations;
- and, only after those conditions, the final comprehensive CI workflow.

This decision does not expand the product scope beyond SCR-02–SCR-09 and does not imply that the malware engine, production URL reputation provider, or quarantine capability has been approved or implemented.


## Owner execution override — 2026-11-30

The Owner has reaffirmed and made explicit that the earlier pause and any numeric investigation ceiling are overruled. The full relevant Task 2.7 investigation may proceed without a 50-test cap or mini-batch stop. Continue autonomously through all material runtime scenarios, capture and preserve evidence for each CI investigation, diagnose and fix only evidence-confirmed defects, verify fixes with fresh runtime evidence, and update the evidence report, Developer tracker and continuity handoff as work progresses. Do not stop for routine progress reporting. Stop and request Owner input only when a decision or access/action outside the current authorization is genuinely required, or report completion when the investigation is complete. The final comprehensive CI remains a separate last gate after investigation and fixes; native Android verification remains the final native stage.
