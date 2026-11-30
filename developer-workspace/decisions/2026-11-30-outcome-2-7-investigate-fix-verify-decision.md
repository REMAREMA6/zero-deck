# Owner Decision — Outcome 2.7 Investigation, Fix and Verification

**Date:** 2026-11-30  
**Status:** Active; investigation not yet launched under this decision  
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

## 50-test ceiling

Before launching tests, calculate and report the total relevant investigation scope. If it exceeds 50 tests, stop and ask the Owner how to proceed. Do not silently run a partial subset or reintroduce mini-batches.

The existing inventory already reports:
- 146 framework-level test instances in the initial static baseline (132 Vitest declarations plus 14 Playwright instances).
- A provisional 270 independently identified cases if the 125 authorization matrix combinations are treated independently (256 Vitest cases plus 14 Playwright instances).
- Maestro decomposition and additional focused probes may increase the count.

Therefore the known scope exceeds 50. **No new Task 2.7 investigation run is launched under this decision until the Owner authorizes a reduced scope or a count above 50.**

## Completion condition

Outcome 2.7 is not complete merely because existing tests are green or because the investigation suite passes. Completion requires:
- actual runtime investigation evidence for the relevant behaviour;
- root-cause records for encountered errors;
- production/harness fixes as justified by evidence;
- fresh post-fix runtime evidence proving each correction;
- documented remaining limitations;
- and, only after those conditions, the final comprehensive CI workflow.

This decision does not expand the product scope beyond SCR-02–SCR-09 and does not imply that the malware engine, production URL reputation provider, or quarantine capability has been approved or implemented.
