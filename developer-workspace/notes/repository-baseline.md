# Repository Baseline — Developer Inspection

**Inspection date:** 2026-11-28  
**Branch inspected:** automation/openspec-bootstrap  
**Implementation branch:** developer/core-product

## Observed state

- The repository is a project-record and agent-workspace repository, not an existing application repository.
- Root contains governance/project records, product-management/, software-rules/, re/, openspec/, scripts/ and GitHub Actions workflows.
- No existing application source tree, package manifest, workspace manifest, lockfile, backend, Web app, Android app or PostgreSQL migration set was present at the root or in the inspected project directories.
- Existing GitHub Actions workflows cover OpenSpec preparation/validation and prior reverse-engineering/Software Rules work; no first-party application CI existed.
- The product design reference and prior-art repositories are evidence sources, not first-party runtime code and not automatic permission to copy third-party implementation.

## Authoritative architecture constraints read

- openspec/changes/core-product-architecture/design.md
- openspec/changes/core-product-architecture/tasks.md
- openspec/changes/core-product-architecture/architecture/developer-handoff.md
- openspec/changes/core-product-architecture/architecture/requirement-traceability.md
- openspec/changes/core-product-architecture/architecture/decision-log.md
- openspec/changes/core-product-architecture/architecture/open-decision-register.md
- openspec/WORKING-AGREEMENT.md

## Product authority sources read

- product-management/2026-11-28/40-ARCHITECTURE-HANDOFF.md
- product-management/2026-11-28/17-AUTHENTICATION-OWNER-DECISIONS.md
- Five canonical contracts under product-management/product-rules/contracts/
- Phase 9 owner-decision and question-disposition registers
- RULES.md, README.md, PLAN.md and TRACKER.md

## Important authority distinction

The eight authentication decisions and explicit owner-approved MVP invariants are authoritative within their recorded scope. The five contracts contain mixed authority: many requirements are PM-proposed. Do not implement PM-proposed user-visible policy as if it were owner-approved. Use the architecture traceability and decision registers for authority. Deferred questions remain release gates.

## Implementation baseline

The Developer is starting from an empty first-party application surface. The first vertical slice must establish a reproducible monorepo, backend boundary, PostgreSQL migrations and CI before user-facing capabilities are built.


## Addendum — 2026-11-29 current implementation and owner-supplied interface source

The 2026-11-28 observations above remain a historical snapshot of the `REMAREMA6/zero-deck` repository at that inspection time. They did not include the Owner's separate original repository and must not be read as evidence that no interface had ever been built.

### Owner clarification and source provenance

- The Owner clarified that `lordwhitefire/Zerodek` is their original repository/account and contains the already-built mock screens and UI boilerplate.
- `REMAREMA6/zero-deck` is the repository used for AI-assisted construction of the current ZeroDeck project.
- Felix is the person requesting the software to be built.
- The original repository was inspected through GitHub file/tree APIs. It was not cloned or modified.
- The relevant screen source and Next.js preview bridge were copied into `developer-workspace/reference-interface/lordwhitefire-Zerodek/`, pinned to `86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`.
- The archive contains 51 text files, each verified to have the same Git blob SHA as its source file. The manifest records the complete source path and blob ID.

### Current application repository state

- The current `main` branch now contains the first-party monorepo: `apps/api`, `apps/web`, `apps/android`, `packages/contracts`, `packages/domain`, PostgreSQL migrations and GitHub Actions CI.
- The Developer implementation uses Next.js/React/TypeScript for Web, Expo/React Native/TypeScript for Android, Fastify/Node.js for the first-party backend, PostgreSQL 17, Zod, Argon2id and pnpm. The client stack and PostgreSQL/Neon sequence are inherited from the PM/Architect baseline; Fastify/Node and supporting packages are Developer implementation choices.
- The existing Web and Android shells do not yet integrate the preserved owner-supplied screen components. This is an explicit outstanding outcome (Architect task 2.7), not permission to replace the original interface.
- The preserved screens contain demo/sample data and placeholder actions. Their visuals and interaction patterns are the starting point; actual scanning, quarantine and provider behaviour must be connected to real state or shown as unavailable.
- The owner-approved account-deletion policy is 30 days to delete personal data after the confirmed request and 12 calendar months for the minimal post-deletion audit record, with the daily 02:00 UTC worker. This is distinct from unresolved quarantine retention.

### Upstream material and release-package status

The Architect/Developer reconciliation consulted the RE Software Rules and interface-source review; PM's five contracts, owner decision records, platform/integration assessment, product rules and architecture handoff; the updated OpenSpec architecture; and existing Developer plans, tracker, code and CI evidence.

No separately titled RE or PM software-release package was present in the repository tree at the time of this review. The existing RE/PM workspace artifacts remain the substantive inputs; the missing standalone release package is recorded as a gap rather than inferred to exist.

### Current handoff state

- Branch policy is direct work on `main`.
- The Architect updated the architecture with the inherited client stack, existing UI baseline, account-deletion schedule, upstream consultation rule and two additional outcomes (1.6 and 2.7).
- OpenSpec validation on `main` passed in GitHub Actions run [46235336581](https://github.com/REMAREMA6/zero-deck/actions/runs/46235336581).
- Developer must update its own execution plan and 53-outcome tracker and complete outcome 1.6 before continuing the implementation queue. Outcome 4.3 remains independent of UI integration; outcome 2.7 is required before further UI feature work.
