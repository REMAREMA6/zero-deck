# Owner Decision — GitHub Actions Credentials, Codespaces Preparation and Build Initiation

**Date:** 2026-11-30  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** ZeroDeck GitHub Actions workflows that create or prepare GitHub Codespaces, initiate application builds, and report execution results

## Context

The Owner clarified the intended separation between credentials and the completion boundary of CI workflows. A workflow is a task executor: it must complete the task assigned to it, but it does not have to wait for every downstream operation to finish. In particular, preparing a Codespace and initiating a potentially long-running application build are different tasks with different stop conditions.

This record captures the Owner's decisions. It does not authorize unrelated workflow redesign or changes to product scope.

## Decisions

### 1. Keep credentials separate by purpose

- The GitHub Actions repository secret named `CHATGPT` is reserved exclusively for Codespaces work, including Codespaces creation, connection and preparation.
- The existing GitHub token secret remains the credential for ordinary GitHub operations and normal CI workflows.
- Do not substitute one credential for the other, use `CHATGPT` as the general CI token, or silently fall back from one to the other.
- Workflows must reference the appropriate secret for their purpose. Secret values must never be printed in logs or reports.

### 2. Codespace creation and preparation must finish before its workflow stops

The Codespaces preparation workflow must:

1. Request creation of the Codespace.
2. Wait until GitHub confirms that Codespace creation has actually completed and the Codespace is available.
3. Connect to the created Codespace.
4. Install and prepare the required dependencies and environment.
5. Verify and collect evidence that the environment is ready.
6. Finish and report the actual result.

Creating the Codespace and immediately exiting is not completion of this task. Codespace creation, connection and environment preparation are all within this workflow's responsibility and must be awaited.

### 3. Application-build initiation has a different stop condition

The application-build initiation workflow must:

1. Connect to the already prepared Codespace.
2. Issue the application build command.
3. Wait only until the command has actually been accepted/launched and there is evidence that the build process is running.
4. Stop the workflow at that point and report that the build was initiated.

The workflow must not wait for the full application build to finish. The build may take approximately 10–30 minutes; the Owner will inspect its completion manually. Reporting build initiation must not be represented as build completion or build success.

If the workflow cannot establish that the command was accepted/launched or is running, it must report that it could not confirm initiation; it must not claim that the build started.

### 4. Evidence collection and diagnostic reporting are mandatory

Every workflow covered by this decision must collect relevant execution evidence and explain what actually happened. Depending on the operation, evidence includes API responses and HTTP status codes, Codespace lifecycle/state, connection and preparation results, command launch/process information, step outcomes, logs, errors and relevant execution metadata.

- Reports must describe the actual outcome, not merely say PASS or FAIL.
- Successful reports must explain the actions completed and provide the evidence supporting the stated completion boundary.
- Failure reports must identify the actual failure and include the diagnostic evidence available.
- Each information-extraction step must have error handling and an alternative/fallback evidence-collection attempt where practical.
- If extraction succeeds, report the extracted information.
- If extraction fails, report what was attempted and the observed reason for failure; try an alternative source where possible.
- If information remains unavailable, explicitly identify what could not be retrieved and why, if known.
- An evidence-collection failure is itself reportable. Do not silently discard it, invent missing values, or treat missing evidence as proof of success.
- Sanitize credentials and sensitive values in all logs and reports.

### 5. Meaning of an instruction to execute or run a workflow

When the Owner asks an agent to execute/run a workflow, the agent must trigger it, monitor/poll it until the workflow reaches its defined completion state, retrieve the relevant logs and diagnostics, and inspect the actual evidence.

The exception is the application-build initiation workflow in Decision 3: its defined completion state is confirmed build initiation, not completion of the long-running build itself.

Where evidence reveals a correctable workflow or implementation error within the authorized task, diagnose it, make the appropriate correction, and rerun the relevant workflow. Do not stop merely because a run was queued, started, or created a Codespace.

### 6. Completion must be judged against the assigned task's stop condition

- A queued workflow is not a completed workflow.
- A created Codespace is not a prepared environment.
- A prepared environment is complete only after connection, dependency/environment preparation and readiness verification have finished.
- A build-initiation workflow is complete only after build launch has been confirmed; it must not claim the build itself completed.
- Never report a stronger outcome than the evidence establishes.

## Consequences

- Keep the `CHATGPT` secret isolated to Codespaces operations and retain the existing GitHub token secret for normal GitHub/CI operations.
- Make workflow stop conditions explicit and specific to the task being executed.
- Codespaces preparation must wait for readiness; application-build initiation must stop after confirmed launch.
- All covered workflows must provide useful success and failure diagnostics, including fallback evidence collection and explicit disclosure of unavailable information.
- Agents must inspect execution results and evidence before reporting completion.
- This decision records operating requirements; it does not itself change workflow implementation.

## Related records

- [Decision index](README.md)
- [Implementation completion requires verified working behaviour](2026-11-29-implementation-completion-requires-verification.md)
- [Runtime-evidence-first testing and investigation rounds](2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md)
