# GitHub Actions as the Remote Test and Capture Environment

**Date:** 2026-11-27  
**Decision:** Owner-approved working procedure  
**Status:** Adopt for the renewed Phase 7 investigation and future implementation work

## 1. Purpose

Use GitHub Actions hosted runners as the remote, configurable execution environment whenever the current ChatGPT sandbox cannot provide the required operating system, dependency, browser, emulator, service, or test capability.

The owner intends to develop ZeroDeck using an iPhone, ChatGPT, and GitHub as the primary working setup. The phone is the control surface; repository changes, workflows, logs, artifacts, and test results are handled through GitHub.

This is an execution strategy, not a claim that every test is automatically possible or that GitHub-hosted runners have no limits.

## 2. Operating rule

1. First determine whether a test is practical and reliable in the current sandbox.
2. If the sandbox lacks a required capability, do not silently omit the test. Design a GitHub Actions workflow for it.
3. Pin the target revision, toolchain, dependencies, test inputs, and workflow version where practical.
4. Run the workflow on an appropriate GitHub-hosted runner. Install the required dependencies in the workflow rather than relying on the ChatGPT sandbox.
5. Collect and inspect the exit status, logs, test reports, screenshots, videos, traces, network evidence where appropriate, and other artifacts.
6. Diagnose failures, change the test or implementation as evidence warrants, and rerun.
7. Record what was actually tested, what passed or failed, what was not tested, and why.
8. Continue with other feasible targets when one target is blocked. Do not spend excessive time forcing an unavailable path.

A green workflow is evidence only for the tests it actually executed. It is not proof that untested behaviours or all 15 facets are correct.

## 3. Test and capture capabilities

Use the tool that matches the target:

- **Browser UI:** Playwright in headless browsers for navigation, interaction, DOM/accessibility inspection, viewport/responsive states, screenshots, screenshot comparison, traces, and video.
- **API and service behaviour:** HTTP/API integration tests, contract tests, mocked-provider tests, and authorized live integration tests.
- **Data and persistence:** disposable databases/services, migrations, schema checks, state setup, persistence/restart checks, and cleanup.
- **Background work and messaging:** service containers, queues, workers, scheduled jobs, retries, and failure injection where supported.
- **Native mobile:** Android emulator/device workflows and suitable mobile automation where the runner supports the required SDK/emulator setup. Playwright is not a substitute for native-app UI automation.
- **Build, security, and performance:** platform toolchains, static checks, dependency checks, controlled test fixtures, and bounded measurements.
- **Deployment:** explicitly invoked deployment workflows to an approved environment, with post-deployment smoke tests.

The capture should produce evidence usable by the Software Rules model: scenario, target revision/build, environment, actor, preconditions, exact inputs, ordered actions, observed state/transitions, expected-vs-actual result, timestamps, artifacts, provenance, limitations, and unresolved properties.

## 4. UI evidence procedure

For browser-rendered interfaces:

1. Start the application in the workflow.
2. Wait for a defined readiness condition, not an arbitrary assumption.
3. Execute each documented UI scenario and branch.
4. Capture screenshots at specified viewport sizes and relevant states.
5. Capture Playwright traces and videos when they add diagnostic value.
6. Compare screenshots against approved baselines using a declared comparison method and tolerance.
7. Preserve browser console errors, failed requests, and relevant accessibility/DOM observations.
8. Record dynamic regions, fonts, animation, platform differences, and other sources of non-determinism instead of hiding them.

The Next.js preview/source in the product-reference fork may be browser-tested as a rendering of that reference implementation. Such results remain evidence about the reference preview, not proof of the eventual native ZeroDeck application. The Expo/React Native native UI requires an appropriate native test path.

## 5. Integrations and secrets

GitHub Actions may test integrations such as Supabase, Sanity, and external APIs when the owner configures the required credentials and the target environment is authorized.

- The owner supplies secrets through GitHub Actions Secrets or approved environment-scoped secrets. Never request, commit, print, echo, or place secret values in artifacts.
- Use dedicated test projects/accounts and least-privilege credentials, separate from production.
- Prefer disposable test data and deterministic fixtures. Clean up test resources.
- Separate mocked/contract tests from live-provider tests; label the evidence correctly.
- Live calls may incur cost, disclose submitted data to a provider, create records, send messages, or trigger rate limits. Record those effects and obtain owner approval for the specific test when needed.
- Do not run destructive tests against production data or services.
- If secrets or integration access are unavailable, record the exact blocker and continue with tests that do not require them.

The presence of a secret does not itself authorize every use of the connected service.

## 6. Deployment workflow

GitHub Actions can also perform deployment when a workflow and credentials are configured.

- Deployment must be an explicit, auditable workflow action (for example, a manual workflow dispatch or approved release trigger).
- Default testing and pull-request workflows must not deploy to production.
- Use a staging/test environment by default.
- Protect production environments with GitHub environment restrictions and required approvals where available.
- Scope deployment credentials to the minimum required permissions.
- Record the commit, target environment, workflow run, deployment result, and post-deployment smoke-test result.
- Do not claim a deployment succeeded until the workflow reports success and the deployed target is verified.

## 7. Runner limits, ownership, and safety

GitHub-hosted runners are configurable virtual machines, not unrestricted machines. Available operating systems, hardware, permissions, networking, storage, execution time, concurrency, billing/usage quotas, and emulator support depend on runner type and GitHub plan/policy. Some tests may still require self-hosted hardware, a physical device, a paid service, or a separately provisioned lab.

For reverse-engineering or behavioural analysis, treat the uploaded RE-agent ownership restriction as a strict protective default. The owner deliberately made it absolute because agents may misread intent or take liberties; when a rule says stop/consult, the agent must stop and ask rather than infer authorization. The owner—not the agent—decides whether to grant a scoped exception. An explicit owner authorization may override the default only for the named target, revision, actions and limits recorded in a durable decision record. Do not infer authorization from public availability, a repository, a fork, a licence, or GitHub access. If no explicit authorization exists, do not perform the restricted action; record the blocker and continue with unrelated eligible work. For the current renewed Phase 7, the owner has explicitly authorized ordinary inspection/build/test/research against the three pinned repositories listed in `OWNER-AUTHORIZATION-PHASE-7-OPEN-SOURCE-TESTING.md`. That authorization does not permit malware execution, live attacks, upstream publication, provider calls, unrelated targets, or code/dataset redistribution.

For suspicious files or malware, a GitHub-hosted runner is not automatically a verified isolated lab. A fresh hosted VM may be suitable for ordinary builds/tests of authorized own software, but it does not by itself prove the required no-host-share/no-bridged-network/snapshot/teardown properties. Never execute untrusted samples merely because the job runs in GitHub Actions. Follow the uploaded RE-agent named-lab requirements and stop if the isolation facts cannot be verified.

Do not expose secrets to untrusted pull-request code. Avoid privileged workflows and broad write permissions. Pin third-party actions to immutable revisions where practical, and review actions and scripts before running them.

## 8. Evidence and reporting rules

Every workflow-based finding must identify:

- repository and exact target commit/ref;
- workflow file revision and run URL/ID;
- runner image/OS and relevant tool versions;
- commands, test scenarios, fixtures, and configuration (excluding secrets);
- result, logs, reports, screenshots/videos/traces and artifact locations;
- whether execution was local, GitHub-hosted, self-hosted, mocked, or against a live provider;
- side effects, cleanup/teardown, limitations, skipped tests, and unresolved questions.

Keep evidence classes distinct: runtime-observed behaviour, source-derived rules, documented external contracts, owner-declared intent, inference, and unknown. Reference-project results do not become ZeroDeck requirements automatically.

## 9. Failure escalation, root-cause research, and test-cost control

This section is mandatory for implementation and CI troubleshooting. Its purpose is to stop repeated speculative edits and prevent expensive emulator/E2E runs from being used as the first diagnostic tool.

### 9.1 Failure counting

1. Track failures by the underlying issue, not merely by workflow-run number. Repeated manifestations of the same suspected root cause across different runs count together.
2. Keep unrelated failures separate. For example, a formatting failure and an Android dependency-resolution failure are different failure tracks.
3. Record each occurrence with the commit SHA, workflow/run URL and ID, failing job/step, exact error, relevant log excerpt, and whether the failure occurred before or during the target test.
4. A retry that repeats the same error is another occurrence; it is not evidence that the issue has been fixed.
5. Do not wait for three failures when the evidence already establishes a root cause or a clear blocker. The threshold is an escalation ceiling, not a target.

### 9.2 Mandatory research threshold

When the same underlying issue has failed up to three times, stop trial-and-error implementation changes. Before another expensive run:

1. Research the exact error and affected toolchain, dependency, platform, configuration, or API.
2. Prefer official documentation, release notes, upstream issue trackers, maintainers' guidance, and reproducible reports from established sources.
3. Inspect the repository's actual source, lockfiles, build scripts, workflow configuration, environment variables, dependency versions, and relevant history.
4. Compare the observed failure against the documented expected behaviour and known compatibility constraints.
5. Identify the earliest point where expected behaviour diverges from actual behaviour.
6. Write down the root-cause conclusion and evidence. If the evidence is insufficient, state **root cause inconclusive**, list the plausible candidates and the evidence for/against each, and identify the smallest diagnostic needed. Do not present a guess as fact.
7. Only then propose a targeted correction. Explain why that change addresses the evidenced cause and what test will falsify the diagnosis if it is wrong.

No speculative dependency upgrades, workflow rewrites, selector changes, or broad refactors merely to see whether the next run passes.

### 9.3 Test in cost-efficient layers

After identifying the failure class, run the cheapest relevant checks first, in this order where applicable:

1. **Static and configuration checks:** formatting, lint, configuration/schema validation, workflow YAML validation, dependency/lockfile consistency, and static analysis.
2. **Focused unit tests:** the smallest test set covering the affected function, module, state transition, or contract.
3. **Type and build checks:** type-checking, compilation, package/build checks, and dependency resolution for the affected target.
4. **Focused integration/contract tests:** only the services and boundaries implicated by the failure, using deterministic fixtures or mocks where appropriate.
5. **Broader regression suite:** the relevant package or application suite after targeted checks pass.
6. **Expensive end-to-end/device tests:** browser E2E, Android emulator, or physical-device tests only after lower-cost relevant checks pass and the target build is ready.

This is a cost-aware sequence, not a rigid requirement to run irrelevant checks. Select checks that can actually detect the suspected failure. A test that does not exercise the affected code is not meaningful evidence.

### 9.4 Expensive E2E/emulator gate

Before launching an expensive Android emulator/E2E workflow:

- confirm the exact commit and workflow revision to be tested;
- confirm formatting/lint/configuration checks and relevant unit tests pass;
- confirm dependency resolution and the relevant production/test APK build pass, unless the build itself is the specific target under diagnosis;
- confirm the test selector/accessibility contract and fixture assumptions are checked at a lower-cost level where feasible;
- confirm the workflow will execute the intended scenario rather than fail earlier on a known unrelated gate;
- state what new evidence this run is expected to provide.

If a prerequisite fails, fix or diagnose that prerequisite first. Do not launch another 20–30 minute emulator run merely to rediscover a known formatting, dependency, or compilation error.

### 9.5 Correction and regression discipline

For every correction, record:

- observed failure and supporting evidence;
- root cause or explicitly qualified hypothesis;
- files/configuration changed and why;
- focused test that demonstrates the correction;
- relevant regression test and result;
- remaining risks and untested paths.

A green unit test does not prove the full application works. A successful APK build does not prove the UI flow works. An emulator test that never reaches the target scenario does not verify that scenario. Report the exact scope of each result.

### 9.6 Run-completion handoff and waiting

When a long-running workflow is already in progress and the owner says to wait for its completion notification, do not repeatedly poll, launch replacement runs, or start another expensive workflow. Wait for the owner to report that the run has finished. Once notified:

1. inspect and document that run's final status, logs and artifacts;
2. identify the first failing step and classify the failure;
3. update the failure count for the relevant underlying issue;
4. apply the research threshold and cost-efficient test sequence above;
5. report the evidence and proposed next action before another expensive run.

The owner should not have to spend time waiting for redundant runs or repeatedly restating this procedure.

## 10. Renewed Phase 7

The previous Phase 7 closeout remains a valid record of the bounded investigation performed under the earlier environment. It is not erased or rewritten as if GitHub Actions had been used then.

The owner has now directed a renewed Phase 7 pass using GitHub Actions for previously skipped execution paths where feasible, and explicitly authorized ordinary testing of the three pinned prior-art repositories under the scoped authorization record. The renewed pass must:

1. Re-read the Phase 3 target register, prior Phase 7 preflight, available-runtime-evidence report, observation map, closeout, and governing safety constraints.
2. Apply the owner authorization record to SRC-01 Hypatia, SRC-02 HypatiaDatabases and SRC-06 ClamAV at their exact pinned revisions. Proceed with ordinary build/test/research only within the recorded limits. The uploaded absolute restriction remains the default for every unlisted target or out-of-scope action; consult the owner rather than inferring an exception.
3. Prioritize the skipped Hypatia Android build/test path, HypatiaDatabases generator path, ClamAV local build/test path, UI/browser capture of the reference preview where useful, and authorized integration/provider paths.
4. Use exact pinned revisions for any target that becomes eligible for execution, and preserve upstream CI evidence separately from newly initiated investigation runs.
5. Avoid external feed publication or other side effects unless the workflow can safely isolate them or the owner explicitly authorizes the action.
6. Treat Web Risk live calls as requiring owner-supplied credentials/project and explicit approval for URL disclosure and potential cost.
7. Record any path still blocked by runner limitations, missing credentials, missing authorization, unsupported hardware, or safety constraints; continue with remaining targets.
8. Update the observation map, evidence register, traceability, and Software Rules capture only where the evidence actually supports a ZeroDeck rule. Do not transfer reference-project behaviour into ZeroDeck requirements.
9. Reassess all seven MVP scenarios and all 15 facets. Preserve unknowns where no valid evidence exists.

**Important boundary:** this renewed prior-art investigation can improve reference evidence and test procedures. It still cannot establish actual ZeroDeck runtime behaviour where no ZeroDeck implementation/build exists. Actual product conformance capture must be performed against the implemented ZeroDeck target when available.

## 11. Current status

- This procedure is recorded and adopted.
- The previous bounded Phase 7 closeout is preserved as historical evidence.
- First-party Playwright runner smoke passed three times, with screenshot, video and trace artifacts uploaded; final run pinned `ubuntu-26.04`, Playwright `1.65.1`, and the upload action. See `PHASE-7-RUNNER-SMOKE-REPORT.md`. A pinned multi-target workflow is now added at `.github/workflows/phase7-prior-art-tests.yml` for Hypatia, HypatiaDatabases and ClamAV.
- Renewed Phase 7 remains active. New execution against the three listed prior-art targets is owner-authorized within the scoped decision record; other third-party targets remain subject to the strict default and explicit consultation. Actual ZeroDeck runtime capture awaits the first-party app implementation.
- ZeroDeck remains incomplete and not replication-sufficient until required properties are supported by evidence and the relevant target scenarios are executed.
