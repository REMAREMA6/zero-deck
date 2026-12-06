# Facts — Numbered, Sourced, Authority-Tagged

Each fact: **what** · **authority** · **when** · **where** (repo/path) · **status**.
Repo = `REMAREMA6/zero-deck` unless stated.

## A. Rule-capture system (software rules)

1. **Software rules replace the runtime-parity skill** as the way to capture rules. — OWNER — 2026-12-04 (owner statement) — this is the new direction; the runtime-parity skill is no longer used. — Active.
2. **`REMAREMA6/software-rules` is the spec for how to capture rules** (a technology-independent specification system for capturing/representing/comparing software rules at runtime and from source). — OWNER — repo description + owner statement — https://github.com/REMAREMA6/software-rules — Active.
3. **Each project has its own software rules**; the spec is reused but the project's rule family belongs to that project. — OWNER — ZD-WF-DEC-2026-11-29-06 (families product-scoped) — `developer-workspace/decisions/2026-11-29-software-rule-families-are-product-scoped.md` — Active.
4. **Records of different origin are not interchangeable** (RE-extracted vs PM-inferred vs owner decisions); do not present all as "the product's rules." — OWNER — ZD-WF-DEC-2026-11-29-01 — `developer-workspace/decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md` — Active.
5. **Two rule families named by which software the rule belongs to**: Reference Software Rules (RSR) and the project's Product Software Rules (ZPSR); Runtime/Source are evidence classes, not families. — OWNER — ZD-WF-DEC-2026-11-29-05 — `developer-workspace/decisions/2026-11-29-software-rules-classification-names.md` + `software-rules/ORIGIN-AND-OWNERSHIP.md` — Active.
6. **Software release deliverables are first-class implementation inputs**, built collaboratively with distinct ownership (RE initial from evidence; PM own material distinguishable). — OWNER — 2026-11-29 — `developer-workspace/decisions/2026-11-29-software-release-deliverables-and-developer-consumption.md` — Active.
7. **All agents need the rules knowledge, but a rule is not unquestionable law** — it can be challenged through discussion with the owner. — OWNER — ZD-WF-DEC-2026-11-29-04 — `developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md` — Active.
8. **A rule adopted from reference software stays RSR; the adopted product rule is recorded separately as ZPSR** with its own authority. — OWNER — 2026-11-29 — `software-rules/ORIGIN-AND-OWNERSHIP.md` — Active.

## B. Agent chain & ownership

9. **Reverse Engineering agent** extracts rules by running similar existing software; heavy → code space; if it can't reach the code space, use the **vault** token repo (token hidden), else **GitHub Action → code space** (slower, works). — OWNER — 2026-12-04 (owner statement) — vault repo: https://github.com/REMAREMA6/vault — Active.
10. **Product Management agent** plans from RE's work + rules, and **adds its own rules** where RE's are insufficient, marked as PM's. — OWNER — 2026-12-04 + ZD-WF-DEC-2026-11-29-01/06 — Active.
11. **PM-originated material must remain distinguishable** from facts extracted from reference software. — OWNER — 2026-11-29 — `developer-workspace/decisions/2026-11-29-software-release-deliverables-and-developer-consumption.md` — Active.
12. **OpenSpec Architect** works from rules + PM work; **may add rules later**. — OWNER — 2026-12-04 — Active.
13. **No agent may edit a rule it did not write**; if a rule must change, write a **handoff file** to the owner, who carries it to that rule's author. — OWNER — 2026-12-04 — Active.
14. **Each downstream agent must read the predecessor's workspace and complete deliverables before planning**; the Architect's "do not read the other planning agent's outputs" rule conflicts with this and must be corrected in the agent prompt/skill. — OWNER — ZD-WF-DEC-2026-11-29-03 — `developer-workspace/decisions/2026-11-29-upstream-decision-inheritance-and-agent-handoffs.md` — Active (correction pending).
15. **Developer agent** builds from the architect's work + the rules. — OWNER — 2026-12-04 + working agreement §10 — Active.
16. **Owner is the handover/authorization point** for decisions needing owner input. — OWNER — working agreement §10 — `openspec/WORKING-AGREEMENT.md` — Active.

## C. Build / test / verification

17. **Developer builds AND tests its own work**; the earlier "one agent builds, a different agent tests each task" idea is **superseded**. — OWNER — working agreement §6 — `openspec/WORKING-AGREEMENT.md` — Active (supersedes old idea).
18. **A separate Software Assurance Agent** will be introduced later for whole-platform assurance, in addition to (not replacing) the Developer's own testing. — OWNER — working agreement §7 — Active.
19. **Implementation is Done only with verified working behaviour** — not by code/typecheck/build/partial tests; behaviour must be exercised by tests appropriate to the real target environment. — OWNER — ZD-WF-DEC-2026-11-29-06 — `developer-workspace/decisions/2026-11-29-implementation-completion-requires-verification.md` — Active (mandatory Developer rule).
20. **Runtime-evidence-first testing + one-problem investigation rounds**: tests gather runtime evidence; PASS/FAIL alone is insufficient. — OWNER — ZD-WF-DEC-2026-11-29-06 — `developer-workspace/decisions/2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md` — Active.
21. **Work directly on `main`**; no isolated feature/development branches for routine work. — OWNER — 2026-11-28 — `developer-workspace/notes/development-branch-policy.md` — Active.
22. **Agent workspace = evidence area, not the product source home**; a deliverable is the tangible outcome (may live inside or outside the workspace). — OWNER — 2026-11-28 — `developer-workspace/notes/workspace-and-deliverable-separation.md` — Active.
23. **Account deletion/retention**: personal data deleted 30 days after confirmed request; minimal audit record kept 12 calendar months after deletion. — OWNER — 2026-11-28 — `developer-workspace/notes/account-deletion-retention-policy.md` — Active (production activation gated, see `account-deletion-policy-gate.md`).
24. **Developer technical choices are within inherited constraints, not owner decisions** (stack, boundaries). — AGENT — 2026-11-29 — `developer-workspace/notes/technical-decisions.md` — Active.

## D. Ways of working / environment

25. **GitHub Actions is the command-execution and CI environment**; the owner does not do local terminal setup; use least-privilege, secrets via GitHub Secrets. — OWNER — working agreement §8 — `openspec/WORKING-AGREEMENT.md` — Active.
26. **Testability is first-class**; use headless Playwright in Actions for UI; don't declare untestable just because the local sandbox can't. — OWNER — working agreement §9 — Active.
27. **Architect vs Developer roles are distinct but iterative**; Architect owns architecture/behaviour, Developer owns implementation methods within it. — OWNER — working agreement §10 — Active.
28. **Task plans describe what/why/acceptance, not rigid coding steps**; Developer keeps method choice. — OWNER — working agreement §11 — Active.
29. **Core product first, integrations later**; PostgreSQL for core/CI, Neon later; no live creds required for core. — OWNER — working agreement §3–5 — Active.
30. **Agent Repomix snapshots should contain only what an agent needs to work** (definition, skills, commands, CLI) — not the heavy knowledge base / mental models / PDFs. — OWNER — 2026-12-04 — `engineering-system/` (current snapshots are wrong) — Active (correction pending).

## E. Product / architecture decisions (context)

31. **MVP scope ZD-SCOPE-001**: exactly three capabilities — manual file analysis, quarantine/file disposition, website/link checking. — OWNER — 2026-11-27 — `re/zerodek-product-re/2026-11-27/MVP-SCOPE-DECISION.md` — Active.
32. **Pro-gated link check ZD-DEC-2026-11-27-02**: Pro entitlement and owner activation are independent gates. — OWNER — 2026-11-27 — `re/zerodek-product-re/2026-11-27/PRO-GATED-LINK-CHECK-DECISION.md` — Active.
33. **Architecture decisions ZD-ARCH-001..010** (shared identity, modular monolith, PostgreSQL/Neon, local file analysis, engine port, encrypted quarantine, URL provider port, fail-closed gates). — PROPOSED / OWNER-DIRECTED (mixed) — 2026-11-29 — `openspec/changes/core-product-architecture/architecture/decision-log.md` — Active; owner review pending.

## F. Repo / reference facts

34. **`REMAREMA6/vault`** exists — the token repo agents use without seeing the token. — OWNER — 2026-12-04 — https://github.com/REMAREMA6/vault — Active.
35. **`REMAREMA6/software-rules`** = the capture spec. — OWNER — repo — https://github.com/REMAREMA6/software-rules — Active.
36. **Current `engineering-system/` is incomplete**: `reference-snapshots/` has only its README; the three Repomix payloads are not committed, and per fact 30 they should be slim (definition/skills/commands/CLI only). — AGENT (observation) — 2026-12-04 — `engineering-system/` — Open.