# Decision — Keep Software Rule Families Scoped to Their Owning Product

**Decision ID:** ZD-WF-DEC-2026-11-29-06  
**Date:** 2026-11-29  
**Decision owner:** Product Owner  
**Status:** Active  
**Scope:** Reuse of the Software Rules model across future software products and projects

## Context

The Reference Software Rules (RSR) and ZeroDeck Product Software Rules (ZPSR) distinction is useful beyond the current ZeroDeck build. When a new software product is started, the same conceptual rule-family separation should be applied, but the product-specific rule family must belong to that new product.

The taxonomy is reusable; ZeroDeck's own product rules are not automatically transferable to another product.

## Decision

1. **Reuse the two-family model for each new software product.** Maintain a reference-software rule family for rules extracted from identified external/reference software, and a product-software rule family for rules that describe the product currently being specified and built.
2. **Scope the product family to the actual product.** For ZeroDeck, the product family is named **ZeroDeck Product Software Rules (ZPSR)**. For a future product, establish a correspondingly named product-specific family (for example, New Product Product Software Rules) rather than treating ZeroDeck's ZPSR as that new product's rules.
3. **Do not transfer product rules by implication.** A ZPSR record describes ZeroDeck only. It does not become a rule of a future product merely because the same workflow, architecture, feature, or implementation idea is relevant. If the new product adopts the idea, record a separate rule under that product's own product-software family, with its own rationale, authority, maturity/status and evidence.
4. **Keep reference rules target-scoped.** An RSR record continues to describe the named reference software. It may inform more than one product, but it remains evidence about that reference target. Each product's adoption of an idea from that reference must be recorded separately in that product's own product-software rule family.
5. **Keep evidence classification orthogonal.** Runtime, Source Code, official documentation, proposals and Owner decisions retain their existing evidence/origin meanings. They do not replace the rule-family distinction. Identify the exact target and product for every record.
6. **Apply this as a startup and handoff check for future projects.** When initializing a new software project, establish its product-specific rule family and ownership/provenance boundaries before importing or creating product rules. Review reusable workflow decisions and agent instructions, but preserve the new product's independent scope and authority.

## Consequences

- The RSR/ZPSR conceptual distinction becomes a reusable project method, not a claim that ZeroDeck's product rules govern all future software.
- Future projects create their own product-scoped rule family and separately record any adopted ideas.
- Existing ZeroDeck RSR and ZPSR records retain their current IDs, ownership, authority, targets and history.
- This decision does not itself create or approve requirements for any future product.

## Related decisions

- [ZD-WF-DEC-2026-11-29-05 — Software Rules classification names](2026-11-29-software-rules-classification-names.md)
- [Decision index](README.md)
