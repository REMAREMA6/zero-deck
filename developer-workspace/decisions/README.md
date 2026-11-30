# Product and Workflow Decision Records

This directory preserves explicit Product Owner decisions and workflow corrections that should inform later implementation reviews and future projects.

## Recording policy

- Record the decision, date, context, rationale, consequences, and affected project artifacts.
- Distinguish owner decisions from agent recommendations, inferred requirements, and implementation findings.
- Preserve the wording and authority of the decision; do not upgrade a proposal into an approval.
- Link affected plans, trackers, specifications, and evidence.
- Do not silently rewrite history. If a later decision supersedes an earlier one, retain both and link the superseding record.
- During the post-build review, extract these records into a workflow-improvement retrospective. Use them to improve future agent responsibilities, handoffs, evidence capture, and repository structure.
- A decision record is not itself a product requirement unless its authority explicitly says so.

## Decision index

| Date | Decision | Status | Record |
|---|---|---|---|
| 2026-11-29 | Separate software-rule provenance and agent ownership | Active | [Software Rules provenance and agent ownership](2026-11-29-software-rules-provenance-and-agent-ownership.md) |
| 2026-11-29 | Software release deliverable ownership and mandatory Developer consumption | Active | [Software Release deliverables and Developer consumption](2026-11-29-software-release-deliverables-and-developer-consumption.md) |
| 2026-11-29 | Upstream decision inheritance and mandatory agent handoffs | Active | [Upstream decision inheritance and agent handoffs](2026-11-29-upstream-decision-inheritance-and-agent-handoffs.md) |
| 2026-11-29 | Software Rules governance, classification and agent consideration | Active | [Software Rules governance, classification and agent consideration](2026-11-29-software-rules-governance-and-agent-consideration.md) |
| 2026-11-29 | Explicit names for Reference Software Rules and ZeroDeck Product Software Rules | Active | [Software Rules classification names](2026-11-29-software-rules-classification-names.md) |
| 2026-11-29 | Implementation completion requires verified working behaviour | Active — mandatory Developer rule | [Implementation completion requires verification](2026-11-29-implementation-completion-requires-verification.md) |
| 2026-11-29 | Product-scoped rule families for future software projects | Active | [Software rule families are product-scoped](2026-11-29-software-rule-families-are-product-scoped.md) |
| 2026-11-29 | Runtime-evidence-first testing and one-problem investigation rounds | Active — Product Owner decision | [Runtime-evidence-first testing and investigation rounds](2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md) |
| 2026-11-30 | Separate GitHub credentials; prepare Codespace, launch build asynchronously, and use independent CI probes to investigate Task 2.7 with terminal evidence | Active — Product Owner decision | [GitHub Actions credentials, Codespaces preparation, build initiation and Task 2.7 investigation](2026-11-30-github-actions-codespaces-and-build-initiation.md) |

## Existing project decisions and policies to preserve

These records predate the new decision archive. They remain in their original locations and retain their original authority; this index does not rewrite or elevate them.

| Date | Record | Authority / type | Why it matters for the post-build review |
|---|---|---|---|
| 2026-11-27 | [MVP scope decision — ZD-SCOPE-001](../../re/zerodek-product-re/2026-11-27/MVP-SCOPE-DECISION.md) | Product Owner-approved scope decision | Defines the bounded first MVP and explicitly preserves ZeroDeck as a broader product direction. |
| 2026-11-27 | [Pro-gated link-check decision — ZD-DEC-2026-11-27-02](../../re/zerodek-product-re/2026-11-27/PRO-GATED-LINK-CHECK-DECISION.md) | Product Owner-approved business/access decision | Separates Pro entitlement from owner activation and prevents premature paid provider calls. |
| 2026-11-28 | [Workspace and deliverable separation](../notes/workspace-and-deliverable-separation.md) | Product Owner correction / Developer working rule | Keeps agent evidence workspace, product implementation and deliverables distinct. |
| 2026-11-28 | [Development branch policy](../notes/development-branch-policy.md) | Product Owner instruction | Establishes direct work on `main` and preserves the Architect-owned plan boundary. |
| 2026-11-28 | [Account deletion and audit retention policy](../notes/account-deletion-retention-policy.md) | Product Owner-approved initial product policy | Records exact deletion and minimal audit-retention intervals and operational safeguards. |
| Existing | [Developer technical decisions](../notes/technical-decisions.md) | Developer implementation choices within approved architecture; not a substitute for owner approval | Captures current stack, boundaries and technical choices that should be reviewed against implementation evidence. |
| 2026-11-29 | [Software Rules provenance and agent ownership](2026-11-29-software-rules-provenance-and-agent-ownership.md) | Product Owner decision | Separates Reverse Engineering Agent capture, Product Manager Agent inference, Owner decisions and future ZeroDeck rules. |

## Post-build review requirement

At the post-build review, examine this index together with any new records added during implementation. Extract:
- decisions that changed agent responsibilities or handoffs;
- workflow failures and corrections that should become process rules;
- decisions that were later superseded or refined;
- assumptions that were prevented from becoming false requirements;
- evidence/provenance practices that improved or weakened reliability;
- changes that should be made to the next project's agent prompts, folder structure, trackers and approval gates.

Do not treat an agent's technical choice as an owner decision, and do not treat an inferred product requirement as an approved policy. Record the authority of each item in the retrospective.
