# Decision — Upstream Decision Inheritance and Agent Handoffs

**Decision ID:** ZD-WF-DEC-2026-11-29-03  
**Date:** 2026-11-29  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** Agent succession, workspace consultation, inherited decisions, technology constraints, interface reuse and Developer implementation authority

## Context

The project is built through successive agent roles. Each role receives work produced by earlier roles. The current workflow did not consistently require a downstream agent to inspect the predecessor's workspace and complete deliverables before making its own plan. This allowed decisions, constraints, source evidence and existing implementation work to be missed or described as undecided.

The OpenSpec Architect's current agent definition also says not to read the other planning agent's outputs. That rule conflicts with the Product Owner's intended succession model and must be corrected in the agent-system prompt/skill during the workflow-improvement pass.

An agent name denotes a role/position with its own definition and instructions. It does not imply a different underlying model or human. The same model may act sequentially under Reverse Engineering, Product Management, Architect and Developer role definitions, with each handoff preserved as a distinct stage.

## Decision

### 1. Every downstream agent must inspect the work of its predecessor

The required handoff sequence is:

1. **Reverse Engineering Agent → Product Management Agent.** Before product planning, PM must inspect the relevant RE workspace, source/runtime evidence, Software Rules, known limitations, open properties and RE deliverables.
2. **Product Management Agent → OpenSpec Architect Agent.** Before architecture, Architect must inspect the relevant PM workspace and deliverables, all Product Owner decisions, product contracts, PM recommendations, stack directions, workflows, screen/design materials and deferred questions. Architect must also consult the RE workspace and Software Rules so product and technical decisions remain grounded in evidence and known constraints.
3. **OpenSpec Architect Agent → Developer Agent.** Before implementation, Developer must inspect the current architecture, decision log, open-decision register, outcome plans, traceability, relevant RE/PM workspaces and release material, and the existing product code/reference implementation.

The handoff is not satisfied by reading only a summary or the last handoff document when the predecessor's workspace contains additional relevant decisions or evidence.

### 2. Inherit decisions with their actual authority and status

Downstream agents must carry forward upstream decisions and constraints. They must not reset a decision to "open" merely because they did not read it.

Preserve these distinctions:

- **Product Owner decisions:** binding within their recorded scope.
- **Reverse Engineering evidence:** establishes what the inspected reference source/runtime/documentation supports; it is not automatically a ZeroDeck product requirement.
- **Product Management material:** product research, reasoning, proposals, workflows and declared product contracts. Preserve whether each item is owner-approved, PM-proposed, provisional, deferred or open.
- **Architect decisions:** technical architecture choices made within Product Owner policy and the inherited PM/RE context.
- **Developer choices:** implementation details selected only where upstream decisions and architecture leave room.

A downstream agent must not silently promote a proposal into an owner-approved decision, and must not ignore a proposal or constraint because it is not a formal owner decision. If an upstream recommendation remains provisional, the Architect must explicitly evaluate it, adopt it into the architecture proposal, reject it with reasons, or return a material conflict for owner direction. The Developer may not independently override it.

### 3. Developer freedom is bounded by inherited constraints

The Developer has discretion over implementation details only inside the approved architecture and inherited decisions.

Examples:
- The Developer may choose internal component organization, data-access patterns or supporting libraries where they are genuinely open.
- The Developer may not replace an inherited client framework, database direction, first-party authentication/backend boundary, platform choice, product scope, data-transfer policy or security invariant without an Architect/Owner-approved architecture change.
- A decision being absent from the Developer prompt does not make it open if it exists in the upstream workspace.

### 4. Carry forward the Product Management stack baseline

The Product Management workspace already contains a platform/integration architecture assessment and a recorded preferred direction. The Architect must consume it rather than claim the stack is wholly undecided.

The inherited baseline to carry into the architecture is:

- **Android client:** Expo + React Native + TypeScript, with native Android modules where actual platform capabilities require them and have been validated.
- **Web client:** a separate React/Next.js client, not an assumption that browser and Android capabilities are identical.
- **Shared code:** TypeScript domain types, API contracts, validation and non-platform business rules where useful; do not force platform-specific UI or file operations into one abstraction.
- **Backend:** ZeroDeck-owned trusted backend and first-party authentication; use mature security/protocol libraries, not custom cryptography or a hosted identity provider.
- **Database:** PostgreSQL for the initial core build and real CI integration tests. Neon is the preferred managed PostgreSQL direction for the later integration stage, not a core-build prerequisite.
- **MVP storage:** no cloud file/quarantine bucket by default; defer Sanity, Cloudinary and other nonessential hosted services; keep payment-provider choice provider-neutral and deferred.
- **Hosting/runtime and concrete backend framework/libraries:** preserve as open where the PM assessment leaves them open, unless the Architect explicitly selects them.

The PM assessment itself labels the client stack as a leading recommendation rather than a final approved implementation architecture. The Product Owner's instruction in this conversation is that this baseline must be carried forward as a real upstream constraint and must not be ignored or treated as a blank slate. The Architect adopts it as the architecture baseline; any material deviation requires an explicit architecture decision and owner review. This record does not misrepresent the PM artifact's original authority label.

### 5. Reuse the existing owner-supplied interface; do not rebuild it from scratch

The Product Owner clarified on 2026-11-29:

- `lordwhitefire/Zerodek` is the owner's original repository/account containing the already-built mock screens and UI boilerplate.
- `REMAREMA6/zero-deck` is the repository used for AI-assisted construction of the current ZeroDeck product.
- Felix is the person requesting the software to be built.

The existing screen source is therefore an owner-supplied implementation/design asset, not an unrelated third-party interface that requires a new reverse-engineering exercise.

The Architect and Developer must:
- use the pinned existing screen source as the starting interface implementation;
- preserve its visual structure, hierarchy, styles, assets and interaction patterns wherever compatible with the approved MVP and architecture;
- adapt navigation, platform bridges and callbacks as needed, without redesigning/recreating the screens from scratch;
- replace demo/sample behaviours with real domain/service behaviour or truthful unavailable/unsupported states;
- never treat placeholder progress, sample results or demo quarantine actions as evidence that scanning, provider lookup or file disposition works;
- keep the current MVP boundary: SCR-02–SCR-09 cover the three approved capabilities; SCR-01 Welcome is an entry-screen reference whose exact MVP inclusion is not established; screens beyond the MVP must not be promoted solely because they exist.

Existing UI-SRC source-derived rules remain useful supplementary evidence. No new unrelated-software reverse engineering or additional UI software-rule extraction is a prerequisite for reusing the existing screens. Runtime verification of the actual ZeroDeck implementation remains a later Developer test/evidence responsibility.

### 6. Preserve and consult upstream release material

The existing decision on software release deliverables remains active. RE creates the initial release deliverable, PM contributes its own product/research release material, and Architect may add a release deliverable when architectural work requires it. Developer must consult all applicable release materials before implementation.

If a standalone release deliverable is absent, Developer must not assume there is no upstream context. It must consult the predecessor's relevant workspace artifacts, record the missing deliverable as a gap, and avoid silently substituting assumptions.

For the current repository, the relevant RE inputs include the Software Rules workspace, RE closeout, interface source review, UI-SRC rules and preserved owner-supplied screen source. Relevant PM inputs include the five product contracts, owner decision records, platform/integration assessment, Phase 9 handoff and applicable screen/design material. A separately titled RE or PM software-release package was not found in the repository tree during this review; this absence must remain visible until the relevant release material is formally organized.

### 7. Every handoff must carry a consultation and conflict record

Before planning or implementation, the receiving agent must record:

- predecessor workspaces and deliverables inspected;
- specific decisions, requirements, rules, source evidence and releases that govern the task;
- which items are owner-approved, proposed, deferred or unknown;
- conflicts, stale documents, missing release material and unresolved questions;
- how inherited constraints were applied to the new plan.

The receiving agent must not claim a complete review if relevant workspace material was not inspected.

## Application to the current ZeroDeck repository

The review found:

- PM's platform assessment already recommends Expo/React Native/TypeScript for Android, separate React/Next.js for Web, shared TypeScript contracts, a first-party backend/authentication model and Neon PostgreSQL as the preferred managed database direction.
- The PM tracker records owner direction for first-party authentication/backend and Neon as the preferred managed database; the working agreement separately directs PostgreSQL for core development/CI and Neon for later integration.
- The current Developer selections (Next.js, Expo/React Native, TypeScript, PostgreSQL, Fastify/Node, Zod and maintained Argon2id library) are broadly compatible with that baseline. Fastify/Node and supporting packages remain Developer implementation choices where the PM/Owner did not select them.
- The current Developer plan's phrase "from an empty application surface" is inaccurate because the owner-supplied screen source already exists.
- The current Web and Android shells do not yet integrate the preserved owner-supplied screen components. This is an outstanding UI integration task, not permission to design a new interface.
- The previous Architect handoff's "Implementation status: Not started" is stale; the Developer tracker records existing implementation, CI evidence and partial outcomes. The updated architecture must require a Developer reconciliation rather than erase that work.
- The account-deletion policy record separately supersedes the earlier deferred account-deletion schedule question: 30 days to delete personal account data, then 12 calendar months for the minimal deletion audit record, with applicable-market legal review still required before production activation.

## Consequences

- The existing OpenSpec architecture and Developer handoff must be updated to reflect the PM stack baseline, the existing UI source, current implementation state and mandatory upstream consultation.
- The Architect adds an explicit outcome for integrating the preserved UI into the existing Web/Android clients.
- The Developer must reconcile its own execution plan, technical-decision note, repository baseline, tracker and task breakdown after the updated architecture is handed over. The Architect does not silently rewrite Developer-owned evidence.
- The Architect agent definition and its boundary/handoff skills must later be revised so "do not read predecessor workspaces" cannot contradict this decision.
- PM, Architect and Developer prompts must make decision inheritance and authority-status preservation explicit.
- These decisions must be included in the post-build workflow-improvement retrospective.

## Related records and artifacts

- [Software Rules provenance and agent ownership](2026-11-29-software-rules-provenance-and-agent-ownership.md)
- [Software release deliverable ownership and Developer consumption](2026-11-29-software-release-deliverables-and-developer-consumption.md)
- [Preserved owner-supplied interface source](../reference-interface/lordwhitefire-Zerodek/SOURCE-SNAPSHOT.md)
- [Product Management platform/integration assessment](../../product-management/2026-11-27/10-PLATFORM-INTEGRATION-ARCHITECTURE.md)
- [Product Management architecture handoff](../../product-management/2026-11-28/40-ARCHITECTURE-HANDOFF.md)
- [RE interface source review](../../re/zerodek-product-re/2026-11-27/PHASE-6-INTERFACE-SOURCE-REVIEW.md)
- [Current architecture](../../openspec/changes/core-product-architecture/design.md)

## Explicit non-decisions

This workflow decision does not expand the owner-approved MVP, select a malware engine or URL provider, approve cloud file storage, select production hosting, or settle technical questions that the upstream artifacts leave open. It does not convert every PM-proposed requirement into an owner-approved product policy.
