# Owner Decision — GitHub Actions Credentials, Codespaces Preparation, Build Initiation and Task 2.7 Investigation

**Date:** 2026-11-30  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** ZeroDeck GitHub Actions workflows that create or prepare GitHub Codespaces, initiate application builds, and investigate Task 2.7 through runtime evidence

## Context

The original objective is to investigate why Task 2.7 is not working correctly after implementation. Implementation is not proof that the application works; the running application must be built, exercised and verified. GitHub Actions is being used to run focused investigation probes because running the full test process through a single slow workflow has been taking too long.

This record captures the Owner's decisions. It does not authorize unrelated workflow redesign or changes to product scope.

## Decisions

### 1. Keep credentials separate by purpose

- The GitHub Actions repository secret named `CHATGPT` is reserved exclusively for Codespaces work, including Codespaces creation, connection and preparation.
- The existing GitHub token secret remains the credential for ordinary GitHub operations and normal CI workflows.
- Do not substitute one credential for the other, use `CHATGPT` as the general CI token, or silently fall back from one to the other.
- Workflows must reference the appropriate secret for their purpose. Secret values must never be printed in logs or reports.

### 2. Codespace creation and preparation must finish before build initiation

The Codespaces preparation phase must:

1. Create the Codespace for the Task 2.7 investigation branch, or use an appropriate already-prepared Codespace when the workflow can positively identify it.
2. Wait until GitHub confirms that Codespace creation/start has actually completed and the Codespace is available.
3. Connect to the Codespace.
4. Verify the expected repository and branch.
5. Install the locked dependencies and prepare the environment required for the application build.
6. Verify and collect evidence that preparation has completed.

Creating the Codespace and immediately exiting is not completion of preparation. Creation, availability, connection and dependency/environment preparation are all within this phase's responsibility and must be awaited.

### 3. Application-build initiation has a separate stop condition

After Codespace preparation, the build-initiation phase must:

1. Connect to the prepared Codespace.
2. Issue the application build command in the Codespace terminal.
3. Launch the build so it can continue running in the Codespace independently of the GitHub Actions runner.
4. Wait only until there is reliable evidence that the build command was accepted/launched and the build process is running.
5. Capture the process identifier, command, initial output/log location and launch confirmation.
6. Stop the GitHub Actions workflow at that point and report that the build was initiated.

The workflow must not wait for the full application build to finish. The build may take approximately 10–30 minutes; the Owner will check its completion manually. The stop condition is confirmed build initiation, not build completion. Reporting initiation must never be represented as build completion or build success.

If the workflow cannot establish that the command was accepted/launched or is running, it must report that initiation could not be confirmed; it must not claim that the build started.

### 4. Task 2.7 investigation model: each CI workflow is an individual probe

The purpose of the CI workflows is to investigate Task 2.7, not merely to produce green or red CI badges.

- Each individual CI workflow/run is an independent investigation probe (a unit test for the particular question it is designed to examine).
- We expect to create and run many focused CI workflows because different workflows will investigate different parts or behaviours of the application.
- Each probe must have a clearly stated investigation question and a specific command or test to execute.
- Each probe connects to the prepared Codespace and runs its investigation command in the Codespace terminal, against the running application or the relevant runtime environment.
- Each probe collects the actual terminal output and other relevant runtime information, then returns/preserves that evidence for review.
- A probe must not be treated as useful merely because its GitHub Actions job is green. Its primary deliverable is the evidence it gathered.
- Probes must remain independently identifiable and reviewable. Do not collapse different investigation questions into one opaque result.
- Do not start the investigation probes until the application build is ready for testing. The current preparation/build-initiation operation stops after confirmed launch so the Owner can check the long-running build; investigation execution is a later phase.

The investigation probes should be selected to answer concrete questions about Task 2.7. Examples of evidence include actual application/runtime state, command output, API request/response details, process/service state, logs, errors, warnings, data/state changes and relevant execution metadata. The specific command and evidence depend on the question being investigated.

### 5. Evidence collection and diagnostic reporting are mandatory

Every workflow covered by this decision must collect relevant execution evidence and explain what actually happened. Depending on the operation, evidence includes API responses and HTTP status codes, Codespace lifecycle/state, connection and preparation results, commands executed, process/launch information, terminal output, step outcomes, logs, errors and relevant execution metadata.

- Reports must describe the actual outcome, not merely say PASS or FAIL.
- Successful reports must explain the actions completed and provide the evidence supporting the stated completion boundary.
- Failure reports must identify the actual failure and include the diagnostic evidence available.
- Each information-extraction step must have error handling and an alternative/fallback evidence-collection attempt where practical.
- If extraction succeeds, report the extracted information.
- If extraction fails, report what was attempted and the observed reason for failure; try an alternative source where possible.
- If information remains unavailable, explicitly identify what could not be retrieved and why, if known.
- An evidence-collection failure is itself reportable. Do not silently discard it, invent missing values, or treat missing evidence as proof of success.
- Sanitize credentials and sensitive values in all logs and reports.

### 6. Meaning of an instruction to execute or run a workflow

When the Owner asks an agent to execute/run a workflow, the agent must trigger it, monitor/poll it until the workflow reaches its defined completion state, retrieve the relevant logs and diagnostics, and inspect the actual evidence.

The exception is the application-build initiation phase in Decision 3: its defined completion state is confirmed build initiation, not completion of the long-running build itself.

Where evidence reveals a correctable workflow or implementation error within the authorized task, diagnose it, make the appropriate correction, and rerun the relevant workflow. Do not stop merely because a run was queued, started, or created a Codespace.

### 7. Completion must be judged against the assigned task's stop condition

- A queued workflow is not a completed workflow.
- A created Codespace is not a prepared environment.
- A prepared environment is complete only after connection, dependency/environment preparation and readiness verification have finished.
- A build-initiation phase is complete only after build launch has been confirmed; it must not claim the build itself completed.
- An investigation probe is complete only when its intended command/test has run and its evidence has been collected or the evidence-collection failure has been explicitly reported.
- Never report a stronger outcome than the evidence establishes.

## Consequences

- Keep the `CHATGPT` secret isolated to Codespaces operations and retain the existing GitHub token secret for normal GitHub/CI operations.
- Make workflow stop conditions explicit and specific to the task being executed.
- Codespaces preparation must wait for readiness; build initiation must stop after confirmed launch.
- Each Task 2.7 CI workflow/run must answer a distinct investigation question and execute its command/test in the Codespace terminal, returning evidence.
- All covered workflows must provide useful success and failure diagnostics, including fallback evidence collection and explicit disclosure of unavailable information.
- Agents must inspect execution results and evidence before reporting completion.
- This decision records operating requirements; workflow implementation and execution must be verified separately.

## Related records

- [Decision index](README.md)
- [Outcome 2.7 investigation, fix and verification](2026-11-30-outcome-2-7-investigate-fix-verify-decision.md)
- [Implementation completion requires verified working behaviour](2026-11-29-implementation-completion-requires-verification.md)
- [Runtime-evidence-first testing and investigation rounds](2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md)
