# Standing rules

## Rule 1 — Evidence lives in its owning agent's workspace (added 2026-11-24, per owner)

Every piece of evidence must be stored in the workspace of the agent that produced it. No cross-workspace mixing; reference other workspaces by path/link instead of copying.

| Agent | Workspace | What belongs there |
|---|---|---|
| RE (reverse-engineering) agent | `re/<engagement>/<date>/` — e.g. `re/scanner-prior-art/2026-11-24/` | scope, samples, raw evidence (`evidence/`), analysis, engagement report |
| Product management agent | `product-management/` — e.g. `plan-2026-11-24.md`, `circles-2026-11-24.md` | plans, CIRCLES working records, recommendations, reasoning, decision records |

Consequences:
- RE findings cited in a PM document stay in `re/...`; the PM document cites the path, it does not duplicate the evidence.
- PM reasoning/method records never go into `re/...`.
- Outputs the owner designates as deliverables leave the workspace only on the owner's word (Rule 2).
- Anything found outside its workspace must be moved or re-referenced before a task is considered done.

## Rule 2 — The owner determines deliverables (added 2026-11-24; corrected per owner after initial draft)

A **deliverable** is anything the owner designates as such. The owner — never the agent — decides when, what, and whether something leaves the workspace.

- Until the owner says so, everything stays in its workspace: nothing is moved to `download/` (or anywhere else) on the agent's own judgment — not even polished, "deliverable-looking" outputs.
- When the owner names something as a deliverable, that specific thing is handed over (in this sandbox: placed in `download/`, or pushed to a GitHub repo when the owner asks).
- Workspaces hold records of how and why (evidence, analysis, reasoning, plans); deliverable-worthy outputs stay put inside them until the owner points at them.
- Distinguish deliverable code from tooling: code the owner asked for is a deliverable candidate; scripts that only generate documents or artifacts are tooling and stay in `scripts/` for re-running and patching.
- Test applied to every output: "Has the owner designated this as a deliverable?" No → it stays in its workspace. Yes → hand over exactly what was named.

## Rule 3 — Software Rules are shared context for every agent (added 2026-11-29, per owner)

Every agent role must consult the **complete current `software-rules/` collection** before relevant work, regardless of who authored a record. This applies to Reverse Engineering, Product Management, OpenSpec Architecture and Development. No role may limit its review to records produced by itself or by the Reverse Engineering Agent.

Keep two purposes distinct:

- **Rules of the target software:** what a named reference product or ZeroDeck itself actually does, as established by source/runtime evidence. These are essential for replication, comparison and debugging.
- **Rules used to build the software:** Product Manager proposals/inferences, Product Owner decisions, architecture/engineering choices, platform constraints and workflow decisions that shaped or constrain construction. These explain the build context and guide future work/debugging; they are not proof of actual runtime behaviour.

Both purposes matter. Preserve target, provenance, evidence, authority, maturity and limitations. Do not conflate reference-software behaviour with ZeroDeck behaviour, or construction decisions with observed product behaviour.

Software Rules are mandatory context for consideration, **not immutable law**. An agent may identify an error, unsuitable rule, outdated constraint or conflict. It must explain the evidence, impact and alternatives and raise the proposed change for discussion with the Product Owner. No agent may silently ignore, bypass, rewrite or independently override a rule. An Owner-authorized change must be recorded as a new/superseding decision, preserve history and be propagated to affected plans, architecture and implementation.

The Architect must reconcile intended architecture with actual Developer implementation and verified evidence, update outcome-level tasks/statuses, and hand off. The Developer then decomposes the next eligible outcome, implements and verifies exactly one task per execution cycle, updates its own tracker and stops to report before starting another.

**Decision record:** [ZD-WF-DEC-2026-11-29-04](developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md).
