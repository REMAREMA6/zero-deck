# ZeroDeck — Software Rules and Build-Input Register

**Maturity:** Draft / mixed-origin evidence and product-planning deliverable  
**Governing model:** Software Rules 0.3.0 Draft  
**Current product scope:** First ZeroDeck MVP; see [scope and boundary](SCOPE.md)  
**Provenance decision:** [ZD-WF-DEC-2026-11-29-01](../developer-workspace/decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md)

## Important: these records do not all describe ZeroDeck

This directory contains material with different origins and purposes. Most existing records are inputs used to build ZeroDeck; they are not observations or source rules of the ZeroDeck implementation.

Keep these categories separate:

1. **Reverse Engineering Agent — reference-software rules and evidence.** Extracted from identified third-party/reference software source code or runtime, and from official platform/provider documentation. They describe the investigated target only.
2. **Product Manager Agent — inferred/planned product material.** Research, synthesis, inference, product decisions and proposed workflows intended to guide what should be built. These are not extracted software rules and are not automatically owner-approved.
3. **Product Owner decisions.** Explicit owner-declared scope and policy. These have their own authority and are not agent inference or software observations.
4. **ZeroDeck's own rules.** First-party source-derived ZPSR records are now captured for the MVP-01 analysis boundary. Runtime rules still require scenario executions and observations of the actual product build.

See [Origin, Ownership and Target Register](ORIGIN-AND-OWNERSHIP.md) before interpreting any record.

## Start here

1. [Origin, ownership and target register](ORIGIN-AND-OWNERSHIP.md)
2. [Scope and authority](SCOPE.md)
3. [Capability scenarios](SCENARIOS.md)
4. [Owner-declared rules](OWNER-RULES.md)
5. [Product Manager inferred/planned material](PRODUCT-MATERIAL-RULES.md)
6. [15-facet property map](FACET-MAP.md)
7. [Typed facet payload mapping](PAYLOAD-MAPPING.md)
8. [Scenario-level property inventory](PROPERTY-INVENTORY.md)
9. [Evidence and provenance register](EVIDENCE.md)
10. [Open required properties](OPEN-PROPERTIES.md)
11. [Rule traceability register](RULE-TRACEABILITY.md)
12. [Machine-readable capture](capture.json)

## What each group means

| Group | What it describes | Is it a ZeroDeck implementation rule? |
|---|---|---|
| Reference software source-code rules | How the named reference implementation is written/behaves according to inspected source | No |
| Reference software runtime evidence/rules | What happened when a named reference project was executed | No |
| Documentation-derived constraints | What official platform/provider documentation specifies | No; informs possible implementation |
| Product Manager inferred/planned material | What the PM Agent researched, inferred or proposed for ZeroDeck | Not proof of implementation; authority/maturity must be checked |
| Product Owner decisions | Explicit approved product direction/policy | Product intent/contract, not runtime observation |
| ZeroDeck runtime rules | Actual observed ZeroDeck behaviour after implementation | Yes |
| ZeroDeck source-code rules | Actual rules found in ZeroDeck's own source | Yes, as source-derived implementation facts |

## Evidence and authority

- A rule's source, target and evidence class must be explicit whenever the original record supplies them.
- Missing source details remain unspecified; do not invent them or conduct new research merely to fill gaps.
- Preserve immutable revisions, blob SHAs, file locations, line ranges, document sections and access dates where already available.
- Inference must remain labelled as inference.
- Proposed/open/draft Product Manager statements must not be promoted to owner-approved requirements.
- Reference-software behaviour must not be transferred to ZeroDeck without an explicit product decision.
- Unknown is not false, absent, safe, or not applicable.

## Current provenance inventory

The current register identifies 42 reference source-code rule records, 28 documentation-derived rule records, 27 Product Manager Agent inferred/planned statements, and separate Product Owner decision records. These are different classes and must not be added together as though they were 97 ZeroDeck implementation rules. See [ORIGIN-AND-OWNERSHIP.md](ORIGIN-AND-OWNERSHIP.md) for the exact ID groups, targets, overlaps and sources.

The scenario and property inventories are investigation/planning structures. They identify what should be investigated or resolved for the intended MVP; their presence does not prove that the corresponding behaviour exists in the ZeroDeck implementation.

## Existing capture status

The current machine-readable capture has 7 investigation scenarios, 0 executions, 0 observations, 0 ZeroDeck runtime rules, 3 ZeroDeck source-derived rules, 3 declared contracts, 16 evidence records and 15 facet coverage records.

This does not mean the repository contains no reverse-engineering work. Reference source rules and reference runtime/build/test evidence are catalogued in the RE workspace and indexed in [ORIGIN-AND-OWNERSHIP.md](ORIGIN-AND-OWNERSHIP.md). Product Manager material and Product Owner decisions are also recorded separately. The machine capture's ZeroDeck runtime-rule collection remains empty until scenario-level runtime observations are made. Its three source-derived rules describe only the inspected MVP-01 implementation paths and must not be mistaken for deployed-runtime guarantees.

## Governing Software Rules model

This deliverable follows the governing core model's separation of scenarios, executions, observations, runtime rules, source-derived rules, declared contracts, evidence, coverage and replication completeness. See the [Software Rules core model](https://github.com/REMAREMA6/software-rules/blob/main/specification/CORE.md), [evidence and provenance](https://github.com/REMAREMA6/software-rules/blob/main/specification/EVIDENCE-AND-PROVENANCE.md), [source-derived rules](https://github.com/REMAREMA6/software-rules/blob/main/specification/SOURCE-DERIVED-RULES.md), and [Replication Completeness Rule](https://github.com/REMAREMA6/software-rules/blob/main/specification/REPLICATION-COMPLETENESS.md).

## Product boundary

The first MVP scope contains:
- MVP-01: manual file security analysis;
- MVP-02: quarantine and file disposition;
- MVP-03: website and link checking, subject to Pro entitlement and a separate owner-controlled activation gate.

IP address tracking/investigation remains excluded from this MVP. Do not add unrelated candidate features or treat reference implementation details as adopted requirements.

## Maturity

The rule-origin and authority classification has been normalized under the restructuring plan and tracker. This does not make the underlying product capture complete or replication-sufficient. Required properties, evidence gaps, conflicts and unresolved owner decisions remain visible in [OPEN-PROPERTIES.md](OPEN-PROPERTIES.md) and the Phase 6 audit.

## Rule families and evidence/capture classes

**Owner decision:** [ZD-WF-DEC-2026-11-29-05](../developer-workspace/decisions/2026-11-29-software-rules-classification-names.md).

There are two top-level rule families. These names identify **which software the rule belongs to**:

1. **Reference Software Rules (RSR):** rules extracted from identified external/reference software, including open-source projects, that we investigate and use as references when understanding, designing and building ZeroDeck. They describe the named reference target, never ZeroDeck by default.
2. **ZeroDeck Product Software Rules (ZPSR):** rules describing the ZeroDeck product itself: its intended product behaviour and, as implementation evidence becomes available, its actual implemented behaviour.

ZPSR must preserve status:
- **Intended/declared:** PM proposals, product requirements, Owner decisions and product contracts describing what ZeroDeck should do. Preserve the author, authority and maturity; proposals are not automatically Owner-approved.
- **Implemented:** rules supported by inspection of ZeroDeck's own source code or observations of an identified ZeroDeck build running. Do not claim implementation merely from an intended/declared rule.

### Runtime and Source Code are separate evidence/capture classes

The existing classifications answer **how the rule was obtained**, not which rule family it belongs to:

- **Runtime:** captured by executing a named target and observing behaviour.
- **Source Code:** captured by inspecting a named target's source code.

Both can apply to either family:
- RSR can be Runtime-observed or Source-code-derived.
- ZPSR can be Runtime-observed or Source-code-derived once ZeroDeck has the relevant implementation/build.

Keep other origins separately named where applicable: official documentation-derived constraints, Product Manager proposals/inferences and Product Owner declarations/decisions. Do not mislabel documentation, proposals or Owner decisions as Runtime or Source Code.

| Rule family | What it describes | Possible evidence/origin |
|---|---|---|
| RSR — Reference Software Rules | A named external/reference product or open-source project | Runtime; Source Code; documentation-derived constraints |
| ZPSR — ZeroDeck Product Software Rules | ZeroDeck's intended product contract or actual product implementation | PM proposal/inference; Owner declaration/decision; ZeroDeck Source Code; ZeroDeck Runtime |

A reference rule does not automatically become a ZeroDeck product rule. If ZeroDeck adopts an idea from a reference, record the ZeroDeck rule separately with its own product rationale, authority and status.

### Mandatory consultation, with a discussion path

The Reverse Engineering, Product Manager, OpenSpec Architect and Developer roles must consult the **complete current Software Rules collection**, including both RSR and ZPSR, regardless of who authored each record. They must consider each relevant record with its target, evidence, limitations, authority and maturity. Reading only their own rules or only Reverse Engineering-authored records is insufficient.

These records are mandatory context for consideration, not immutable law. An agent that believes a rule is mistaken, unsuitable, conflicting or outdated must explain the concern, cite the rule and evidence, identify consequences and alternatives, and raise it for discussion with the Product Owner. No agent may silently ignore, bypass, rewrite or independently override it. The Owner may authorize a change; record the resulting decision, preserve history, and update affected rules and downstream artifacts.

### Architect and Developer handoff

The Architect must reconcile intended architecture with actual Developer implementation and verification evidence, update outcome-level tasks/statuses, and hand off. The Developer then decomposes the next eligible outcome, implements and verifies exactly one task per execution cycle, updates its own tracker and stops to report before starting another task.

See also [ZD-WF-DEC-2026-11-29-04](../developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md) and [ZD-WF-DEC-2026-11-29-05](../developer-workspace/decisions/2026-11-29-software-rules-classification-names.md).
