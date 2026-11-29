# Decision — Software Rules Governance, Classification and Agent Consideration

**Decision ID:** ZD-WF-DEC-2026-11-29-04  
**Date:** 2026-11-29  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** ZeroDeck Software Rules, agent operating responsibilities, architecture reconciliation and implementation sequencing

## Context

The Software Rules collection contains important knowledge about investigated software, proposed and approved ZeroDeck product behaviour, and decisions/constraints used while planning and constructing ZeroDeck. These records are valuable to different kinds of work, but they do not all describe the same target or have the same authority.

All agents need this knowledge to avoid repeating investigations, overlooking constraints, or making decisions without understanding prior work. At the same time, the Owner does not intend every recorded rule or agent decision to become unquestionable law. A rule must be considered and can be challenged through discussion with the Product Owner.

The agent names identify sequential roles and their instructions. They do not imply that separate underlying models or people must perform each role. The same model may act as Product Manager, OpenSpec Architect and Developer in sequence, while respecting each role's responsibilities and handoff boundaries.

## Decisions

### 1. All agents must consult the complete Software Rules collection

Before beginning relevant work, each of the following roles must consult the complete current Software Rules collection, not only rules it authored or rules attributed to a particular agent:

- Reverse Engineering Agent;
- Product Manager Agent;
- OpenSpec Architect Agent;
- Developer Agent.

The requirement applies regardless of authorship. A rule captured by Reverse Engineering can affect Product Management, Architecture or Development. A Product Manager proposal, Owner decision or Architect engineering constraint can be relevant to the other roles.

Agents must identify and consider applicable records, including their target, provenance, authority, maturity, evidence, limitations and current status. Consultation is not satisfied by reading only a role-specific subset or relying solely on a summary when the full relevant records are available.

### 2. Distinguish rules of the software from rules used to build software

The repository and agents must preserve two separate top-level purposes.

**A. Rules of the software / target-software rules**

These describe the target software itself: what it does, how it behaves, and what its source or runtime establishes. They are essential when reproducing the target's capabilities and when debugging, comparing or verifying an implementation.

Depending on evidence and target, this includes:
- reference software runtime rules and observations;
- reference software source-code rules;
- ZeroDeck runtime rules, once ZeroDeck can be executed and observed;
- ZeroDeck source-code rules, extracted from ZeroDeck's own implementation.

Every such record must identify the actual target and evidence class. A rule about a reference project is not automatically a rule of ZeroDeck.

**B. Rules used to build the software / construction-context rules**

These describe decisions, requirements, constraints, assumptions, recommendations, architecture choices, implementation directions and workflow decisions that informed or constrain the construction of ZeroDeck. They help agents understand why the product was planned or built in a particular way, investigate design/debugging questions, and continue work consistently.

This includes, with authority and maturity preserved:
- Product Manager research, inferences and proposals;
- Product Owner decisions and approved product policies;
- Architect decisions and proposed architecture;
- Developer technical/implementation decisions;
- engineering workflow and agent-governance decisions;
- relevant platform/provider documentation-derived constraints where they inform construction.

Construction-context rules are not proof that the implemented product behaves as described. Likewise, target-software rules are not automatically approved ZeroDeck construction requirements. The two categories must remain distinguishable in indexes, traceability and agent reasoning. Both are important and neither should be discarded.

### 3. Software Rules are mandatory context for consideration, not immutable law

All agents must take applicable Software Rules into consideration before acting. They are constraints and decision context, not unquestionable or permanently unchangeable law.

An agent may identify that a rule:
- appears mistaken or based on incomplete evidence;
- is no longer suitable for the current situation;
- conflicts with stronger evidence or another applicable rule;
- creates an avoidable technical, product, security, reliability or usability problem;
- needs clarification, narrowing, replacement or retirement.

When that happens, the agent must not silently ignore, bypass, rewrite or independently override the rule. It must explain the concern, cite the affected rule and evidence, describe consequences and alternatives, and raise the proposed change for discussion with the Product Owner.

The Product Owner decides whether an Owner-level decision or policy is changed. Once the Owner authorizes a change, record the new or superseding decision, preserve history, update affected Software Rules and downstream artifacts, and then proceed. For agent-authored proposals or technical choices, the responsible role may recommend a change; material conflicts affecting product policy, inherited constraints or architecture must be escalated through the appropriate Architect/Owner review rather than silently changed.

Considering a rule does not mean blindly following it. Challenging a rule does not authorize unilateral override.

### 4. Architect must reconcile architecture against both rules and actual Developer work

When updating the architecture, the OpenSpec Architect must inspect:
- the complete applicable Software Rules collection and its provenance/authority distinctions;
- relevant Reverse Engineering and Product Management workspaces and Product Owner decisions;
- the current architecture, decision log, open-decision register, traceability and outcome plans;
- the Developer's actual implementation, tests, CI evidence, reports, technical decisions, execution tracker and task breakdown.

The Architect's view of the system must represent all three:
1. what is intended to be built;
2. what has already been implemented and verified;
3. what remains to be built, corrected, reconciled or decided.

The Architect must compare implementation evidence with applicable target-software rules, construction-context rules, product contracts and architecture. It must then update the architecture and outcome-level implementation plan as needed:
- mark an outcome complete only when the required acceptance criteria are supported by verified implementation/evidence;
- update existing outcomes where scope, acceptance criteria, architecture or status needs correction;
- add new outcome-level tasks for genuine gaps or newly identified work;
- retain incomplete, blocked and owner-dependent work as open;
- preserve authority and provenance and do not convert proposals into Owner approvals.

The Architect owns architecture and outcome-level plans. It must not take over the Developer's detailed coding-task decomposition.

### 5. Developer resumes after the Architect's reconciliation, one task at a time

After the Architect completes the architecture and outcome-plan reconciliation, the Developer must:
1. inspect the updated architecture and task plan;
2. identify the next eligible, unblocked task according to dependencies and owner direction;
3. perform the Developer-owned detailed breakdown needed for that task;
4. implement and verify that one task;
5. update its own tracker and evidence;
6. stop and report the result before starting another task.

The Developer must not proceed to a second task in the same execution cycle unless the Product Owner explicitly changes this one-task-at-a-time instruction. If implementation exposes a rule or architecture conflict, the Developer reports it and waits for the required discussion/decision rather than silently overriding it.

### 6. Role names represent sequential operating modes, not separate underlying models

When the Owner directs work through multiple agents, the model must apply each named role's own responsibilities, authority and deliverable boundaries in sequence. It must not assume separate models or people are involved. The handoff and artifacts must preserve the role boundaries even when one model performs the roles sequentially.

## Consequences and required application

- Add this decision to the Product Owner decision index.
- Make the two rule purposes explicit in the Software Rules entry point and origin/ownership register.
- Ensure the Product Manager, Architect and Developer work from the full Software Rules collection, regardless of rule authorship.
- Reconcile the current architecture against the current Developer implementation and verified evidence before resuming implementation.
- Update outcome-level tasks to reflect completed work and genuine remaining gaps.
- After the Architect handoff, implement exactly one next Developer task and stop for review/reporting.

## Explicit non-decisions

This decision does not automatically approve every Product Manager proposal, Architect recommendation or Developer technical choice. It does not make reference-software behaviour a ZeroDeck requirement. It does not authorize silent changes to Owner policy, product scope, production providers, hosting, legal/security decisions or unresolved numeric limits. It does not claim any implementation task is complete without verification evidence.

## Related records

- [Software Rules provenance and agent ownership — ZD-WF-DEC-2026-11-29-01](2026-11-29-software-rules-provenance-and-agent-ownership.md)
- [Upstream decision inheritance and agent handoffs — ZD-WF-DEC-2026-11-29-03](2026-11-29-upstream-decision-inheritance-and-agent-handoffs.md)
- [Decision index](README.md)
- [Software Rules README](../../software-rules/README.md)
- [Software Rules origin and ownership register](../../software-rules/ORIGIN-AND-OWNERSHIP.md)
- [Core Product Architecture](../../openspec/changes/core-product-architecture/)
