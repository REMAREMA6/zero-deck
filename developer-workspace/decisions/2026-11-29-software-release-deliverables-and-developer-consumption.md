# Software Release Deliverables and Mandatory Developer Consumption

**Date:** 2026-11-29  
**Authority:** Product Owner decision / engineering workflow rule  
**Status:** Active

## Decision

Software release deliverables are first-class engineering inputs to implementation. They are not optional background documents and must not be replaced by an OpenSpec change, an implementation plan, or an agent's assumptions.

The release material is built collaboratively, with distinct ownership:

1. **Reverse Engineering Agent (RE):** creates the initial software release deliverable from the investigated software and the evidence it captures. It records what the reference software actually demonstrates, with source/runtime evidence and provenance.
2. **Product Management Agent (PM):** contributes its own release material based on product research, problem understanding, workflows, requirements and product reasoning. PM-originated material must remain distinguishable from facts extracted from reference software.
3. **OpenSpec Architect Agent:** OpenSpec does not have to create a software release deliverable merely because it creates or maintains the system specification. OpenSpec's purpose is to specify the system. The Architect is nevertheless allowed to add a software release deliverable when architectural work genuinely requires one.
4. **Developer Agent:** consumes the applicable software release deliverables before and during implementation. For every task, it must consult the relevant release material together with the implementation plan, task, specifications and existing code. The implementation plan describes the work to execute; the release deliverables provide substantive context and intent that the implementation must respect.

## Mandatory implementation rule

A Developer task is not ready to implement merely because an implementation plan exists. Before implementation, the Developer must:

- identify the relevant RE, PM and Architect-authored software release deliverables;
- read the applicable material, including relevant interface/UI material;
- use those deliverables when making implementation decisions;
- preserve provenance and distinguish observed behavior, product reasoning, architectural direction and owner-approved decisions;
- record a concrete gap when a required release deliverable is missing or does not cover the task;
- avoid silently substituting assumptions or generic best practices for missing project-specific intent.

The Developer should record which release deliverables were consulted in the task report or implementation evidence, and identify any conflicts or gaps before proceeding where they materially affect the implementation.

## Interface/UI release coverage

The interface is not exempt from release-level documentation. A backend or system release that does not describe the interface is not sufficient evidence or direction for building the UI.

The Reverse Engineering notes dated 2026-11-08 explicitly separate UI work from the backend-focused reverse-engineering goal. They describe runtime parity as recording page structure, resolved CSS, and JavaScript behavior (including hover, click and timing), then rebuilding and comparing at runtime. Therefore, when interface implementation is in scope, interface evidence and deliverables must be considered separately and explicitly.

When an applicable interface/UI release deliverable is missing:

1. Do not interpret the absence as permission to invent the interface or to omit it.
2. Check whether an existing ZeroDeck interface, reference application, screenshots, browser runtime, design files, component system or prior approved interface decisions provide evidence.
3. If a reference interface exists, capture its relevant screens, structure, visual rules, responsive behavior, interactions, states and assets in an interface-focused release deliverable, preserving evidence and provenance.
4. PM may add product/user workflow and interaction intent, clearly marked as product reasoning rather than observed reference behavior.
5. The Architect may add interface architecture or design direction when required. Owner-approved choices must remain distinguishable from agent proposals.
6. If there is no usable reference and no approved interface direction, surface the gap and obtain the necessary owner direction or an explicitly authorized design proposal before treating a speculative design as settled.
7. Once the relevant interface release material exists, the Developer must consult it alongside the implementation plan before building or changing the interface.

The interface deliverable may be part of a broader release package or a distinct interface-focused deliverable. The required outcome is that the UI has explicit, usable, evidence-grounded direction; the folder name or document title is secondary.

## Rationale

The purpose of this engineering system is to make software construction repeatable and continuously improvable. The release deliverables preserve the substance of what is being built and why. If Developers implement from task lists alone, the system risks losing important product, reference-software and interface knowledge at the point where implementation decisions are made.

This decision also corrects a workflow failure: implementation that does not systematically consult the applicable release deliverables is not following the intended engineering process.

## Consequences

- Agent definitions and skills should explicitly state each agent's release-deliverable ownership and required handoff.
- Developer instructions must make release consultation a mandatory pre-implementation step, not an optional suggestion.
- Implementation plans and trackers should identify relevant release deliverables or explicitly record that none exist and why.
- Missing interface material must be treated as a visible engineering gap, not silently filled with invented UI.
- Future post-build retrospectives must evaluate whether release material was created, discovered, consulted and correctly used, and use the findings to improve agent definitions, skills, prompts, tools, folder structures and handoffs.
- This decision does not change product scope or approve any particular UI design, engine, provider or technology.

## Source/context

- Product Owner instruction on 2026-11-29 in the ZeroDeck engineering workflow conversation.
- `reverse-engineering-business-software.md`, dated 2026-11-08, especially its statements that UI is a separate job and its runtime-parity method (page structure, resolved CSS, JavaScript behavior and runtime comparison).
- This is a workflow/engineering decision, not an OpenSpec product requirement.
