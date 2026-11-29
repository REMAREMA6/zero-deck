# Developer Handoff — Core Product Architecture

**Handoff status:** Reconciled by Architect on 2026-11-29 against the full Software Rules collection, Owner decisions, upstream RE/PM workspaces, current Developer implementation, tracker and verification evidence. Latest OpenSpec validation passed in GitHub Actions run [46236885254](https://github.com/REMAREMA6/zero-deck/actions/runs/46236885254).  
**Implementation status:** In progress across 53 outcomes: Developer tracker reports 16 Done, 13 Partial, 4 Blocked and 20 Not Started. Architect tasks.md now reflects those statuses. These are scoped Developer assessments, not a claim that the whole MVP is complete or production-ready.  
**Developer execution checkpoint:** The first subtask under outcome 2.7, A5.1 (automated integrity verification of the preserved UI source), is complete and verified in core CI run [46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836): 51/51 source files match their pinned Git blob SHAs. The Developer stopped after this one task as directed. Outcome 2.7 remains Not Started at outcome level because SCR-02–SCR-09 are not yet integrated. The next Developer subtask has not been started. When work resumes, continue from the Developer-owned breakdown, implement and verify exactly one task, update evidence, and stop to report. Do not redesign from scratch; replace demo behaviour with real state or truthful unavailable states. This does not authorize hosted integrations or production-provider activation.  
**Canonical outcome-level implementation plans:** [tasks.md](../tasks.md)  
**Architecture:** [design.md](../design.md)  
**Traceability:** [requirement-traceability.md](requirement-traceability.md)  
**Decision state:** [decision-log.md](decision-log.md) and [open-decision-register.md](open-decision-register.md)

## What the Developer is being asked to build

Continue the existing first-party ZeroDeck implementation in the agreed sequence:

1. Reconcile the existing code, Developer plan and tracker against this updated architecture and all applicable upstream workspaces.
2. Preserve the inherited client stack: separate React/Next.js + TypeScript Web client; Expo/React Native + TypeScript Android client; shared TypeScript contracts/domain/validation.
3. Reuse the existing owner-supplied interface source for SCR-02–SCR-09 rather than designing replacement screens. Adapt routing, platform bridges and callbacks only as needed; replace demo behaviour with real state or truthful unavailable states.
4. Complete shared account identity/authentication and the three owner-approved MVP capabilities: manual file security analysis, quarantine/file disposition, and gated website/link checking.
5. Maintain cross-cutting security, privacy, reliability, compatibility and testability.

The initial core product must be independently buildable and testable against PostgreSQL without Neon, Vercel, production providers, live email/billing services or external credentials. Neon remains the preferred managed PostgreSQL integration for a later approved stage.

## Developer decision authority

Within the approved architecture and inherited upstream constraints, the Developer chooses concrete implementation methods, internal code organization, backend runtime/framework and supporting packages where they are not already selected, ORM/data-access technique, build tooling and engineering procedures.

The following are not blank or freely replaceable Developer choices:
- Android client baseline: Expo + React Native + TypeScript.
- Web client baseline: separate React/Next.js + TypeScript.
- Shared contracts/domain/validation baseline: TypeScript where shared.
- First-party ZeroDeck backend and first-party authentication; no hosted identity provider by default.
- PostgreSQL for core development/CI; Neon is the preferred managed database for the later integration stage.
- Existing owner-supplied interface source is the starting UI implementation; do not rebuild it from scratch.
- Owner-approved product scope, privacy/data-transfer boundaries, authorization gates, security invariants and retention decisions.

The current Node.js 24 + Fastify backend and supporting package choices are Developer implementation decisions and may continue if the conformance review confirms they fit the architecture. Any material deviation from the inherited client stack, database sequence, first-party backend/auth boundary or existing UI baseline requires an Architect decision and Product Owner review.

Before locking or materially changing a technology choice, the Developer records:
- the problem it solves;
- alternatives considered;
- compatibility with the architecture and platform constraints;
- security, privacy, licensing, cost and maintenance implications;
- how it will be tested in GitHub Actions;
- any effect on later Neon/Vercel integration.

The Developer does not unilaterally choose or change:
- inherited client stack or other explicit upstream technical constraints;
- product scope or user-visible policy;
- identity, entitlement, owner-activation or consent gates;
- whether file bytes, quarantine content, URLs or results are transferred or persisted;
- retention, deletion, backup or secure-erasure guarantees;
- production malware engine, threat-intelligence source or URL provider;
- numeric quota, rate, timeout, resource or spend ceilings where owner approval is required;
- legal obligations, launch jurisdictions or production support commitments.

If a task cannot be completed without one of these decisions, stop that part of the work and raise a concise decision request to the Architect/Product Owner. Do not silently substitute a default.

## Testing responsibility

The Developer builds and tests its own work continuously. Each task must include its own unit/integration/platform/browser tests and relevant documentation. No separate routine test-agent handoff is expected.

Use:
- real PostgreSQL in development/CI for persistence behaviour;
- deterministic fake adapters for external services during the core stage;
- platform tests for Web and Android file access, storage and permission behaviour;
- Playwright for browser-visible flows and responsive behaviour;
- Android instrumentation/end-to-end tests for Android-specific operations;
- GitHub Actions for package installation, command execution, builds and tests.

Test failures are part of implementation work: investigate, fix, and rerun before marking the task complete. Preserve useful logs, reports, screenshots, traces and test summaries.

## Collaboration and reporting

- Raise architecture conflicts to the Architect with the affected task, requirement IDs, observed evidence, alternatives and proposed resolution.
- The Architect owns architectural updates where implementation evidence reveals a real boundary or design gap.
- Product-policy changes return to the Product Owner and canonical product contracts; they are not resolved by a code-level workaround.
- Report completed task IDs, commits, workflow runs, test outcomes, known limitations and remaining open decisions.
- Do not mark a capability complete based only on compilation or a happy-path demo.

## Mandatory upstream consultation before implementation

The Developer must inspect the relevant predecessor workspaces and artifacts, not only this handoff or the implementation plan.

**Reverse Engineering inputs**
- `software-rules/README.md`, `ORIGIN-AND-OWNERSHIP.md`, `EVIDENCE.md`, `RULE-TRACEABILITY.md`, `OWNER-RULES.md`, `PRODUCT-MATERIAL-RULES.md`, `OPEN-PROPERTIES.md`, `PROPERTY-INVENTORY.md`, `FACET-MAP.md`, `SCENARIOS.md` and applicable synthesis/completeness audits.
- `re/zerodek-product-re/2026-11-27/PHASE-4-SOURCE-RULE-EXTRACTION.md`, `PHASE-6-INTERFACE-SOURCE-REVIEW.md`, `UI-SOURCE-DERIVED-RULES.md`, `SCREEN-INVENTORY.md`, `CAPABILITY-INVENTORY.md`, `CAPABILITY-FACET-MAPPING.md` and RE closeout/limitations.
- The preserved owner-supplied interface source at `developer-workspace/reference-interface/lordwhitefire-Zerodek/`.

**Product Management inputs**
- `product-management/TRACKER.md` and `PLAN.md`.
- `2026-11-27/10-PLATFORM-INTEGRATION-ARCHITECTURE.md` and `11-PM-AUTHORED-PRODUCT-RULES.md`.
- `2026-11-28/17-AUTHENTICATION-OWNER-DECISIONS.md`, `35-PHASE-9-OWNER-DECISION-REGISTER.md`, `37-PHASE-9-QUESTION-DISPOSITION-REGISTER.md`, and `40-ARCHITECTURE-HANDOFF.md`.
- All five canonical contracts under `product-management/product-rules/contracts/`, including each requirement's approval status and evidence labels.
- Relevant PM screen/flow/design materials. The 2026-11-24 screen package is historical design context; current owner scope and later PM contracts govern policy.

**Architect inputs**
- This updated `design.md`, `tasks.md`, `decision-log.md`, `open-decision-register.md`, `requirement-traceability.md`, and relevant architecture/release deliverables.
- Existing Developer plans, technical decisions, repository baseline, implementation tracker, task breakdown, code and CI evidence.

The repository currently has no separately titled RE or PM software-release package. The artifacts above are the available substantive inputs; record the missing standalone package as a gap rather than pretending it exists. The prior decision on mandatory release consumption remains active.

The Developer's task report must record which upstream artifacts/releases were consulted, the inherited constraints applied, and any conflict or missing material. A proposal must not be promoted to owner approval; an existing owner decision must not be reset to "open" because it was overlooked.

## Entry conditions

The Owner has directed the Developer to resume after this architecture update. Before the next implementation slice, the Developer must complete task 1.6 and update its own execution plan/tracker to reflect the revised architecture and the two added outcomes. This is not authorization for hosted integrations, production-provider activation or deployment.

The Developer must not start Neon, Vercel, production-provider or deployment work under this handoff. Those require a later architecture update after the core product is implemented and tested.


## Required Developer planning step — Developer owns decomposition

The entries in `tasks.md` are Architect-authored outcome-level implementation plans. They state the required goals, scope, constraints, observable outcomes and acceptance criteria. They are intentionally not broken into coding steps.

Outcomes 1.6 and 4.3 are complete; their consultation and evidence are recorded in `developer-workspace/reports/2026-11-29-architecture-reconciliation.md` and `developer-workspace/reports/mvp-01-engine-threat-intelligence-evaluation.md`. The Developer Agent—not the Architect—must now:
1. Maintain the upstream consultation record as new predecessor decisions, releases or evidence are introduced; do not assume the one-time review replaces per-task consultation.
2. Keep the execution plan, technical-decision note, repository baseline and 53-outcome tracker synchronized with the current architecture.
3. Use the installed `planning-and-task-breakdown` skill to maintain its own small, verifiable execution plan and task breakdown.
4. Execute outcome 2.7: integrate the preserved SCR-02–SCR-09 screens into Web and Android, preserving visuals and replacing demo behaviour with real state or truthful unavailable states. Do not create replacement screens.
5. Implement and test continuously, then report evidence against the Architect's acceptance criteria.

The Developer's detailed breakdown belongs in its own `developer-workspace/` (or the project's designated Developer planning location), not by expanding the Architect's `tasks.md` into step-by-step subtasks.

The Architect does not perform or pre-write that breakdown. The Architect's responsibility resumes when architectural clarification, an architecture update, or assessment of reported outcome evidence is needed.

## Software Rules governance and rule challenges

The Developer must consult the complete `software-rules/` collection before each relevant task, regardless of which agent authored a record. The same requirement applies to Reverse Engineering, Product Management and Architecture.

Distinguish:
- **Target-software rules:** actual source/runtime behaviour of a named reference or ZeroDeck itself. These support replication, comparison and debugging.
- **Construction-context rules:** product proposals, Owner decisions, architecture and engineering constraints used to build ZeroDeck. These explain the construction context and guide work but do not prove actual runtime behaviour.

Software Rules are mandatory context for consideration, not immutable law. If a rule seems mistaken, unsuitable, outdated or conflicting, the Developer must cite it, present evidence, impact and alternatives, and raise it for discussion with the Architect/Product Owner. The Developer must not silently ignore or independently override it. Owner-authorized changes must be recorded and propagated before affected work proceeds.

See [ZD-WF-DEC-2026-11-29-04](../../../developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md).

## Architect reconciliation boundary

This handoff follows the Architect's current reconciliation: the architecture must describe intended product design, implemented and verified work, and remaining work. Architect owns the outcome-level architecture and tasks; Developer owns the detailed coding-task breakdown, implementation and continuous verification. The Developer's first implementation cycle after this handoff is limited to one subtask.
