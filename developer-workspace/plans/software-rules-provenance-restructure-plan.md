# Plan — Software Rules Provenance and Ownership Restructuring

**Plan ID:** ZD-WF-PLAN-2026-11-29-01  
**Status:** In progress  
**Owner:** Developer Agent  
**Governing decision:** [ZD-WF-DEC-2026-11-29-01](../decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md)  
**Tracker:** [Software Rules restructuring tracker](../tasks/software-rules-provenance-restructure-tracker.md)  
**Branch:** `main`

## Objective

Make the existing `software-rules/` directory accurately communicate which material was captured by the Reverse Engineering Agent, which was produced by the Product Manager Agent as product research/inference/planning, which represents Product Owner decisions, and which future records will describe ZeroDeck itself after implementation.

Preserve existing content, IDs, authority and evidence. Use only sources already recorded in the repository. Do not conduct new research to fill provenance gaps.

## Target classification

| Class | Producer | Target | What it means |
|---|---|---|---|
| Reference Software Runtime Rules | Reverse Engineering Agent | Named investigated software | Observed runtime behaviour from the reference target |
| Reference Software Source Code Rules | Reverse Engineering Agent | Named investigated software | Rules extracted from inspected source code |
| Reference Documentation-Derived Constraints | Reverse Engineering Agent | Named platform/provider/document | Constraints stated by inspected documentation |
| Product Manager Inferred/Planned Requirements | Product Manager Agent | Intended ZeroDeck product | Research, synthesis, inference, workflow planning and product proposals; not software capture |
| Product Owner Decisions | Product Owner | ZeroDeck product direction | Explicit owner authority, separate from agent-generated proposals |
| ZeroDeck Runtime Rules | Reverse Engineering Agent, after implementation | Actual ZeroDeck build | Runtime rules observed from ZeroDeck itself |
| ZeroDeck Source Code Rules | Reverse Engineering Agent, after implementation | ZeroDeck source repository | Rules extracted from ZeroDeck's own source code |

## Scope and boundaries

In scope:
- Audit the existing rule/evidence records and identify their origin from existing repository metadata.
- Catalogue Reverse Engineering Agent source-code rules and runtime/build/test evidence from investigated projects.
- Separate documentation-derived constraints from software runtime/source-code rules.
- Attribute Product Manager Agent material as inference/planning, retaining source and maturity labels already present.
- Keep Product Owner decisions separately attributed.
- Explain that the machine-readable capture's ZeroDeck runtime/source rule collections are currently empty and must not be populated with reference or PM material.
- Add a durable decision record, plan, tracker and entry-point guidance.

Out of scope:
- New internet/source research to fill missing source details.
- Re-evaluation or alteration of the technical substance of extracted rules.
- Converting reference rules or PM proposals into ZeroDeck implementation facts.
- Promoting draft/proposed Product Manager material to owner-approved requirements.
- Changing the governing Software Rules schema or inventing capture records.
- Rewriting Architect-owned OpenSpec tasks.
- Continuing Architect outcome 4.3 until this restructuring is complete.

## Work breakdown

### A. Establish decision history
1. Create a decision-record index and this decision record.
2. State how important future workflow/agent decisions are to be captured.
3. Preserve decision authority and supersession history.

### B. Inventory current Software Rules material
1. Inspect the directory entry point and every current rule/evidence register.
2. Identify Reverse Engineering Agent source-code rule groups and their reference targets.
3. Identify reference runtime/build/test evidence groups and their limits.
4. Identify official documentation-derived constraints.
5. Identify Product Manager Agent material and its existing source/maturity labels.
6. Identify Product Owner decisions separately.
7. Do not infer provenance where the repository does not provide it.

### C. Publish origin and ownership register
1. Add a single origin/ownership register with links to source artifacts.
2. Include rule ID ranges/groups and counts only where directly supported by current files.
3. Make clear that reference rules do not describe ZeroDeck.
4. Make clear that Product Manager requirements are inferred/planned construction inputs.
5. Make clear that ZeroDeck runtime/source rules are future capture categories.

### D. Correct Software Rules entry points
1. Rewrite `software-rules/README.md` to introduce the classification before describing content.
2. Update Product Manager material metadata/title so its authorship and inferred/planned nature are explicit, without changing rule statements.
3. Align evidence-register labels where they currently risk implying product/software capture.
4. Preserve the existing capture schema and payload unless an actual schema defect is discovered; no such change is currently planned.

### E. Verify and close
1. Cross-check all identified rule IDs against their source files.
2. Check every existing source reference is retained and no missing source is invented.
3. Check the machine capture still reports zero ZeroDeck runtime observations and source rules.
4. Check owner decisions remain separate.
5. Update tracker with exact completed work, remaining limitations and commit links.
6. Only after closure, resume Architect outcome 4.3 with its existing purpose and correct scope.

## Acceptance criteria

- [ ] Decision is committed and indexed for post-build review.
- [ ] Software Rules entry point distinguishes agent, target, purpose, authority and evidence class.
- [ ] Every currently identified RE rule group is listed with its IDs, target and original source artifact.
- [ ] Runtime evidence from reference projects is clearly labelled as reference evidence, never ZeroDeck runtime.
- [ ] Product Manager material is clearly attributed to PM Agent inference/planning and retains its existing source/maturity metadata.
- [ ] Owner decisions remain distinct from both agent classes.
- [ ] Missing sources remain explicitly unspecified; no new research was performed.
- [ ] Existing machine capture is not falsely populated with ZeroDeck rules.
- [ ] Cross-links and tracker are accurate.
- [ ] Outcome 4.3 resumes only after this plan is complete.
