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
4. **ZeroDeck's own rules — future capture.** Once ZeroDeck is implemented, capture its actual runtime rules and its own source-code rules separately, with first-party build/revision evidence.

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

The current machine-readable capture has 7 investigation scenarios, 0 executions, 0 observations, 0 ZeroDeck runtime rules, 0 ZeroDeck source rules, 3 declared contracts, 14 evidence records and 15 facet coverage records.

This does not mean the repository contains no reverse-engineering work. Reference source rules and reference runtime/build/test evidence are catalogued in the RE workspace and indexed in [ORIGIN-AND-OWNERSHIP.md](ORIGIN-AND-OWNERSHIP.md). Product Manager material and Product Owner decisions are also recorded separately. The machine capture's empty ZeroDeck runtime/source rule collections must remain honest until ZeroDeck itself can be inspected.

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
