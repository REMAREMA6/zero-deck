# Tracker — Software Rules Provenance and Ownership Restructuring

**Plan:** [Software Rules provenance restructure](../plans/software-rules-provenance-restructure-plan.md)  
**Decision:** [ZD-WF-DEC-2026-11-29-01](../decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md)  
**Owner:** Developer Agent  
**Branch:** `main`  
**Status:** Restructure complete; Architect outcome 4.3 resumed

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
| SRP-03 | Inventory Reverse Engineering Agent source-code rule groups | Done | Phase 4 Hypatia/HypatiaDatabases groups and UI source-derived group identified; final cross-check pending. |
| SRP-04 | Inventory reference-software runtime/build/test evidence | Done | Phase 7 runtime observation map contains RT-HYP, RT-HDB and RT-CLAM evidence groups; final ID/source cross-check pending. |
| SRP-05 | Separate documentation-derived constraints and Product Owner decisions | Done | 28 documentation-derived rules (AND-STO, AND-SAF, AND-KEY and WR-API) are indexed under DOC-01..03; owner-declared records remain separate and overlapping IDs are noted. |
| SRP-06 | Attribute Product Manager material as inference/planning | Done | 27 PM-FILE/PM-QUAR/PM-LINK statements identified; preserve draft/proposed/open status and existing source record. |
| SRP-07 | Publish origin and ownership register | Done | [ORIGIN-AND-OWNERSHIP.md](../../software-rules/ORIGIN-AND-OWNERSHIP.md) includes RE rule groups, runtime evidence, docs, PM material, owner decisions and other prior-art candidates. |
| SRP-08 | Correct Software Rules README and evidence register | Done | README now separates reference evidence, PM inference, owner decisions and future ZeroDeck rules; EVIDENCE.md has an ownership interpretation section. |
| SRP-09 | Verify no provenance was invented and no rule was promoted | Done | All listed provenance comes from existing RE/product records; no missing source was researched or invented and PM proposal status was preserved. |
| SRP-10 | Verify machine capture and close restructure | Done | capture.json left unchanged; verified 7 scenarios, 0 executions, 0 observations, 0 runtimeRules, 0 sourceRules, 3 declaredContracts, 14 evidence and 15 coverage records. |
| SRP-11 | Resume Architect outcome 4.3 | In progress | Resumed after SRP-01 through SRP-10 closed. Updated 4.3 report and C5 tracker to focus on reference-derived capability/rule extraction; empirical benchmarks, qualified licensing review and owner decisions remain open. |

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


## Completion log

| Date | Update |
|---|---|
| 2026-11-29 | Closed SRP-01 through SRP-10. Provenance and ownership register, Software Rules README, Product Manager material metadata, evidence interpretation and decision archive are committed on `main`. Outcome 4.3 is now resumed as SRP-11. |


| 2026-11-29 | Outcome 4.3 resumed after the provenance restructure. Updated its report, task breakdown and implementation tracker to emphasize reference-derived capabilities and rule families rather than third-party dependency selection. |
