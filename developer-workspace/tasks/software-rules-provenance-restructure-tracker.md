# Tracker — Software Rules Provenance and Ownership Restructuring

**Plan:** [Software Rules provenance restructure](../plans/software-rules-provenance-restructure-plan.md)  
**Decision:** [ZD-WF-DEC-2026-11-29-01](../decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md)  
**Owner:** Developer Agent  
**Branch:** `main`  
**Status:** In progress

## Status definitions

- **Not started:** no verified work yet.
- **In progress:** work is being performed; acceptance remains open.
- **Done:** the item is implemented and checked against repository evidence.
- **Blocked:** progress depends on missing authority or evidence; do not guess.

## Work tracker

| ID | Work item | Status | Evidence / notes |
|---|---|---|---|
| SRP-01 | Record and index the Product Owner decision | Done | Decision record and decision index created. |
| SRP-02 | Inspect existing Software Rules files and machine capture | Done | Reviewed README, scope, owner rules, PM material, evidence, traceability, capture structure and current rule IDs. |
| SRP-03 | Inventory Reverse Engineering Agent source-code rule groups | In progress | Phase 4 Hypatia/HypatiaDatabases groups and UI source-derived group identified; final cross-check pending. |
| SRP-04 | Inventory reference-software runtime/build/test evidence | In progress | Phase 7 runtime observation map contains RT-HYP, RT-HDB and RT-CLAM evidence groups; final ID/source cross-check pending. |
| SRP-05 | Separate documentation-derived constraints and Product Owner decisions | In progress | DOC-01..03 and owner-declared records identified; verify register wording. |
| SRP-06 | Attribute Product Manager material as inference/planning | In progress | 27 PM-FILE/PM-QUAR/PM-LINK statements identified; preserve draft/proposed/open status and existing source record. |
| SRP-07 | Publish origin and ownership register | Not started | Must link rule groups to exact existing RE source artifacts. |
| SRP-08 | Correct Software Rules README and evidence register | Not started | Clarify construction inputs versus ZeroDeck implementation facts. |
| SRP-09 | Verify no provenance was invented and no rule was promoted | Not started | Cross-check against original files and immutable references. |
| SRP-10 | Verify machine capture and close restructure | Not started | Preserve zero ZeroDeck runtime observations/source rules; update tracker with commit references. |
| SRP-11 | Resume Architect outcome 4.3 | Not started | Start only after SRP-01 through SRP-10 are Done. Keep existing task objective and user correction in scope. |

## Completion log

| Date | Update |
|---|---|
| 2026-11-29 | Created decision record, decision index, restructure plan and tracker. Began repository inventory. |

## Blockers and rules

- Do not use web research to fill unspecified source details.
- Do not edit Architect-owned `openspec/changes/core-product-architecture/tasks.md`.
- Do not classify reference-project runtime as ZeroDeck runtime.
- Do not classify Product Manager inference as software source/runtime capture.
- Do not promote draft/proposed/open PM statements to owner-approved requirements.
- Keep all changes on `main`.
