# Mandatory Engineering Rule: Investigate → Fix → Verify with Evidence

**Status:** Owner-directed mandatory workflow rule  
**Effective:** 2026-11-30  
**Applies to:** All implementation work, runtime investigations, standalone CI batches, bug fixes and regression verification.

## The rule

Work must follow this sequence:

1. **Investigate the running system.** Execute the relevant scenario to discover what actually happens. The purpose of this phase is information extraction, not obtaining a passing test result. Capture the runtime output that explains behaviour: inputs, requests, response status and body, returned values, state transitions, database rows, storage reads/writes/deletes, emitted events, external calls, timing and other relevant side effects.
2. **Diagnose from evidence.** Compare observed behaviour with the authoritative requirement and intended contract. Identify the actual cause and distinguish a confirmed defect from expected behaviour, test-harness defects, setup failures and missing evidence. Do not infer runtime behaviour from test names, assertions, source-code expectations or a green check.
3. **Fix the confirmed cause.** Make the smallest justified implementation change. Do not change production code speculatively. If investigation finds no product defect, record that conclusion and why no product change is justified.
4. **Verify the fix.** Rerun the scenario against the changed implementation. Capture fresh runtime observations again. Verification must establish both that the defect is corrected and what the system actually did after the fix.
5. **Document the evidence and conclusion.** Record the exact scenario, commands/run IDs, relevant log output or structured observations, diagnosis, code changes, verification result and limitations.

## Evidence is the acceptance criterion

- Pass/fail is not the goal of investigation. A test may pass while exposing a defect, or fail because of setup, instrumentation or an incorrect expectation. Read the actual runtime evidence.
- Some commands or code paths naturally produce no console output. Do not add meaningless logging merely to create output. Inspect their observable effects directly (for example, database state, network calls, returned values or filesystem/storage changes).
- When the existing output does not expose the information needed to understand behaviour, add focused structured instrumentation or direct state inspection, then rerun.
- A passing assertion is not proof that its underlying runtime observation was extracted. Assertions can support the conclusion but do not replace observation.
- A failed workflow that never reaches the selected test is a setup/runner failure, not a product failure and not an investigation result.
- A green workflow is not sufficient evidence by itself. Inspect the selected test execution, runtime output, side effects and uploaded artifacts.
- Record negative observations explicitly (for example, zero network calls, zero database rows, zero storage mutations) when they are material to the contract.
- Preserve exact values and timestamps from logs. Do not paraphrase away details needed to reproduce or audit the conclusion.
- If evidence is absent, ambiguous or incomplete, label it **not established** and gather more evidence before closing the case.

## Required case record

Each investigation/fix/verification case must record:

- **Question and intended behaviour**
- **Investigation method and exact scenario**
- **Observed runtime behaviour** (actual values and side effects, including meaningful zero counts)
- **Evidence source** (run ID, log excerpt/structured observation, artifact or direct state query)
- **Diagnosis** (confirmed defect, expected behaviour, harness/setup issue, or unresolved)
- **Fix** (specific production/test/runner changes, or explicitly no product fix)
- **Post-fix verification** (fresh runtime observation and why the result establishes the fix)
- **Scope and limitations** (mocked vs real services/devices, test-only configuration, unverified paths)

## Mandatory error-handling cycle (Owner decision, 2026-11-30)

Whenever a test, workflow, runtime scenario or implementation step exposes an error:

1. **Do not rush to change code.** Reproduce the error with a focused unit/integration/runtime investigation test.
2. **Extract the cause.** Capture the actual inputs, execution path, output, state and side effects that explain why it failed. A red test alone is not an explanation.
3. **Record the failure evidence before fixing.** Preserve the exact test/scenario, run ID, logs or structured observations, affected state, diagnosis and why the evidence establishes the cause.
4. **Fix the confirmed cause.** Make the smallest justified production change. If the cause is test harness/setup rather than product code, fix that layer and label it accurately.
5. **Run fresh verification tests.** Do not reuse the investigative result as proof of the fix. Run one or more new/repeated scenarios against the changed implementation and capture the actual successful runtime behaviour and relevant side effects.
6. **Record the recovery evidence.** Explain exactly what changed, what the new test observed, and why those observations prove the original failure is resolved. Record remaining limitations.
7. **Only then move to the next error.** Keep a durable investigation/fix/verification record so a later agent can understand both why it failed and why it now works.

A test's pass/fail status is metadata, not the evidence. The record must answer both **“Why did it fail?”** and **“What runtime evidence proves it works now?”** Never claim an error is fixed from a green check alone.

## Task-level execution and CI limits

- Work against the complete named outcome (for this effort, Architect outcome 2.7), not artificial numbered batches.
- Run the relevant investigation tests together when the execution environment supports it; preserve per-test/scenario runtime evidence and identify which cases ran, failed, were skipped or never started.
- The final comprehensive CI workflow is a separate last gate. Do not run it until investigation is complete, confirmed production defects are fixed, and multiple fresh verification tests establish the fixes.
- The Owner initially set a 50-test preflight ceiling, then explicitly authorized the full Task 2.7 investigation even when it exceeds 50. For Task 2.7, proceed across the full relevant scope without artificial batches. Do not substitute the existing pass/fail-heavy inventory for evidence-producing investigations.
- Keep the runtime inventory, implementation tracker, outcome report and continuity handoff aligned. Do not mark the outcome Done while any required runtime behaviour is unverified or unresolved.

**Owner's instruction:** “Investigate first, capture why it failed, fix it, then prove with fresh runtime evidence that it works. Do not just report pass/fail.”

**Owner's instruction:** “Investigate then fix. Investigate then fix. Evidence is everything.”
