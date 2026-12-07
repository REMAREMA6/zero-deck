# ZeroDeck OpenSpec Tasks Registry

**Purpose:** Project-level index of architecture and implementation work recorded in OpenSpec. Outcome-level implementation plans and their acceptance criteria remain in each change's `tasks.md`. Detailed executable breakdowns are owned by the Developer Agent.

**Current branch:** `main`  
**Current change:** `core-product-architecture`  
**Status:** Reconciled on 2026-12-04 against the current Developer tracker and owner-verification finding. The 53-outcome plan reflects 18 Developer-reported Done, 13 Partial, 4 Blocked and 18 Not Started. Outcome 2.7 is Done: the Owner installed the E2E APK and manually verified SCR-02–SCR-09 on 2026-12-04 (finding F1). Automated Android Maestro/SAF-picker verification remains flaky and is not claimed as passed. The architecture remains subject to Product Owner review; hosted integrations remain deferred. Select the next eligible Developer outcome from the remaining incomplete work using the dependency graph; 2.7 is no longer in the queue.

| Work ID | Workstream | OpenSpec location | Status | Owner / next action | Exit evidence |
|---|---|---|---|---|---|
| ZD-ARCH-CORE | Core product architecture and Developer implementation plan | `openspec/changes/core-product-architecture/` | Reconciled against 53 Developer outcomes; Owner review pending | Product Owner reviews the reconciled architecture and any conflicts; Architect maintains outcome-level plan | Updated proposal/design/tasks, traceability, decision log, open-decision register and handoff |
| ZD-CORE-RECONCILIATION | Upstream workspace/decision inheritance and existing implementation review | `core-product-architecture/tasks.md` §1.6 | Done — 2026-11-29; see Developer reconciliation report | Architect has reconciled the outcome plan against the Developer evidence; Product Owner review pending | Consultation record, corrected execution plan, technical decisions, repository baseline and 53-outcome tracker |
| ZD-CORE-FOUNDATION | Core repository, modular backend boundary and PostgreSQL foundation | `core-product-architecture/tasks.md` §2 | Partial — workspace, API, DB and CI work already exists; Developer conformance review pending | Developer after outcome 1.6 | PostgreSQL migrations, CI workflow, real PostgreSQL integration evidence, deterministic test adapters |
| ZD-CORE-IDENTITY | Shared identity, authentication and authorization | `core-product-architecture/tasks.md` §3 | Developer reports complete; Architect conformance review pending | Developer after outcome 1.6 | Cross-platform identity/session tests, fail-closed authorization and revocation evidence |
| ZD-CORE-FILE | MVP-01 manual file analysis | `core-product-architecture/tasks.md` §4 | Partial — 4.3 reference capability/rule extraction is Done; 4.5 remains blocked on supported formats/budgets and remaining implementation outcomes are pending | Developer; Architect resolves architectural findings | Local-only analysis evidence, engine evaluation, four-outcome mapping, platform support matrix |
| ZD-CORE-QUARANTINE | MVP-02 quarantine and file disposition | `core-product-architecture/tasks.md` §5 | Not started/blocked — platform and cryptographic policy gates remain | Developer; Architect coordinates unresolved decisions | Verified local encrypted storage, explicit confirmation, restore/deletion/recovery tests |
| ZD-CORE-WEB | MVP-03 website/link checking | `core-product-architecture/tasks.md` §6 | Partial — fake provider/gate work exists; production provider remains blocked | Developer; Product Owner approves production provider/cost policy later | Consent and independent gate tests; zero calls when denied; fake provider tests |
| ZD-CORE-UI | Reuse and integrate existing owner-supplied UI screens | `core-product-architecture/tasks.md` §2.7 | **Done — Owner manually verified installed E2E APK and full SCR-02–SCR-09 journey on 2026-12-04 (finding F1); automated Maestro/SAF-picker flow remains flaky and unverified** | Closed; automation follow-up is test-infrastructure | SCR-02–SCR-09 integrated on Web/Android with original hierarchy/styles and real state; demo behaviour removed |
| ZD-CORE-ASSURANCE | Cross-platform core exit validation | `core-product-architecture/tasks.md` §7 | Not started — after core implementation | Developer provides continuous evidence; later independent Software Assurance Agent by owner | E2E, security, privacy, performance, recovery and core-stage completion report |
| ZD-INTEGRATIONS | Hosted integrations and deployment (Neon, Vercel, approved providers) | Separate future OpenSpec change — not yet created | Deferred until core is working and tested | Architect updates architecture after core-stage evidence and owner authorization | Integration plan, secrets/configuration, deployment, rollback and live verification |

## Registry rules

- This registry is an index, not a second source of detailed task truth.
- Detailed tasks, acceptance criteria, verification methods and evidence requirements belong in the linked OpenSpec change.
- Status is updated only when supported by repository artifacts or test evidence.
- Developer implementation and its tests are one continuous responsibility; do not create a separate routine test-agent workstream.
- The Architect owns architectural changes discovered during implementation; the Developer raises material conflicts rather than silently changing architecture.
- Hosted integrations do not begin until core-stage exit evidence exists and the owner authorizes the next stage.
- Work directly on `main` for routine project changes, following the Owner's branch policy; do not create routine feature branches or PRs.
- Existing implementation is already underway. Developer must complete outcome 1.6 before resuming implementation under the updated architecture.
- Hosted integrations, production provider activation and deployment remain deferred until the core-stage exit evidence and a separate Owner authorization.


## Role-boundary clarification

- Architect-authored entries in OpenSpec are outcome-level implementation plans: goals, scope, constraints, dependencies, observable results and acceptance criteria.
- The Architect does not decompose those plans into small coding tasks or prescribe the Developer's execution sequence.
- The Developer Agent owns repository inspection, use of the planning-and-task-breakdown skill, detailed task decomposition, dependency ordering, checkpoints, engineering choices, implementation and continuous testing.
- Developer breakdowns belong in the Developer's own workspace. They do not replace or rewrite the Architect's outcome-level plans.

## Software Rules and sequential role handoff

- All agent roles consult the complete Software Rules collection regardless of authorship.
- Preserve the distinction between target-software rules (what the investigated/implemented software does) and construction-context rules (decisions and constraints used to build it).
- Rules are mandatory context for consideration, not immutable law. Challenge through evidence-led discussion with the Product Owner; never silently override.
- The Architect reconciles intended architecture with actual Developer implementation and verified evidence, updates outcome-level plans, and hands off.
- The Developer then decomposes the next eligible outcome into small tasks, implements and verifies exactly one task, updates its tracker, and stops to report before another task.
- See [Owner decision ZD-WF-DEC-2026-11-29-04](../developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md).
