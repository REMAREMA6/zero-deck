# Runtime Test Strategy: Investigation and Verification

## Purpose

Testing in Zero Deck is not limited to proving that code passes or fails. Tests are also used as deliberate runtime instruments for interrogating the system, collecting evidence, and narrowing down the source of a problem before changing implementation code.

The guiding principle is:

**Do not guess at the code. Interrogate the running system, collect evidence, narrow the problem, establish the root cause, then make an informed correction and verify it.**

## Two primary test purposes

### 1. Investigative tests (runtime intelligence / "espionage")

An investigative test is designed to reveal information about system behaviour. It may be written because the cause of a failure is not yet known.

Its objective is not necessarily to make the system pass. Its objective is to observe a specific runtime fact and reduce uncertainty.

Examples include checking:

- whether an input reaches the expected function;
- whether state is present and has the expected value at a particular point;
- whether a service receives the correct parameters;
- what a database query actually returns;
- whether a transformation changes or drops data;
- which operation executes before an error;
- whether a failure occurs in the frontend, API, domain logic, persistence layer, or an integration boundary.

A diagnostic test can intentionally expose unexpected behaviour. That observation is useful evidence, not automatically a defect in the test or a reason to modify production code.

A passing observation can eliminate a suspected area. A failing observation can identify a boundary, condition, or component that needs closer examination. Results must be interpreted against the test's stated investigative question.

### 2. Verification tests (expected behaviour)

A verification test checks behaviour whose expected result is already defined.

Examples include:

- valid input produces the specified output;
- an API creates the expected record;
- a user action updates application state correctly;
- a database transaction persists the expected data;
- a navigation action opens the expected screen.

For these tests, the expected behaviour should be asserted and the test should pass. A failure indicates a discrepancy to investigate.

## Test purpose is independent of test level

"Unit test", "integration test", and "E2E test" describe the scope or boundary being exercised. They do not, by themselves, describe why the test exists.

At any of those levels, a test may be investigative or verifying. Do not assume every unit test is a conventional correctness assertion.

Useful purpose labels include:

| Purpose | Question answered |
|---|---|
| Investigative | What is the system actually doing at runtime? |
| Diagnostic | Why is this operation behaving unexpectedly? |
| Boundary investigation | At which boundary does expected behaviour diverge? |
| Verification | Does the implementation satisfy the expected behaviour? |
| Regression | Does the previously identified failure remain fixed? |

A test may have more than one useful observation, but each independently executed test must have one clearly stated primary question and a traceable result.

## Runtime evidence and result interpretation

Every test must state, before execution:

1. **Test ID and scope** — the exact function, module, boundary, flow, or behaviour being examined.
2. **Purpose** — investigative, diagnostic, boundary investigation, verification, or regression.
3. **Question / hypothesis** — what we are trying to establish.
4. **Setup and inputs** — the conditions under which the system is exercised.
5. **Observation** — what runtime values, logs, state, requests, responses, side effects, or errors will be captured.
6. **Expected observation** — what result would support or refute the hypothesis. For investigative tests, this may be a range of informative outcomes rather than a single pass condition.
7. **Interpretation** — what each possible outcome tells us and which area it rules in or rules out.
8. **Evidence** — the CI run, logs, artifacts, commit, and relevant output.

Do not reduce an investigative result to "red means broken" or "green means correct." Explain what the observation establishes and what it does not establish.

A diagnostic CI can complete successfully while reporting that the system exhibited an unexpected condition, provided the test successfully captured and reported that condition. Keep separate:
- **execution status**: whether the diagnostic procedure ran and collected its evidence;
- **observed system behaviour**: what the system actually did;
- **interpretation**: what that behaviour means for the investigation.

## Independent CI execution

The execution unit is one independently identified test per CI run.

- One test case / diagnostic probe = one independent CI run and one independently reviewable result.
- Do not combine ten tests into one workflow run and call that ten independent CIs.
- Execute in batches of up to ten independent CI runs.
- Review the results and evidence from the batch before deciding the next investigative or verification tests.
- If a test exposes a problem, investigate that exact observation and its root cause before changing code.
- After a correction, run a focused test for the affected behaviour and then an appropriate regression test.
- Record each run independently, including its purpose, commit, run ID, outcome, observations, interpretation, and next action.

Batching is a scheduling and review discipline only. It does not change test independence.

The total number of runs must be derived from an inventory of actual test cases and diagnostic probes in the repository. Do not assume a fixed count. Do not count setup, fixtures, or prerequisites as tests unless they independently assert or investigate a behaviour.

## Investigation sequence

1. Describe the symptom and the uncertainty that needs to be resolved.
2. Inspect the existing implementation, contracts, tests, logs, and runtime boundaries.
3. Form a specific question or hypothesis for each diagnostic probe.
4. Create the smallest useful standalone runtime test that can answer that question.
5. Execute it independently in CI and capture the relevant evidence.
6. Interpret the observation; eliminate or focus investigation areas based on evidence.
7. Repeat with the next most informative probe until the failure location and cause are sufficiently established.
8. Only then make a targeted implementation correction.
9. Run a focused verification test and a regression test for the corrected behaviour.
10. Continue through the independently inventoried test cases in batches of up to ten.
11. Once the individual checks are complete, perform the agreed broader end-to-end verification, including the Android emulator workflow where applicable.

## Engineering discipline

- Do not start by randomly editing code or trying speculative fixes.
- Do not change production behaviour merely to make an investigative test pass.
- Do not interpret an investigative failure without reading its purpose and captured evidence.
- Do not claim a suspected component is the root cause until the evidence supports that conclusion.
- Prefer the cheapest runtime probe that can distinguish between competing explanations.
- Preserve the exact logs, inputs, outputs, and environment needed to reproduce an observation.
- If evidence is inconclusive, state what remains unknown and design the next probe.
- Apply the repository's existing failure-escalation procedure: when repeated runs expose the same underlying failure, stop speculative retries and research the exact cause.

## Reporting format

For every independent CI, report:

| Field | Required content |
|---|---|
| CI / Test ID | Stable identifier |
| Purpose | Investigative, diagnostic, boundary, verification, or regression |
| Question | What this run is intended to establish |
| Commit | Exact commit SHA |
| Workflow run | GitHub Actions run ID and URL |
| Execution status | Completed, failed to execute, cancelled, etc. |
| Observation | Actual runtime evidence |
| Interpretation | What the result establishes and does not establish |
| Follow-up | Next probe, correction, verification, or no action |

## Non-negotiable distinction

**An investigative test is allowed to discover that the system is behaving incorrectly. That is often the reason it exists.** Its value is the information it provides. Verification tests, by contrast, are intended to establish that specified behaviour is correct.

The team must know which kind of test it is running before interpreting its result.
