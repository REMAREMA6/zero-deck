# ZeroDeck — Project Continuity & New-Chat Handoff

**Snapshot date:** 2026-11-29  
**Repository:** https://github.com/REMAREMA6/zero-deck  
**Default working branch:** `main`  
**Purpose:** Give a fresh ChatGPT session enough project-specific context to resume responsibly without depending on the previous chat.  
**Status:** Living handoff snapshot. The GitHub repository and its current records remain authoritative; re-check them before acting.

> **Current-status addendum — 2026-12-04 (supersedes the historical active-work/status snapshots below):** The Developer tracker now records 18 Done, 13 Partial, 4 Blocked and 18 Not Started across 53 outcomes. Outcome 2.7 is **Done** on the basis of the Owner's manual verification of the installed E2E APK across SCR-02–SCR-09 (finding F1 in `engineering-system/facts/findings.md`). Automated Android Maestro/SAF-picker verification remains flaky and is not claimed as passed. Finding F2 (navigation back-stack/hardware-back UX gap) remains a separate open product decision, not a 2.7 acceptance failure. The 2026-11-29 snapshot sections below are historical context; use the current [Developer tracker](tasks/implementation-tracker.md), [task breakdown](tasks/todo.md), [Architect tasks](../openspec/changes/core-product-architecture/tasks.md), [OpenSpec registry](../openspec/tasks-registry.md) and [outcome 2.7 report](reports/2026-11-29-outcome-2-7-implementation-plan.md) for current status. The next eligible Developer outcome must be selected from remaining incomplete work after dependency review; do not resume 2.7.

> **Important:** This is not a replacement for the project tracker, architecture, decisions, Software Rules, or test evidence. It is a map of those sources, a summary of durable context, and a precise handoff of the work that was active when this snapshot was written.

---

## 1. Start here — mandatory first-session procedure

Do not start coding, changing architecture, launching tests, or proposing product decisions immediately after reading this handoff.

1. Confirm the repository is `REMAREMA6/zero-deck`, inspect the current `main` revision, and check for new commits/changes since this snapshot.
2. Read, in order:
   - [`README.md`](../README.md)
   - [`RULES.md`](../RULES.md)
   - [`PLAN.md`](../PLAN.md)
   - [`TRACKER.md`](../TRACKER.md) — historical Reverse Engineering (RE) assignment tracker, not the Developer's day-to-day tracker.
   - [`developer-workspace/README.md`](README.md)
   - [`developer-workspace/tasks/implementation-tracker.md`](tasks/implementation-tracker.md) — Developer's implementation and verification status.
   - [`developer-workspace/tasks/todo.md`](tasks/todo.md) — detailed Developer checklist.
   - [`developer-workspace/plans/core-product.md`](plans/core-product.md) — Developer execution plan.
   - [`openspec/tasks-registry.md`](../openspec/tasks-registry.md)
   - [`openspec/changes/core-product-architecture/proposal.md`](../openspec/changes/core-product-architecture/proposal.md), [`design.md`](../openspec/changes/core-product-architecture/design.md), and [`tasks.md`](../openspec/changes/core-product-architecture/tasks.md).
3. Read the **complete current** `software-rules/` collection as required by Owner decision `ZD-WF-DEC-2026-11-29-04`. At minimum, begin with [`software-rules/README.md`](../software-rules/README.md), [`ORIGIN-AND-OWNERSHIP.md`](../software-rules/ORIGIN-AND-OWNERSHIP.md), [`SCOPE.md`](../software-rules/SCOPE.md), [`SCENARIOS.md`](../software-rules/SCENARIOS.md), [`OWNER-RULES.md`](../software-rules/OWNER-RULES.md), [`PRODUCT-MATERIAL-RULES.md`](../software-rules/PRODUCT-MATERIAL-RULES.md), [`FACET-MAP.md`](../software-rules/FACET-MAP.md), [`PAYLOAD-MAPPING.md`](../software-rules/PAYLOAD-MAPPING.md), [`PROPERTY-INVENTORY.md`](../software-rules/PROPERTY-INVENTORY.md), [`EVIDENCE.md`](../software-rules/EVIDENCE.md), [`OPEN-PROPERTIES.md`](../software-rules/OPEN-PROPERTIES.md), [`RULE-TRACEABILITY.md`](../software-rules/RULE-TRACEABILITY.md), and `capture.json`. Follow links to relevant underlying evidence and decisions; this list is not permission to skip the rest of the collection.
4. Read the predecessor workspaces and deliverables relevant to the task: `re/zerodek-product-re/`, `product-management/`, `developer-workspace/`, and the current OpenSpec architecture. Do not rely on this summary instead of reading the relevant original artifacts.
5. Inspect current source code, test files, workflows, decision records, and existing evidence for the task. Verify what is implemented and what actually passed; do not infer from checkboxes alone.
6. Update the Developer-owned tracker and task breakdown when work starts, changes status, becomes blocked, or completes. Do not use the RE tracker as a substitute.

If this handoff conflicts with newer repository evidence, the repository must be reconciled and the discrepancy recorded. Never silently choose whichever version is more convenient.

## 2. What ZeroDeck is

ZeroDeck is a startup/product direction for **ethical-hacking and penetration-testing tools**. It is not defined solely as an Android antivirus/security scanner. The available scanner-oriented materials represent one deliberately bounded first product slice within the broader startup direction.

There are two repositories with different purposes:

- **`REMAREMA6/zero-deck`** — the working product repository, application code, packages, CI, OpenSpec architecture, agent workspaces, decisions, project records and ZeroDeck-specific Software Rules capture.
- **`lordwhitefire/Zerodek`** — the Owner's original repository containing the existing screen/UI source and product reference material. It is an owner-supplied starting interface/design asset, not an unrelated interface to recreate. The preserved source snapshot and exact blob verification are recorded under `developer-workspace/reference-interface/`.

The project is already in first-party implementation. Do not repeat the old assumption that the application surface is empty. The existing interface must be reused and connected to real state/services; demo behaviour must not be mistaken for working product functionality.

## 3. Product scope — owner-approved decisions

### First MVP: exactly three capabilities

Decision **`ZD-SCOPE-001`**, recorded in [`re/zerodek-product-re/2026-11-27/MVP-SCOPE-DECISION.md`](../re/zerodek-product-re/2026-11-27/MVP-SCOPE-DECISION.md):

1. **MVP-01 — Manual file security analysis:** user selects a file and requests a manual security scan; the product returns a bounded result.
2. **MVP-02 — Quarantine and file disposition:** handle confirmed threats and the associated review, restore and deletion workflows defined by approved requirements.
3. **MVP-03 — Website and link checking:** user submits a website URL/link for a bounded security/reputation check.

The MVP is intentionally limited to these three capabilities. The broader ZeroDeck product direction remains open for future product discovery.

### MVP-03 has two independent gates

Owner decision **`ZD-DEC-2026-11-27-02`**, [`PRO-GATED-LINK-CHECK-DECISION.md`](../re/zerodek-product-re/2026-11-27/PRO-GATED-LINK-CHECK-DECISION.md):

- The account must have active **Pro entitlement**.
- The Owner-controlled feature activation switch must be enabled.

Both must be positively established. Missing, stale, unknown, unavailable or false gate state denies the operation. Do not call a provider if either gate is not satisfied. Pro does not mean unlimited usage. Provider choice, quotas, spend ceiling and activation timing remain separately gated/open.

### Explicit exclusions and deferred work

- IP address tracking/investigation is future candidate **CAP-13**, explicitly excluded from the MVP. Its meaning is not yet defined. Do not reinterpret it as IP scanning, geolocation, attribution or network discovery.
- Standalone scan history, user/admin management portal, threat-indicator administration, help CMS, service-health/audit dashboard, automatic/background protection, browser extension, device privacy audit and other unapproved capabilities are not independent MVP features.
- Cross-cutting requirements such as permissions, privacy, security, failure handling and performance still apply where relevant to the three MVP capabilities.
- Do not promote screens/features into scope merely because they exist in the reference UI.

## 4. Architecture baseline and engineering constraints

The current architecture is in [`openspec/changes/core-product-architecture/`](../openspec/changes/core-product-architecture/). The design describes a **modular-monolith backend**, two platform clients and explicit local capability adapters.

### Baseline

- **Android:** Expo + React Native + TypeScript; native Android modules only where platform capabilities require them and have been validated.
- **Web:** separate React/Next.js + TypeScript client. Do not assume browser and Android capabilities are identical.
- **Shared packages:** TypeScript domain types, API contracts, validation and platform-independent business rules where useful. Do not force platform-specific UI/file access/storage into a false common abstraction.
- **Backend:** first-party trusted backend and first-party authentication. Current implementation uses Node.js 24 and Fastify; these are Developer implementation choices, not Product Owner framework decisions.
- **Database:** PostgreSQL for the initial core build and real PostgreSQL-backed CI integration tests. SQLite-only or mocks alone do not prove PostgreSQL behaviour.
- **Managed database:** Neon is the preferred later managed PostgreSQL direction, not a core-build dependency.
- **Hosted deployment/integrations:** Vercel, Neon, live email, billing, malware feeds and production URL reputation provider remain deferred until core exit evidence and separate Owner authorization.
- **External boundaries:** use deterministic fake/test adapters during core development. Do not call production providers or use live credentials without the relevant approval.

### Core product invariants

- One ZeroDeck account identity across Web and Android; backend owns account/session/authorization/entitlement/activation truth.
- Clients do not authorize protected operations using cached or client-supplied flags.
- File analysis is user-initiated and local-first. File bytes are not uploaded to backend/provider in MVP-01.
- Analysis outcomes remain distinct: confirmed threat, suspicious, no known threat found, and inconclusive/could not decide. A no-known-threat result is not a safety guarantee. Unsupported/unreadable/failed input must not become “clean.”
- Quarantine is device-local and platform-specific. No cloud file/quarantine storage by default. Explicit user confirmation is required; verified copy before any separate source-removal choice; never delete original automatically. No invented crypto, retention or secure-erasure claims.
- URL checking is a backend-controlled provider boundary. Client accepts HTTP/HTTPS only; explicit disclosure/consent is required before sending URL-related data. Do not fetch/crawl the submitted destination or follow arbitrary redirects. Enforce Pro and Owner activation independently, fail closed, and revalidate at dispatch.
- No custom cryptography. Use established libraries/platform mechanisms; do not invent algorithms, thresholds, retention periods, quotas, provider selection, SLOs or spend limits.
- The initial architecture is a modular monolith, not microservices. Do not add queues/distributed infrastructure without an accepted requirement or measured need.

Read the full design for details, alternatives, open decisions and acceptance boundaries. This summary is not an implementation specification.

## 5. Existing UI — preserve and integrate, do not redesign

The Owner clarified that `lordwhitefire/Zerodek` is the Owner's own original repository and existing UI asset. Use the preserved source under `developer-workspace/reference-interface/` as the starting point.

- Reuse the original screens/components and preserve visual hierarchy, layout, styles, assets and interaction patterns wherever compatible with the approved MVP.
- Adapt navigation, platform bridges and callbacks only as needed.
- Replace placeholder/sample data, fake progress and demo actions with real domain/service state or truthful unavailable/unsupported states.
- Do not claim that a screen's demo interaction proves file scanning, quarantine, URL provider lookup or persistence works.
- SCR-02–SCR-09 are the MVP screen integration target: Dashboard, File Selection, Scan Progress, File Result, Website/Link Input, Link Result, Quarantine List and Quarantine Details. SCR-01 Welcome is an optional entry reference unless separately approved. Do not promote screens beyond the MVP solely because they exist.

Outcome 2.7 tracks this integration. Its status must be reconciled from the current Developer tracker, report and CI evidence; do not rely on an older status in one document.

## 6. Software Rules — mandatory shared context and taxonomy

Owner decisions **`ZD-WF-DEC-2026-11-29-01`**, **`-03`**, **`-04`** and **`-05`** govern provenance, inheritance and role handoffs. See `developer-workspace/decisions/`.

Every role — Reverse Engineering, Product Management, OpenSpec Architect and Developer — must consult the **complete current `software-rules/` collection**, regardless of authorship. These records are mandatory context for consideration, not immutable law. If a rule appears wrong, stale, unsuitable or conflicting, cite the evidence, impact and alternatives and raise it for Product Owner discussion. No silent bypass or unilateral override.

### Two rule families — which software the rule describes

- **RSR — Reference Software Rules:** rules about a named external/reference project (for example Hypatia, HypatiaDatabases, ClamAV or the pinned UI source). They do not automatically become ZeroDeck requirements.
- **ZPSR — ZeroDeck Product Software Rules:** rules about ZeroDeck. Distinguish intended/declared product material (PM proposals, requirements and Owner decisions, each with authority/maturity) from implemented product rules supported by ZeroDeck's own source or runtime evidence.

### Evidence/origin class — how the statement is supported

Runtime and Source Code are separate evidence/capture classes, not the two rule families. Either can apply to RSR or ZPSR when the target is explicit. Official documentation-derived constraints, PM inference/proposals and Owner decisions retain their own origin labels. Never relabel reference behaviour or PM proposal as implemented ZeroDeck behaviour.

The current machine capture is explicitly incomplete and not replication-sufficient. Its current counts in `software-rules/README.md` are 7 scenarios, 0 executions, 0 observations, 0 ZeroDeck runtime rules, 0 ZeroDeck source rules, 3 declared contracts, 14 evidence records and 15 facet coverage records. Do not “fill” empty first-party collections using reference evidence.

## 7. Roles, authority and handoffs

The agent names are **sequential operating roles**, not necessarily separate models or people.

- **Product Owner:** owns product scope/policy and explicit Owner decisions. Only the Owner can approve changes to Owner-level policy and separately gated operations.
- **Reverse Engineering:** records what approved reference sources/runtime/docs support; preserves target and provenance. The outgoing RE assignment and its planned Phases 0–7 are closed. No Phase 8 exists.
- **Product Management:** produces product research, reasoning, proposals, contracts and recommendations. Preserve proposed/provisional/approved status; do not promote proposals automatically.
- **OpenSpec Architect:** owns architecture, decision log, open decisions, outcome-level plans and acceptance criteria. Must reconcile intended architecture with actual Developer implementation and verified evidence before Developer resumes implementation under the updated architecture.
- **Developer:** owns source implementation, engineering choices within inherited constraints, detailed task breakdown, tests, CI evidence and its own tracker. After Architect handoff, select one eligible outcome/task, implement and verify **exactly one Developer task per execution cycle**, update evidence/tracker, then stop and report before starting another.

The Architect does not own detailed coding task decomposition. The Developer does not silently change architecture or Owner policy. Hosted integration work is a later stage and must not begin until core exit evidence and separate Owner authorization.

## 8. Repository map — where the truth lives

| Path | Purpose / authority |
|---|---|
| `README.md` | Repository entry point and navigation |
| `RULES.md` | Standing workspace, deliverable, Software Rules and agent governance |
| `PLAN.md` | Original seven-phase RE engagement plan; all phases 0–7 are closed. Not the Developer's active implementation queue. |
| `TRACKER.md` | RE assignment tracker/closeout; do not use as the Developer's detailed tracker. |
| `CONTRIBUTING.md` | Repository contribution and resumption process |
| `software-rules/` | ZeroDeck-specific Software Rules capture, open properties, provenance, scenarios, property map and traceability |
| `re/zerodek-product-re/` | RE scope, evidence, source analysis, runtime/build reports and RE closeout |
| `product-management/` | PM research, product contracts, platform/integration recommendations, reasoning and handoff |
| `openspec/changes/core-product-architecture/` | Architect-owned core architecture and 53 outcome-level plan |
| `openspec/tasks-registry.md` | Index of OpenSpec workstreams and next eligible outcome |
| `developer-workspace/decisions/` | Cross-agent workflow, inheritance, provenance and ownership decisions |
| `developer-workspace/reference-interface/` | Preserved Owner-supplied UI source snapshot and integrity evidence |
| `developer-workspace/plans/` | Developer execution plan/decomposition |
| `developer-workspace/tasks/` | Developer implementation tracker and detailed todo list |
| `developer-workspace/notes/` | Developer technical decisions, repository baseline and task notes |
| `developer-workspace/reports/` | Developer reconciliation, implementation and verification reports |
| `.github/workflows/` | Core CI, Android emulator E2E, prior-art workflows and standalone test workflow |
| `apps/`, `packages/` | Actual ZeroDeck application and shared package source; do not confuse with agent workspaces |

Workspace ownership matters: keep RE evidence in `re/`, PM reasoning in `product-management/`, Developer evidence in `developer-workspace/`, Architect outcome plans in `openspec/`, and product source in `apps/`/`packages/`. Cross-reference other workspaces; do not copy records across them unnecessarily.

## 9. Current implementation position (snapshot; verify live)

The Architect's core architecture is recorded in `openspec/changes/core-product-architecture/`; the registry says the Architect reconciliation was updated on 2026-11-29 and **Product Owner review remains pending**. The registry identifies outcome **2.7 (existing UI integration)** as the next eligible Developer outcome, but the detailed documents have status discrepancies (see §11).

The Developer implementation tracker reports substantial first-party work already exists:

- pnpm monorepo with `apps/web`, `apps/android`, `apps/api`, and shared `packages` for contracts/domain/UI screens.
- Node 24 / Fastify API, PostgreSQL migrations and real PostgreSQL integration tests.
- Shared identity, email/password registration, password protection, recovery, sessions, revocation, fresh authentication, authoritative permissions/entitlements/activation, account deletion and cross-client security handling.
- Local file-selection/access adapters and analysis orchestration with a deterministic fake engine; no production scanning engine is selected.
- URL-check fake-provider/gate work; no production URL provider is selected or activated.
- Existing owner-supplied SCR-02–SCR-09 screen integration is reported in progress, with Android emulator verification a key gate.

Do not treat these as independently verified claims merely because they are summarized here. Inspect implementation, reports and the exact CI runs linked in the current Developer tracker. Production deployment/runtime and external provider integration are not claimed.

The Developer tracker currently records 53 Architect outcomes across Done/Partial/Blocked/Not Started, but it contains an internal count inconsistency: its summary table says 17 Done while its enumerated list and adjacent note identify 16 Done. The Architect design and tasks registry use 16 Done. Reconcile this explicitly; do not silently choose a count.

## 10. Active work — Round 001 CI review and runtime-evidence-first investigation

### Purpose and execution model

The governing Product Owner decision is now [ZD-WF-DEC-2026-11-29-06](decisions/2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md). Runtime evidence is the primary test output; PASS/FAIL is secondary. Investigation proceeds one problem at a time: investigate, establish cause, fix, verify with runtime evidence, then move to the next problem. Testing has two purposes:

- **Investigative/diagnostic/boundary probes:** interrogate runtime behaviour and reduce uncertainty. An unexpected observation may be the intended discovery; do not automatically “fix” it.
- **Verification/regression tests:** check already-defined expected behaviour and confirm a correction remains fixed.

Test scope (unit/integration/E2E) is independent of purpose. Each independently identified test case/probe must have its **own GitHub Actions workflow run**, not a matrix or one suite with multiple jobs. Runs are launched in batches of up to ten. Review a whole batch before launching the next.

### Round 001 — ten independent runs created

Standalone workflow: [`.github/workflows/standalone-test.yml`](../.github/workflows/standalone-test.yml). Runner commit: `61c13e72a41b47f5c9ac382519fc764a5ed3ff7e`. Each run has its own branch, manifest, commit, workflow run, one-test Vitest selector and evidence artifact. The workflow asserts that Vitest reports exactly one test case. First batch is restricted to `@zerodeck/android`.

| CI | Purpose | Probe | Branch suffix | GitHub Actions run |
|---|---|---|---|---|
| 001 | Diagnostic | Picker cancellation returns no selection | `ci-001-picker-cancelled` | [46292062926](https://github.com/REMAREMA6/zero-deck/actions/runs/46292062926) |
| 002 | Investigative | Selection reads metadata only until explicit `readBytes()` | `ci-002-metadata-before-read` | [46292066104](https://github.com/REMAREMA6/zero-deck/actions/runs/46292066104) |
| 003 | Boundary investigation | Android document read does not invoke network fetch | `ci-003-local-no-network` | [46292069420](https://github.com/REMAREMA6/zero-deck/actions/runs/46292069420) |
| 004 | Diagnostic | Missing/revoked document handle rejected before read | `ci-004-missing-handle` | [46292072954](https://github.com/REMAREMA6/zero-deck/actions/runs/46292072954) |
| 005 | Diagnostic | Permission revoked after selection is reported unavailable | `ci-005-permission-revoked` | [46292075577](https://github.com/REMAREMA6/zero-deck/actions/runs/46292075577) |
| 006 | Diagnostic | Provider read error normalized without leaking provider detail | `ci-006-read-error-sanitized` | [46292079563](https://github.com/REMAREMA6/zero-deck/actions/runs/46292079563) |
| 007 | Boundary investigation | File-size change after selection is detected | `ci-007-file-mutated` | [46292082511](https://github.com/REMAREMA6/zero-deck/actions/runs/46292082511) |
| 008 | Verification | Secure session storage writes, reads and clears opaque credential | `ci-008-secure-store-cycle` | [46292085520](https://github.com/REMAREMA6/zero-deck/actions/runs/46292085520) |
| 009 | Diagnostic | Secure storage unavailable fails closed | `ci-009-secure-store-unavailable` | [46292089290](https://github.com/REMAREMA6/zero-deck/actions/runs/46292089290) |
| 010 | Diagnostic | Secure-store write failure propagates | `ci-010-secure-store-write-error` | [46292092826](https://github.com/REMAREMA6/zero-deck/actions/runs/46292092826) |

At the last launch snapshot, nine runs were `in_progress` and one was `queued`. All ten independent workflow runs had been created. **This does not prove all ten were executing simultaneously.** GitHub's published Free-plan standard hosted runner concurrency limit is 20 jobs; ten is within that ceiling if other jobs do not consume the slots. Actual scheduling may queue jobs.

### Owner's updated direction and current review state

The earlier wait instruction has been superseded by the Owner's latest explicit direction to inspect one failure first, update the testing decision, and then proceed with a focused CI batch. CI-001 has now been inspected and its evidence/diagnosis is recorded in the Round 001 record.

Do not assume the other nine runs have the same outcome. Review them individually when they are relevant to the current investigation. The first inspected run exposed two harness defects (incorrect selected-test counting and an invalid artifact name). Correct and verify the harness before using it for a new batch; otherwise new runs would repeat a known harness failure instead of providing useful application evidence.

For each run, distinguish execution status, observed runtime behaviour, interpretation and failure category. A unit test using mocks does not establish real Android device behaviour. The next batch must focus on one current investigation, contain no more than 30 independent CI runs, and produce structured runtime evidence from every run.

### Test inventory is not final

[`RUNTIME-TEST-INVENTORY.md`](../re/zerodek-product-re/2026-11-29/RUNTIME-TEST-INVENTORY.md) records an initial scan:

- 33 candidate test-related files: 30 source test/spec files, two Maestro flows and one Android E2E fixture (fixture is setup, not a test).
- 140 source declarations; 132 Vitest declarations plus 14 Playwright instances = 146 initial framework-level instances.
- One API authorization test contains a 5×5×5 matrix (125 combinations). Splitting those combinations would produce a provisional 270 cases, before reviewing other multi-scenario tests and Maestro decomposition.
- **270 is not the final test count.** Test bodies still need purpose/question/observation classification and decomposition. Count actual independently meaningful cases, not files or declarations blindly.

Round 001 execution record: [`ROUND-001-TEN-INDEPENDENT-CI-RUNS.md`](../re/zerodek-product-re/2026-11-29/ROUND-001-TEN-INDEPENDENT-CI-RUNS.md). Test strategy: [`RUNTIME-INVESTIGATIVE-AND-VERIFICATION-TEST-STRATEGY.md`](../re/zerodek-product-re/2026-11-29/RUNTIME-INVESTIGATIVE-AND-VERIFICATION-TEST-STRATEGY.md).

## 11. Known discrepancies and unresolved gates — do not conceal

1. **Developer outcome counts — resolved 2026-12-04.** The current tracker has been recounted from all 53 outcome rows: 18 Done, 13 Partial, 4 Blocked and 18 Not Started. The earlier 17/16 discrepancy is historical and corrected.
2. **Outcome 2.7 status — resolved 2026-12-04.** The tracker, task breakdown, implementation report, OpenSpec tasks/design/registry and Developer handoff now record 2.7 Done on Owner manual verification. Automated Android Maestro/SAF-picker execution remains unverified/flaky; it is not misrepresented as passed.
3. **Owner review of architecture pending.** The registry says Product Owner review of the reconciled architecture is pending. Do not describe the architecture as Owner-approved unless an explicit review decision exists.
4. **Core implementation is not core-stage complete.** Outcomes remain Partial, Blocked and Not Started. No production deployment or live provider integration is authorized by this handoff.
5. **Software Rules capture remains incomplete/not replication-sufficient.** Open properties and Owner decisions remain in `software-rules/OPEN-PROPERTIES.md`. Do not call it complete.
6. **Quarantine retention/cryptographic/platform details remain gated/open.** Do not invent a retention period, cryptographic design, key lifecycle, secure-erasure guarantee or cross-platform capability.
7. **MVP-03 provider, numeric usage limits and spend ceiling remain open.** Use fake provider in core tests; do not call live provider.
8. **Production engine/feed selection and empirical malware benchmarks remain open.** Do not upload or execute malware samples. Any future isolated-lab activity needs explicit scope/authorization and a verified lab.
9. **Release material gap.** The upstream decision notes no separately titled RE or PM software-release package was found during review. Do not assume its absence means there is no upstream context; consult predecessor workspaces and record the gap.
10. **RE phase status vs current development.** RE Phases 0–7 are closed and no Phase 8 exists. That does not mean product implementation is complete. Developer work proceeds under the reconciled architecture and its own tracker.

## 12. Engineering method and CI discipline

Apply Product Owner decision [ZD-WF-DEC-2026-11-29-06](decisions/2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md). The Owner's governing principle is:

**Runtime is the truth. Extract step-by-step evidence from the running system. Resolve one identified problem at a time: investigate, establish the cause, fix it, verify the fix with runtime evidence, then move forward.**

- No speculative production edits to see whether a test passes.
- Diagnostic test failure is not automatically a product defect; understand what the probe was designed to reveal.
- Distinguish workflow execution failure from observed application behaviour and the interpretation.
- Use cheap checks first: static/config/format → focused unit → type/build/dependency → focused integration → broader regression → expensive browser/device E2E.
- Do not launch an emulator workflow when a known lint/dependency/compile issue will stop it before the target UI path.
- Count repeated failures by underlying issue, not workflow number. After up to three occurrences of the same issue, stop trial-and-error and research the exact root cause using repository implementation, official docs, upstream issues/release notes and logs. Three is a ceiling, not a target; research sooner when evidence is strong.
- Every investigation and verification must produce structured runtime evidence, including successful outcomes. For UI flows, distinguish event receipt, handler execution, state/data creation, DOM/native view presence, actual visibility/usability and final user-visible outcome.
- Record commit SHA, workflow revision, run ID, environment, step-by-step runtime observations, relevant screenshots/snapshots/traces, diagnosis, correction and verification. Raw logs alone are insufficient.
- Separate application behaviour failures from test/harness failures, evidence-collection failures and CI/infrastructure failures.
- Use focused CI batches of up to 30 independent runs, never more than 30, and only for the current investigation. Do not run unrelated probes merely to fill a batch.
- Do not claim a UI path was verified if the workflow never reached it.
- Follow the Owner's latest explicit direction about which existing runs to inspect and when to launch a batch; older wait instructions are superseded only to the extent of that newer authorization.

Detailed procedure: [`GITHUB-ACTIONS-EXECUTION-PROCEDURE.md`](../re/zerodek-product-re/2026-11-27/GITHUB-ACTIONS-EXECUTION-PROCEDURE.md).

## 13. Agent framework context files supplied separately

The following uploaded files are agent/methodology material, not ZeroDeck product specifications or substitutes for the live repository:

- `reverse-engineering-business-software.md` — methodology for learning patterns from existing business software: resolve live schema, trace scenario execution/differential coverage, inspect system configuration, use characterization/golden-master tests, and produce technology-independent specs. It is not a ZeroDeck feature decision.
- `product-management-agent-repomix.md` — merged Product Management agent/framework source. Use for the PM role's instructions/skills and its recorded method; do not treat its generic examples as ZeroDeck policy.
- `openspec-architect-agent-repomix.md` — merged OpenSpec Architect agent/framework source. Use for the Architect role definition and skills; the live ZeroDeck `openspec/` artifacts remain the project's architecture and outcome plan.
- `developer-agent-repomix.md` — merged Developer agent/framework source. Use for Developer role skills and operating method; the live ZeroDeck `apps/`, `packages/`, `developer-workspace/` and OpenSpec artifacts are the product/repository truth.

Repomix files are read-only snapshots and may be stale relative to the active repository. Do not edit them as though they were the live project. The same underlying model may perform multiple roles sequentially, but must respect their different authority and handoff boundaries.

## 14. Immediate next actions

1. CI-001 was inspected. Its selected picker-cancellation test passed, but the CI failed because the harness counted six skipped tests in its one-test isolation check and used an invalid slash-containing artifact name. This did not establish an application defect or real Android device behaviour.
2. The standalone runner defects were corrected and verified in [run 46296702290](https://github.com/REMAREMA6/zero-deck/actions/runs/46296702290). It selected the exact test despite skipped siblings and uploaded structured evidence successfully.
3. Browser E2E instrumentation now captures event receipt, DOM mutations, rendered DOM/body state, element bounds/visibility/occlusion, network activity, console/page errors, screenshots, video and Playwright traces. Generic capture does not prove a specific application handler ran; add targeted spies/trace markers when that distinction matters.
4. Round 002 Web runtime testing is complete. The 320px pilot exposed right-edge clipping; runtime ancestor measurements identified the narrow grid's retained `alignItems: flex-start`. The narrow layout was corrected to `alignItems: stretch` and verified in [run 46297400804](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804). All 13 remaining independent Web Playwright cases then passed with individual runtime evidence. See [Round 002 Web runtime pilot](../re/zerodek-product-re/2026-11-29/ROUND-002-WEB-UI-RUNTIME-PILOT.md).
5. Full clean verification [run 46297385067](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385067) passed formatting, typecheck, unit tests, PostgreSQL integration tests, all-client/backend builds and Web responsive/interaction tests. Quality run [46297385064](https://github.com/REMAREMA6/zero-deck/actions/runs/46297385064) failed only the formatting check on the preformatted evidence instrumentation file; the refresh-and-verify workflow formatted it and then passed the full suite.
6. Android emulator verification remains pending. [Run 46261577759](https://github.com/REMAREMA6/zero-deck/actions/runs/46261577759) was cancelled during production Android compilation, before emulator boot or Maestro execution. Do not treat it as a native pass or application failure.
7. Do not launch another Android batch until the Owner approves. The next recommended investigation is to establish why the Android emulator workflow was cancelled and then run the native flow with runtime evidence.
8. Round 001 CI-002 through CI-010 remain individually unreviewed. Do not assume their outcomes match CI-001; review them one at a time when the Owner directs or when they become the current problem.
9. Separately, reconcile the discrepancies in §11 against the latest Developer tracker, Architect tasks/registry, current source and evidence. Do not rewrite historical records without preserving the reason and decision trail.
10. Confirm the Product Owner's disposition of the reconciled architecture before resuming the normal Developer implementation queue, as required by the Architect registry/Owner handoff decision.
11. Once the architecture handoff is accepted and the active test round is reviewed, select the next eligible Developer outcome/task from the live tracker/registry. Decompose it with the Developer planning skill, implement and verify exactly one task, update the Developer tracker/evidence, and stop to report.

## 15. Key links

- Repository: https://github.com/REMAREMA6/zero-deck
- Product reference/UI source: https://github.com/lordwhitefire/Zerodek
- Governing Software Rules model: https://github.com/REMAREMA6/software-rules
- Root navigation: https://github.com/REMAREMA6/zero-deck/blob/main/README.md
- Developer tracker: https://github.com/REMAREMA6/zero-deck/blob/main/developer-workspace/tasks/implementation-tracker.md
- Developer todo: https://github.com/REMAREMA6/zero-deck/blob/main/developer-workspace/tasks/todo.md
- OpenSpec registry: https://github.com/REMAREMA6/zero-deck/blob/main/openspec/tasks-registry.md
- Core architecture: https://github.com/REMAREMA6/zero-deck/tree/main/openspec/changes/core-product-architecture
- Software Rules entry: https://github.com/REMAREMA6/zero-deck/blob/main/software-rules/README.md
- Runtime test strategy: https://github.com/REMAREMA6/zero-deck/blob/main/re/zerodek-product-re/2026-11-29/RUNTIME-INVESTIGATIVE-AND-VERIFICATION-TEST-STRATEGY.md
- Runtime test inventory: https://github.com/REMAREMA6/zero-deck/blob/main/re/zerodek-product-re/2026-11-29/RUNTIME-TEST-INVENTORY.md
- Round 001 record: https://github.com/REMAREMA6/zero-deck/blob/main/re/zerodek-product-re/2026-11-29/ROUND-001-TEN-INDEPENDENT-CI-RUNS.md
- Runtime evidence / investigation-round decision: https://github.com/REMAREMA6/zero-deck/blob/main/developer-workspace/decisions/2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md

---

## New-chat opening instruction (copy this into the first message)

You are resuming work on ZeroDeck. Read `ZERODECK-PROJECT-CONTINUITY-HANDOFF-2026-11-29.md` completely, then follow its mandatory first-session procedure. Do not treat this file as a substitute for the current GitHub repository: verify the latest `main` state and read the linked authoritative artifacts. Preserve all Product Owner decisions, authority/provenance distinctions and role boundaries. Apply decision ZD-WF-DEC-2026-11-29-06: runtime evidence is the primary output; investigate one problem at a time; fix and verify it before moving on; use focused CI batches of no more than 30 independent runs. CI-001 has been inspected and its harness defects are recorded. Correct and verify the harness before launching the next focused batch. Do not infer app behaviour from CI status alone or from mocked unit tests. Do not make speculative production changes. Work one Developer task per execution cycle and stop to report.


## 16. Active investigation and mandatory stop point — CI-002

The Owner explicitly requested that the next investigation be documented before work begins, that a tracker be maintained and updated after finding/fixing an issue, and that work stop after each issue so the next one can be reported.

**Current active item: CI-002 — document selection metadata before file read.** Original run [46292066104](https://github.com/REMAREMA6/zero-deck/actions/runs/46292066104), branch `ci/standalone/round-001/ci-002-metadata-before-read`, commit `5f1e986f65f46b69bb3fe39d643cadbccaf67851`.

- Test: `apps/android/test/file-selection.test.ts`, case `keeps selection metadata only until explicit readBytes is called`.
- Question: does selection return metadata only, with no content read until explicit `readBytes()`?
- Expected observations: `supportStatus` remains `not_evaluated`; `arrayBuffer()` call count is zero before explicit read and one afterward.
- The selected test passed in the old run (1 passed, 6 skipped). The workflow failed because its isolation check counted skipped tests as part of `numTotalTests`, and artifact upload rejected the slash in the artifact name. Neither failure establishes an application defect.
- The old test is an adapter unit test using a controlled file handle. It does not by itself prove native Android document-provider behaviour. Inspect its implementation and setup before deciding whether a runtime/device probe is necessary.
- No production change has been made for CI-002. Do not make one unless evidence identifies an actual product defect.

**Required cycle:** investigate CI-002 → record runtime/test evidence → identify and explain the cause (or confirm no product flaw) → if a product flaw exists, fix only that flaw → verify the fix with evidence → update the Developer tracker and investigation record → STOP and tell the Owner the next single item. Do not start CI-003 or the Android emulator investigation automatically. Every future item follows the same cycle.

The active tracker entry is in `developer-workspace/tasks/implementation-tracker.md`; the test inventory is updated in `re/zerodek-product-re/2026-11-29/RUNTIME-TEST-INVENTORY.md`.


## 17. CI-002 investigation closed — 2026-11-29

CI-002 has been investigated and closed. The exact adapter implementation, app wiring and selected unit test were inspected.

- `apps/android/src/file-selection.ts`: selection returns metadata and `supportStatus: 'not_evaluated'`; it does not call `arrayBuffer()`. The returned `readBytes()` method performs the explicit read and validates the resulting byte length.
- `apps/android/App.tsx`: the native picker is wired through Expo `File.pickFileAsync()`; the selection handler stores the selected metadata and does not invoke `readBytes()`.
- `apps/android/test/file-selection.test.ts`: asserts zero `arrayBuffer()` calls after selection and one after explicit `readBytes()`, plus the returned metadata.
- Original run [46292066104](https://github.com/REMAREMA6/zero-deck/actions/runs/46292066104) showed the selected test passing but the workflow failed because the runner counted skipped sibling tests and used an invalid slash-containing artifact name.
- The CI-002 branch was updated with the verified standalone runner correction. Rerun [46299820017](https://github.com/REMAREMA6/zero-deck/actions/runs/46299820017) passed; the exact selected assertion passed and evidence artifact `zerodeck-46299820017-1-evidence` uploaded successfully.
- No production code change was warranted. This establishes the adapter contract with a controlled file handle; it is not represented as a native Android provider instrumentation test.

**Mandatory stop:** Do not begin CI-003 or native Android emulator work automatically. Report the next single item and wait for the Owner to continue.


## 18. CI-003 investigation closed — 2026-11-29

CI-003 asked whether the Android document adapter reads selected bytes locally without crossing the network boundary. The implementation inspection found no product defect: `readBytes()` reads the selected document handle via `arrayBuffer()` only on explicit invocation, and the app's selection handler does not initiate that read.

The test `reads selected bytes locally without initiating a network request` was strengthened to assert that no read occurs during selection, the global `fetch` mock receives no calls before or after `readBytes()`, the returned bytes equal `[1, 2, 3]`, and the handle's `arrayBuffer()` is called exactly once. The standalone runner correction previously verified during CI-002 was applied to this branch.

Verification run [46301150288](https://github.com/REMAREMA6/zero-deck/actions/runs/46301150288) completed successfully. The exact selected assertion passed (1 passed, 6 skipped; zero failures), and artifact `zerodeck-46301150288-1-evidence` uploaded successfully. No production code was changed.

Scope limitation: this is a mocked adapter-level test. It does not constitute native Android document-provider instrumentation and its `fetch` assertion does not establish that no other possible network mechanism exists elsewhere in the application.

**Mandatory stop:** CI-003 is closed. CI-004 is the next standalone investigation. Do not begin it until the Owner is told the next item and authorizes continuation.

## CI-004–CI-010 — standalone Android adapter investigations — CLOSED (2026-11-29)

The Owner subsequently authorized CI-004 through CI-014 as one sequential batch. This supersedes the earlier stop-after-CI-003 wording above; it does not authorize speculative bulk product changes.

All seven defined cases CI-004–CI-010 were inspected against their adapter implementation and exact test declaration, then rerun with the already verified standalone runner correction. Each rerun completed successfully, selected exactly one assertion, reported zero failures, and uploaded its run-specific evidence artifact. The original failures were runner/evidence-delivery failures: Vitest's collected total included skipped siblings, and artifact names derived from slash-containing branch names were invalid. No production code change was justified by these cases.

| Case | Question / observed contract | Verification |
|---|---|---|
| CI-004 | A provider handle already unavailable at selection rejects with AndroidFileAccessError reason unavailable; arrayBuffer() is not called. | [Run 46303425726](https://github.com/REMAREMA6/zero-deck/actions/runs/46303425726); artifact zerodeck-46303425726-1-evidence |
| CI-005 | Access revoked after selection is detected at readBytes() and rejects with reason unavailable. | [Run 46303429327](https://github.com/REMAREMA6/zero-deck/actions/runs/46303429327); artifact zerodeck-46303429327-1-evidence |
| CI-006 | Provider read exceptions are normalized to AndroidFileAccessError reason unreadable, without exposing provider-specific details. | [Run 46303435685](https://github.com/REMAREMA6/zero-deck/actions/runs/46303435685); artifact zerodeck-46303435685-1-evidence |
| CI-007 | A byte-length mismatch against selected metadata rejects with reason changed. | [Run 46303432844](https://github.com/REMAREMA6/zero-deck/actions/runs/46303432844); artifact zerodeck-46303432844-1-evidence |
| CI-008 | Secure session storage writes, reads back, and clears an opaque credential under SESSION_STORAGE_KEY. | [Run 46303440160](https://github.com/REMAREMA6/zero-deck/actions/runs/46303440160); artifact zerodeck-46303440160-1-evidence |
| CI-009 | When secure storage is unavailable, read(), write(), and clear() all fail closed with SecureSessionStorageUnavailableError. | [Run 46303445008](https://github.com/REMAREMA6/zero-deck/actions/runs/46303445008); artifact zerodeck-46303445008-1-evidence |
| CI-010 | A native secure-store write exception is not silently swallowed; write() rejects. | [Run 46303442243](https://github.com/REMAREMA6/zero-deck/actions/runs/46303442243); artifact zerodeck-46303442243-1-evidence |

**Evidence scope:** these are Vitest adapter-contract tests using controlled mocks/fakes. They establish the tested adapter behavior, not native Android document-provider or hardware-backed SecureStore instrumentation. CI-008's fake map verifies adapter read/write/clear semantics, not physical persistence across process/device restarts. CI-009/010 exercise injected capability/error responses, not actual device failure modes.

**CI-011–CI-020 inventory update:** the next ten Android cases were identified from the existing source test declarations, not invented. CI-011 is the remaining secure-session-storage guard; CI-012–CI-020 are the first nine Android session-client cases. They were executed independently on one batch branch: `ci/standalone/round-003/android-session-lifecycle`. The detailed runtime observations and evidence are recorded below.

**Batch outcome:** CI-004–CI-020 are now investigated and verified at their adapter/client test boundary. No production-code defect was established in CI-011–CI-020. Test assertions and runtime logging were strengthened where the initial assertions did not fully prove the intended side effects. The standalone workflow now captures console logs and no longer starts a test run merely because its workflow file changed while no manifest exists. Native Android platform verification remains separate and is not satisfied by these mocked adapter/client tests.

## CI-011–CI-020 — Android session lifecycle — VERIFIED

Each run selected exactly one test, reported zero failures, and uploaded a run-specific evidence artifact. The actual job logs were read to confirm the intended runtime observations; a green workflow alone was not used as the closure criterion.

| CI | Runtime behaviour established from the log | Authoritative run / evidence |
|---|---|---|
| CI-011 | Empty credential rejected before secure-storage access: 0 availability checks, 0 writes, 0 reads, 0 deletes. | [Run 46305009713](https://github.com/REMAREMA6/zero-deck/actions/runs/46305009713) — `zerodeck-46305009713-1-evidence` |
| CI-012 | Rotation POST uses the old bearer credential; replacement is persisted; returned metadata excludes the session token. | [Run 46305113944](https://github.com/REMAREMA6/zero-deck/actions/runs/46305113944) — `zerodeck-46305113944-1-evidence` |
| CI-013 | Rotation 401 is classified as unauthenticated; old local credential cleared; no replacement write. | [Run 46305194309](https://github.com/REMAREMA6/zero-deck/actions/runs/46305194309) — `zerodeck-46305194309-1-evidence` |
| CI-014 | When secure persistence fails after rotation, client sends compensating DELETE to `/v1/sessions/current`, clears local storage, and rejects with `secure_storage`. | [Run 46305255300](https://github.com/REMAREMA6/zero-deck/actions/runs/46305255300) — `zerodeck-46305255300-1-evidence` |
| CI-015 | Malformed 200 rotation response: `invalid_response`; exactly one rotation request; 0 compensating DELETE requests; 0 secure-storage mutations. The strengthened rerun is authoritative. | [Run 46305830272](https://github.com/REMAREMA6/zero-deck/actions/runs/46305830272) — `zerodeck-46305830272-1-evidence` |
| CI-016 | Restore 401 returns null and clears the stale credential; no replacement write. | [Run 46305365314](https://github.com/REMAREMA6/zero-deck/actions/runs/46305365314) — `zerodeck-46305365314-1-evidence` |
| CI-017 | Restore 503 reports unavailable and preserves the stored credential; strengthened log confirms 0 writes and 0 clears. | [Run 46305894619](https://github.com/REMAREMA6/zero-deck/actions/runs/46305894619) — `zerodeck-46305894619-1-evidence` |
| CI-018 | Network exception reports unavailable and preserves the stored credential; strengthened log confirms 0 writes and 0 clears. | [Run 46305949689](https://github.com/REMAREMA6/zero-deck/actions/runs/46305949689) — `zerodeck-46305949689-1-evidence` |
| CI-019 | Incomplete profile in HTTP 200 is rejected as `invalid_response`; stored credential is preserved. | [Run 46305557143](https://github.com/REMAREMA6/zero-deck/actions/runs/46305557143) — `zerodeck-46305557143-1-evidence` |
| CI-020 | Valid restore returns accountId, sessionId, email and emailVerified; no local credential mutation. | [Run 46305619378](https://github.com/REMAREMA6/zero-deck/actions/runs/46305619378) — `zerodeck-46305619378-1-evidence` |

### Investigation findings and corrections

- No production source changes were justified. The tested behaviours matched the expected contracts under the controlled fake storage and injected fetch responses.
- CI-015's first assertion did not prove that no compensating DELETE was sent. The test was strengthened to count requests and explicitly assert zero DELETE requests, then rerun successfully in 46305830272.
- CI-017 and CI-018 were strengthened to assert both zero secure-storage writes and zero clears on temporary API/network unavailability, then rerun successfully in 46305894619 and 46305949689.
- Run 46305748062 is **not** valid CI-015 evidence: its manifest ID said CI-015 while its selected test name was CI-020. The mismatch was caught by reading the workflow log; the manifest was corrected and CI-015 was rerun as 46305830272. Do not count 46305748062 as a CI-015 pass.
- Run 46305003581 is a setup-only workflow failure caused by changing the workflow before the CI-011 manifest existed. It did not execute a test. The push path filter was corrected so workflow-file-only changes no longer launch a manifest-less run.
- The successful runs use Vitest with fake storage and injected fetchers. They prove the Android client/adapter contract under those controlled conditions, not Expo SecureStore on a device, a live API, or the complete native Android experience.

**Batch 11–20 conclusion:** all ten defined cases have authoritative passing runs with matching runtime logs and uploaded artifacts. No Android product defect was found. CI-015, CI-017 and CI-018 were strengthened and rerun before closure.

## CI-021–CI-023 — Android rotation outage and account-deletion schedule — VERIFIED

All three cases were executed independently. The first CI-021 run passed, but its job log only reported the selected assertion name. The test was strengthened to print the actual request count, HTTP status, stored credential and secure-storage mutation counts, then rerun. The strengthened run is authoritative.

| CI | Runtime observation from the authoritative log | Run / evidence |
|---|---|---|
| CI-021 | One rotation POST; HTTP 503; stored credential remains `possibly-valid-token`; secure writes = 0; secure clears = 0; client rejects as unavailable. | [Run 46309908914](https://github.com/REMAREMA6/zero-deck/actions/runs/46309908914) — `zerodeck-46309908914-1-evidence` |
| CI-022 | Approved policy returns deletion due at `2026-12-28T12:34:56.789Z` and audit retention through `2027-12-28T12:34:56.789Z`, with the expected purpose and reason. | [Run 46309913112](https://github.com/REMAREMA6/zero-deck/actions/runs/46309913112) — `zerodeck-46309913112-1-evidence` |
| CI-023 | Request at `2026-01-29T00:00:00.000Z` resolves to deletion due `2026-02-28T00:00:00.000Z` and audit retention through `2027-02-28T00:00:00.000Z`; no March overflow. | [Run 46309916711](https://github.com/REMAREMA6/zero-deck/actions/runs/46309916711) — `zerodeck-46309916711-1-evidence` |

Each authoritative job log was inspected. Each run selected exactly one test, reported one pass and zero failures, and uploaded its evidence artifact. No production-code defect was established; CI-021 strengthened the test's request and side-effect evidence, while CI-022/023 confirmed the existing approved schedule implementation.

**Scope boundary:** CI-022/023 are policy-calculation unit tests, not database lifecycle tests. The related PostgreSQL lifecycle cases were subsequently enabled by adding conditional PostgreSQL 17 provisioning and shared workspace-package builds to the standalone runner; see CI-024–CI-026 below. The initial attempts were setup-only failures, not product failures.

**Batch outcome:** CI-021–CI-023 are verified. One batch branch was used: `ci/standalone/round-004/android-account-deletion-policy`. No production source was changed.


## CI-024–CI-026 — account-deletion PostgreSQL lifecycle — VERIFIED

The standalone runner initially could not execute these API integration tests: PostgreSQL was provisioned, but Vitest failed during module resolution because `@zerodeck/contracts` had not been built. Runs [46309206516](https://github.com/REMAREMA6/zero-deck/actions/runs/46309206516), [46309215130](https://github.com/REMAREMA6/zero-deck/actions/runs/46309215130) and [46309223587](https://github.com/REMAREMA6/zero-deck/actions/runs/46309223587) therefore executed **zero tests**. These are runner setup failures, not product defects, and are not counted as test results.

The runner was corrected on the single batch branch to:
- build `@zerodeck/contracts` and `@zerodeck/domain` before standalone API tests;
- provision an isolated PostgreSQL 17 container only when the manifest sets `requiresDatabase: true`;
- wait for PostgreSQL readiness and set the test-only `DATABASE_URL` and `NODE_ENV`;
- run Prettier checks over the changed test files, manifest and workflow.

| CI | Runtime observation from the authoritative log | Run / evidence |
|---|---|---|
| CI-024 | With no configured retention policy, account remains `active`, existing session remains valid, and `account_deletion_requests` contains zero rows. | [Run 46309921164](https://github.com/REMAREMA6/zero-deck/actions/runs/46309921164) — `zerodeck-46309921164-1-evidence` |
| CI-025 | Wrong password returns 401. Valid confirmation returns 202 with access disabled, sessions revoked and `personalDataDeleted: false`. Existing session and password login then fail; account remains before due time. At due time, one account is deleted along with credentials and sessions. Audit row is anonymized, completed at `2026-12-30T00:00:00.000Z`, retained through `2027-12-30T00:00:00.000Z`, then expired by the later worker execution. | [Run 46309925196](https://github.com/REMAREMA6/zero-deck/actions/runs/46309925196) — `zerodeck-46309925196-1-evidence` |
| CI-026 | Unconfirmed request returns HTTP 422; account remains `active`, existing session remains valid, and zero deletion-request rows are created. The final authoritative rerun also passed the formatting preflight. | [Run 46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311) — `zerodeck-46309737311-1-evidence` |

All three authoritative runs selected exactly one assertion, reported one pass and zero failures, and uploaded run-specific evidence. The PostgreSQL readiness, package-build and test logs were inspected. [Run 46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311) additionally confirms: **all matched files use Prettier code style**. No production-code defect was established and no production source was changed.

**Batch CI-021–CI-026 conclusion:** six independent cases are verified on one branch, `ci/standalone/round-004/android-account-deletion-policy`. The only corrections were test-evidence strengthening and standalone-runner prerequisites. The initial CI-024–CI-026 attempts are recorded as setup failures and are not counted as passes or product failures. The next work should begin by reviewing the remaining API test declarations and their database/setup dependencies before assigning CI-027 onward.


**Final-revision confirmation:** after the runtime-log formatting edits, CI-021 through CI-025 were each rerun against the final branch revision with the Prettier preflight enabled. Their authoritative runs are [CI-021 46309908914](https://github.com/REMAREMA6/zero-deck/actions/runs/46309908914), [CI-022 46309913112](https://github.com/REMAREMA6/zero-deck/actions/runs/46309913112), [CI-023 46309916711](https://github.com/REMAREMA6/zero-deck/actions/runs/46309916711), [CI-024 46309921164](https://github.com/REMAREMA6/zero-deck/actions/runs/46309921164) and [CI-025 46309925196](https://github.com/REMAREMA6/zero-deck/actions/runs/46309925196). Each selected exactly one test, passed, emitted its expected runtime observation, passed the formatting preflight and uploaded its evidence artifact. CI-026's final-revision run is [46309737311](https://github.com/REMAREMA6/zero-deck/actions/runs/46309737311).
