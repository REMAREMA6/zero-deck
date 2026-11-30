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

## Batch execution

For a numbered batch, preserve one branch for the batch, work through cases sequentially, and keep the runtime inventory, implementation tracker and continuity handoff consistent. Do not mark a case verified until its evidence has been inspected. Do not close a batch while any assigned case is unresolved or while required runtime evidence is missing.

**Owner's instruction:** “Investigate then fix. Investigate then fix. Evidence is everything.”
