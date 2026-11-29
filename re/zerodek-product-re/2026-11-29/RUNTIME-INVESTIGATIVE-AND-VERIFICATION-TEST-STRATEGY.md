# Runtime Test Strategy: Investigation and Verification

## Purpose

Testing in ZeroDeck is primarily about extracting useful information from the running application. Source code helps describe intent and form hypotheses; runtime evidence shows what actually happened. PASS/FAIL is secondary to the structured evidence that explains the behaviour. This applies to investigative tests and feature verification.

The guiding principle is:

**Runtime is the truth. Exercise the running system, extract evidence from each important stage, understand one identified problem, correct it, verify the correction with further runtime evidence, and then move to the next problem.**

## Two primary test purposes

### 1. Investigative tests (runtime intelligence / "espionage")

An investigative test is designed to reveal information about actual runtime behaviour. It is written because a failure or uncertainty needs to be understood. Its primary output is the information extracted, not a green or red status.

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

A verification test checks behaviour whose expected result is already defined. It must still extract and report runtime evidence for the important stages, including when the feature works. A PASS without evidence explaining what happened is not sufficient verification.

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
5. **Step-by-step runtime observations** — the exact information to extract at each important stage: input/event received; handler/function/service invoked; operation start/completion/result/error; relevant state before/after; outputs and side effects; and the final result.
6. **UI evidence where relevant** — whether elements/data were created; actual DOM or native view-hierarchy contents; visibility and usability (computed styles, bounds, clipping, overlap/occlusion, stacking and hit-testing where applicable); and screenshots/snapshots/traces where useful. DOM presence alone does not prove an element is visible.
7. **Expected observation** — what result would support or refute the hypothesis. For investigative tests, this may be a range of informative outcomes rather than a single pass condition.
8. **Interpretation** — what each outcome establishes, what it rules in/out, and what remains unknown.
9. **Evidence artifact** — a structured machine-readable report and concise human-readable summary, with relevant runtime artifacts. Raw logs may supplement but must not replace extracted observations.

Do not reduce an investigative result to "red means broken" or "green means correct." Explain what the observation establishes and what it does not establish.

A diagnostic CI can complete successfully while reporting that the system exhibited an unexpected condition, provided the test successfully captured and reported that condition. Keep separate:
- **execution status**: whether the diagnostic procedure ran and collected its evidence;
- **observed system behaviour**: what the running application actually did;
- **expected behaviour**: the defined result, where one exists;
- **interpretation**: what the evidence means and what remains unknown;
- **failure category**: application behaviour, test/harness, evidence collection, or CI/infrastructure.

A diagnostic probe may execute successfully while recording unexpected application behaviour. Do not fail evidence collection merely because it discovers an unexpected condition. Verification may record a behavioural mismatch, but must preserve the evidence explaining it.

## Independent CI execution

The execution unit is one independently identified test per CI run.

- One test case / diagnostic probe = one independent CI run and one independently reviewable result.
- Do not combine ten tests into one workflow run and call that ten independent CIs.
- Execute in focused batches of up to 30 independent CI runs, never more than 30. Do not fill a batch with unrelated tests merely to reach 30.
- A batch must focus on the current failure or one clearly related behaviour. Use only as many probes as are useful; stop when the evidence is sufficient to decide the next action.
- Review the batch's runtime evidence. If it establishes a cause, stop broad probing, correct that problem, and verify the correction before moving to a different problem.
- After a correction, run focused verification and appropriate regression probes, again collecting runtime evidence.
- Record each run independently, including its purpose, commit, run ID, outcome, observations, interpretation, and next action.

Batching is a scheduling and review discipline only. It does not change test independence.

The total number of runs must be derived from an inventory of actual test cases and diagnostic probes in the repository. Do not assume a fixed count. Do not count setup, fixtures, or prerequisites as tests unless they independently assert or investigate a behaviour.

## One-problem investigation sequence

1. Find or select one concrete failure or unexpected behaviour.
2. Describe the symptom and the specific uncertainty that needs to be resolved.
3. Inspect relevant implementation, contracts and runtime boundaries to form focused hypotheses; do not start investigating unrelated areas.
4. Create the smallest useful probes that can distinguish the possible causes. A focused batch may contain up to 30 independent CI runs, but every probe must relate to the current problem.
5. Execute each probe independently and collect structured runtime evidence from the actual boundary being tested.
6. Interpret the evidence. Distinguish an application issue from a test/harness issue, evidence-collection issue or CI/infrastructure issue.
7. Continue with only the next most informative probe(s) until the cause is sufficiently established. Do not continue broad investigation after the evidence is sufficient.
8. Make a targeted correction to the established cause. A practical runtime fix or workaround is acceptable when evidence supports it; do not pursue unrelated theoretical source-code perfection.
9. Run focused verification and regression checks. Capture what happens at runtime after the correction, including successful behaviour.
10. Confirm the issue is resolved or state precisely what remains unknown.
11. Only then select the next problem and begin another investigation round.

## Engineering discipline

- Do not start by randomly editing code or trying speculative fixes.
- Do not change production behaviour merely to make an investigative test pass.
- Do not interpret an investigative failure without reading its purpose and captured evidence.
- Do not claim a suspected component is the root cause until the evidence supports that conclusion.
- Prefer the cheapest runtime probe that can distinguish between competing explanations.
- Preserve the inputs, outputs, environment and structured runtime observations needed to reproduce and understand an observation. Capture logs as supporting evidence, not as a substitute for extracted information.
- For UI flows, distinguish event receipt, handler execution, state/data creation, DOM/view-hierarchy presence, actual visibility/usability, and final user-visible outcome. Capture the intermediate steps, not just the last screen.
- Collect evidence on successful paths as well as unsuccessful paths. Sanitize credentials, personal data and sensitive file contents.
- Never claim browser, emulator, physical-device or full user-experience behaviour from a lower-level mocked/unit test.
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
| Runtime evidence | Step-by-step structured observations, state, outputs and relevant snapshots/traces |
| Observation | What actually happened in the running target, including intermediate states and final user-visible outcome |
| Expected behaviour | The defined expectation, if this is a verification test |
| Interpretation | What the result establishes, rules in/out and does not establish |
| Failure category | Application, test/harness, evidence collection, or CI/infrastructure |
| Follow-up | Next probe, correction, verification, or no action |

## Non-negotiable distinction

**An investigative test is allowed to discover that the system is behaving incorrectly. That is often the reason it exists.** Its value is the information it provides. Verification tests, by contrast, are intended to establish that specified behaviour is correct.

The team must know which kind of test it is running before interpreting its result.
