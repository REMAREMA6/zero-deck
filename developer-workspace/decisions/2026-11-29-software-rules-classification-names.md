# Decision — Distinguish Reference Software Rules from ZeroDeck Product Software Rules

**Decision ID:** ZD-WF-DEC-2026-11-29-05  
**Date:** 2026-11-29  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** Software Rules taxonomy, evidence classification and all agent workflows

## Context

The Software Rules collection needs two clearly named groups. The distinction is not simply between rules used during construction and rules observed at runtime. It is about **which software the rule belongs to**.

One group contains rules extracted from other, existing software (including open-source projects) that we investigate and use as references while understanding, designing and building ZeroDeck. The other group contains rules that describe the ZeroDeck product itself.

The existing Runtime and Source Code classifications already describe how rules are captured or evidenced. They must remain distinct from this new target/family classification.

## Decisions

### 1. Use two top-level rule families

**A. Reference Software Rules (RSR)**

Rules extracted from an identified external/reference software product or open-source project. They describe that reference target, not ZeroDeck. We investigate these rules to understand capabilities, implementation approaches, workflows, constraints and behaviour that may inform ZeroDeck.

Examples of reference targets include Hypatia, HypatiaDatabases, ClamAV and the pinned `lordwhitefire/Zerodek` interface source. A reference rule does not automatically become a ZeroDeck product requirement, implementation decision or dependency.

**B. ZeroDeck Product Software Rules (ZPSR)**

Rules that describe the ZeroDeck product itself: its product behaviour, business logic, workflows, data, permissions, interface, security and other product characteristics.

ZPSR includes both:
- **Intended/declared product rules:** product requirements, proposed or approved product behaviour, owner decisions and product contracts describing what ZeroDeck should do. Preserve whether each is a PM proposal, draft, Owner-approved decision or another authority/maturity level.
- **Implemented product rules:** rules established from ZeroDeck's own source code or observed while an identified ZeroDeck build is running. These describe what the implementation actually does.

A proposed or declared ZPSR is not proof that the implementation already behaves that way. Keep intended/declared and implemented/verified status explicit.

### 2. Runtime and Source Code are evidence/capture classifications, not the two rule families

The existing classifications remain:

- **Runtime:** evidence or rules captured by executing a named target and observing its behaviour.
- **Source Code:** evidence or rules extracted by inspecting a named target's source code.

These classifications can apply within either rule family:
- Reference Software Rules can be Runtime-observed or Source-code-derived.
- ZeroDeck Product Software Rules can be Runtime-observed or Source-code-derived once ZeroDeck has the relevant implementation/build.

Therefore every record must make both dimensions clear:
1. **Rule family / target:** RSR or ZPSR, and the exact software/product target.
2. **Evidence/capture class:** Runtime, Source Code, or another clearly identified origin such as official documentation, Owner declaration or PM proposal.

Documentation-derived constraints remain separately labelled as documentation-derived; they are not to be mislabelled as Runtime or Source Code. Product Owner decisions and PM proposals also retain their actual authority/origin labels.

### 3. Keep reference inputs separate from ZeroDeck product rules

A rule discovered in external software remains an RSR even when it inspires a ZeroDeck design. If ZeroDeck adopts an equivalent behaviour, that adoption must be represented separately as a ZPSR with its own authority and product rationale. Do not copy or relabel the reference rule as if it were already a ZeroDeck rule.

Reference rules inform and support investigation/design. ZPSR describes the product being specified and built. Both are important and must remain traceable to their evidence and authority.

### 4. Preserve the existing governance decision

All agents must consult the complete Software Rules collection, including both RSR and ZPSR, regardless of authorship. These records are mandatory context for consideration, not immutable law. An agent that identifies a problem must present evidence, impact and alternatives for discussion with the Product Owner; no silent or unilateral override is allowed.

## Required application

- Update the Software Rules entry point, origin/ownership register, standing agent rules and relevant decision records to use these exact names.
- Keep Runtime and Source Code as a separate evidence/capture dimension.
- Preserve existing IDs, provenance, source targets, authority and maturity.
- Do not claim external/reference rules are ZeroDeck rules.
- Do not claim intended/declared ZPSR is implemented until ZeroDeck source or runtime evidence supports that status.
- Apply this taxonomy when the Product Manager, Architect, Reverse Engineering Agent and Developer consult or create Software Rules.

## Related decisions

- [ZD-WF-DEC-2026-11-29-01 — Software Rules provenance and agent ownership](2026-11-29-software-rules-provenance-and-agent-ownership.md)
- [ZD-WF-DEC-2026-11-29-04 — Software Rules governance, classification and agent consideration](2026-11-29-software-rules-governance-and-agent-consideration.md)
- [Decision index](README.md)
