# Decision — Software Rules Provenance and Agent Ownership

**Decision ID:** ZD-WF-DEC-2026-11-29-01  
**Date:** 2026-11-29  
**Decision owner:** Product Owner  
**Status:** Accepted  
**Scope:** ZeroDeck Software Rules capture, agent responsibilities, evidence provenance, and future-project workflow design

## Context

The existing `software-rules/` deliverable combines records created for different purposes. Some material was captured by the Reverse Engineering Agent from inspected software or reference documentation. Other material was produced by the Product Manager Agent through product research, analysis, inference and planning. Owner decisions are also recorded. These are not interchangeable forms of knowledge.

The previous presentation of all of this material as "ZeroDeck Software Rules" risks implying that reference-software behaviour or Product Manager proposals describe the actual behaviour of ZeroDeck. That is incorrect. These records are used to inform and guide the construction of ZeroDeck; they are not automatically rules of the ZeroDeck implementation.

## Decision

### 1. Distinguish rule origin, agent responsibility, and target

Every captured rule or rule-like statement must be attributable to its origin and purpose.

**A. Reverse Engineering Agent — rules extracted from reference software**

The Reverse Engineering Agent investigates existing software and records what its evidence supports. Relevant classifications include:

- **Reference Software Runtime Rules:** behaviour observed while an identified reference software is running.
- **Reference Software Source Code Rules:** behaviour, implementation constraints or structural rules extracted from an identified reference software's source code.
- **Reference Documentation-Derived Constraints:** relevant rules or contracts stated in official platform/provider documentation. These are documentation-derived, not runtime observations or source-code extraction.

Each record must identify the software/document being investigated and cite the source that was actually specified or inspected: repository and immutable revision/blob where available, file and code location, or documentation URL/section and access date. Keep evidence limitations visible.

These rules describe the reference target, not ZeroDeck. They may inform implementation, but do not become ZeroDeck requirements merely because they were captured.

**B. Product Manager Agent — inferred/planned product requirements**

The Product Manager Agent's material is product research, synthesis, inference, planning and proposed product policy. It is not software reverse engineering and must not be labelled as runtime-observed or source-code-derived software rules.

Attribute this material to the Product Manager Agent. Preserve the original maturity and authority labels, including proposed, planned, draft, open decision, provisional and owner-approved where applicable. Record a source only when the existing material specifies one. Do not invent or research missing sources as part of provenance normalization.

These statements are intended to guide the construction of ZeroDeck. They do not establish that ZeroDeck currently behaves that way.

**C. Product Owner decisions**

Explicit owner decisions remain separately attributed to the Product Owner. Do not reclassify them as Product Manager inference or Reverse Engineering Agent capture. Owner authority must remain distinguishable from proposals and evidence.

### 2. Distinguish ZeroDeck's own rules after implementation

Once ZeroDeck has an implemented target, its own rules can be captured separately:

- **ZeroDeck Runtime Rules:** rules supported by observations of the actual running ZeroDeck product, with target build/version, environment, scenario, execution and observation evidence.
- **ZeroDeck Source Code Rules:** rules extracted from ZeroDeck's own source code, with repository revision, file and code location.

These are the categories that describe ZeroDeck itself. They must not be backfilled from reference software or Product Manager plans.

### 3. Provenance is mandatory where known; unknown sources stay unknown

- Attach each rule to its actual source/evidence whenever that source is already specified or was directly inspected.
- Preserve immutable revisions, blob identifiers, file paths, line ranges, document sections, URLs and access dates when available.
- If the original record does not specify a source, mark it as **Source not specified in original record** or equivalent.
- Do not conduct new research merely to fill missing provenance during this restructuring.
- Do not fabricate citations, source files, revisions, runtime observations, or confidence.
- Keep inference explicitly labelled as inference.

### 4. Preserve the distinction between building inputs and implementation facts

The repository must make these three questions answerable independently:

1. What does an investigated reference software actually do?
2. What has the Product Manager proposed, inferred or planned that ZeroDeck should do?
3. What does ZeroDeck itself actually do after implementation?

The answer to one question must never be presented as the answer to another.

### 5. Preserve decision history for future projects

Important Product Owner decisions about agent responsibilities, workflow, evidence, handoffs, repository structure and review methodology must be recorded under `developer-workspace/decisions/`.

At the post-build review, these records must be extracted and synthesized into workflow improvements for the next project. Do not rely on conversational history as the only record of an important decision.

## Application to current repository

- The Phase 4 `HYP-FILE`, `HYP-DB` and `HYP-GEN` records are Reverse Engineering Agent source-code rules about the pinned Hypatia and HypatiaDatabases references.
- `UI-SRC-001` through `UI-SRC-011` are Reverse Engineering Agent source-code rules about the pinned `lordwhitefire/Zerodek` UI source. They are not runtime rules and do not establish implemented ZeroDeck behaviour.
- `RT-HYP`, `RT-HDB` and `RT-CLAM` records are runtime/build/test evidence from the named reference projects. They are not ZeroDeck runtime observations.
- `DOC-01` through `DOC-03` are official platform/provider documentation-derived constraints, not source-code or runtime rules.
- `PM-FILE`, `PM-QUAR` and `PM-LINK` records are Product Manager Agent product-material/inferred workflow statements from a working-draft product document. Preserve each statement's maturity and source notes.
- `ZD-OWNER` and `ZD-LINK-OWNER` records are Product Owner decisions, not agent-extracted software rules.
- The current machine capture has zero ZeroDeck runtime observations and zero ZeroDeck source rules. Do not interpret this as a failure: these categories are to be populated from ZeroDeck after the corresponding implementation exists and can be inspected.

## Consequences

- `software-rules/` must expose origin, agent, target, evidence class and authority at its entry point.
- Reverse-engineering catalogs and Product Manager requirements must remain separately identifiable.
- Existing rule content and IDs should be preserved unless a correction is needed to prevent false attribution.
- Provenance gaps remain visible rather than being silently researched or guessed.
- A dedicated work plan and tracker are required for this normalization so that a long audit is completed incrementally and progress is not lost.
- The Product Manager material remains useful as a construction input; this decision does not discard it or automatically approve every proposal.

## Related work

- [Software Rules origin and ownership register](../../software-rules/ORIGIN-AND-OWNERSHIP.md)
- [Software Rules restructuring plan](../plans/software-rules-provenance-restructure-plan.md)
- [Software Rules restructuring tracker](../tasks/software-rules-provenance-restructure-tracker.md)
- [Decision index](README.md)

## Explicit non-decisions

This decision does not select new software, dependencies, engines, providers, architectures or product features. It does not authorize new source research. It does not declare all Product Manager statements owner-approved. It does not claim that ZeroDeck has runtime observations or that the Software Rules capture is complete.
