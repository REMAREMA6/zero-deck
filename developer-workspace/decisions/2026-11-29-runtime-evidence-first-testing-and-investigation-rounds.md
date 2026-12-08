# Decision — Runtime-Evidence-First Testing and One-Problem Investigation Rounds

**Decision ID:** ZD-WF-DEC-2026-11-29-06  
**Date:** 2026-11-29  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** ZeroDeck investigation tests, verification tests, CI execution, runtime evidence and problem-resolution workflow

## Context

The existing testing approach places too much emphasis on whether a test or GitHub Actions run reports PASS or FAIL. That status alone does not explain what the application actually did. Source code describes intended implementation; the running application reveals the real behaviour and user experience.

The Owner wants tests to act as information-gathering instruments. They must extract evidence from runtime so that the observed sequence and state help identify what needs to be corrected. This applies both when investigating an unknown problem and when verifying a newly implemented or corrected feature.

The Owner also requires a round-based resolution process: investigate one identified problem, establish its cause, correct it, verify the correction, and then move to the next problem. Do not investigate every possible issue before fixing the first established one.

## Decisions

### 1. Runtime behaviour is the primary truth for testing

- Source code may help form hypotheses and locate relevant instrumentation points, but source inspection alone does not prove the actual user experience.
- Tests must exercise the running target at the level appropriate to the question and collect evidence of what actually happened.
- Prefer direct runtime observations over conclusions inferred from source code, a GitHub run's final status, or unstructured error logs.
- Do not claim real-device, emulator, browser, or end-to-end behaviour from a unit test or mocked adapter test. State exactly which runtime boundary was exercised.

### 2. Every investigation and verification test must extract useful runtime information

PASS/FAIL is a secondary summary. The primary output is structured, reviewable evidence that explains the behaviour observed during execution.

For each important stage of the exercised flow, capture applicable information such as:

- whether the initiating user action or input was received;
- which event handler, callback, function or service was invoked;
- relevant sanitized inputs and parameters;
- whether each operation started, completed, returned, threw or timed out;
- state before and after important transitions;
- data, objects, menu items, records or other outputs created;
- whether expected elements or data reached the rendered DOM or platform view hierarchy;
- what the DOM/view hierarchy actually contained;
- whether UI elements were visible and usable, not merely present: visibility, computed styles, bounds, position, clipping, overlap/occlusion, stacking and hit-testing where relevant;
- relevant browser/device console output, network requests/responses, persistence effects, platform events and errors;
- screenshots, DOM snapshots, accessibility/view-hierarchy snapshots, traces or other runtime artifacts where they materially help explain the result;
- the final state and user-visible outcome.

The exact evidence depends on the behaviour under investigation. Do not collect irrelevant data merely to make reports longer. Sanitize secrets, credentials, personal data and sensitive file contents.

A test must produce a machine-readable evidence report or equivalent structured artifact, with a concise human-readable summary. Raw logs may supplement the report but are not a substitute for extracted observations and interpretation.

This requirement applies to successful as well as unsuccessful execution. A successful verification must explain what happened and provide evidence for the important stages; it must not merely say PASS.

### 3. Separate execution, observed behaviour and interpretation

Every report must distinguish:

1. **Test/CI execution:** Did the probe run and collect its evidence successfully?
2. **Observed runtime behaviour:** What did the application actually do at each relevant stage?
3. **Expected behaviour:** What should have happened, where an expectation is defined?
4. **Interpretation:** What does the evidence establish, what does it rule out, and what remains unknown?
5. **Conclusion:** Is there an application issue, a test/harness issue, an evidence-collection issue, an infrastructure/workflow issue, or no discrepancy?

An investigative probe can execute successfully and report unexpected application behaviour. Do not fail the evidence-gathering process merely because it discovered an unexpected condition. Verification tests may additionally report a behavioural mismatch, but must preserve the runtime evidence that explains it.

Never treat a red GitHub run as automatic proof of an application defect, or a green run as proof of the complete user experience.

### 4. Resolve one identified problem at a time

Use this sequence:

1. Find or select one concrete failure or unexpected behaviour.
2. Investigate that problem using runtime evidence.
3. Establish its cause as far as the evidence permits; state any remaining uncertainty.
4. Make a targeted correction to the cause.
5. Run focused verification/regression checks and collect runtime evidence showing what changed.
6. Confirm whether the problem is resolved.
7. Only then move to the next identified problem and begin another investigation round.

Do not investigate every possible problem before correcting the first sufficiently understood one. Do not spend time proving unrelated features while an identified problem remains unresolved. Do not make speculative production edits just to turn a test green.

The goal is reliable real-world behaviour. A practical, targeted runtime fix or workaround is acceptable when supported by evidence. Do not pursue theoretical source-code perfection or unrelated refactoring as a substitute for solving the observed problem. Do not conceal the cause or weaken a meaningful safety/security requirement merely to make a symptom disappear.

### 5. CI batches must be focused and independently reviewable

- One independently identified probe/test case = one independent GitHub Actions workflow run and one reviewable evidence result.
- A batch may contain **up to 30 independent CI runs**, never more than 30, as directed by the Product Owner.
- A batch must be focused on the current failure or the specific behaviour being investigated. Do not fill a batch with unrelated tests just to reach 30.
- Use only as many probes as are useful to answer the current investigation questions. Stop when the evidence is sufficient to establish the next action.
- Review the batch evidence before deciding on further probes.
- If the evidence identifies a cause, stop broad probing, correct that problem, and verify the correction before moving to another problem.
- After a correction, use focused verification and appropriate regression probes; these also produce runtime evidence.
- Keep each CI's purpose, question, inputs, commit, workflow run, evidence and interpretation independently traceable.

GitHub's published standard GitHub-hosted runner concurrency is plan-dependent: Free 20, Pro 40, Team 60 and Enterprise 500 total concurrent jobs. Therefore, a 30-run batch is within the documented workflow scale, but it does not mean 30 jobs will execute simultaneously on every plan. On a Free plan, up to 20 standard jobs can run concurrently and the remainder may wait for runner capacity. Standard GitHub-hosted runners are free for public repositories. Check current account/repository limits and actual scheduling; never promise simultaneous execution.

### 6. Test level must match the claim

Unit, integration, browser, emulator and physical-device tests answer different questions. Evidence reports must identify the actual environment and boundary exercised.

- A mocked unit test can establish the behaviour of the tested code under its mock conditions; it cannot establish the real platform's behaviour.
- A browser test can inspect actual DOM/rendering/visibility in that browser session.
- An emulator test can establish behaviour in the stated emulator configuration.
- A physical-device test can establish behaviour on the stated device/configuration.

Use the closest practical runtime environment to the user-visible behaviour being investigated. If a lower-level test is used first to narrow the problem, state its limits and do not overclaim.

### 7. Preserve evidence and make it useful for the next decision

Each CI result must retain:
- stable test/probe ID and primary question;
- investigation round and purpose;
- commit SHA and workflow run URL;
- environment and relevant configuration;
- step-by-step structured runtime observations;
- relevant screenshots, snapshots, traces or other artifacts;
- execution status, observed behaviour, interpretation and limitations;
- follow-up action and the reason for it.

Evidence collection must still run when the tested behaviour fails, wherever technically possible. A failure in the evidence collector or artifact upload must be reported separately from the application observation.

## Consequences

- Update the runtime test strategy, test inventory and round records to follow this decision.
- Revisit the first ten failed CI runs. Establish which observations concern ZeroDeck and which failures came from the test harness, evidence upload or CI infrastructure. Do not infer application success from a selected test's green line alone.
- Improve the standalone CI harness so it records the selected test's actual execution separately from skipped tests and uses valid artifact names.
- Design the next CI batch around one current investigation, with no more than 30 independent runs and useful runtime evidence from every run.
- After the cause of a problem is established, correct and verify it before starting a different investigation.

## Related records

- [Decision index](README.md)
- [Runtime Test Strategy: Investigation and Verification](../../re/zerodek-product-re/2026-11-29/RUNTIME-INVESTIGATIVE-AND-VERIFICATION-TEST-STRATEGY.md)
- [Round 001 — Ten Independent Runtime Test CIs](../../re/zerodek-product-re/2026-11-29/ROUND-001-TEN-INDEPENDENT-CI-RUNS.md)
- [GitHub Actions limits](https://docs.github.com/en/actions/reference/limits)
- [GitHub Actions billing and usage](https://docs.github.com/en/actions/concepts/billing-and-usage)
