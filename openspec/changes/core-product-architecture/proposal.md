# Proposal

## Why

ZeroDeck's product-design work is closed and first-party implementation is already in progress. The existing architecture did not adequately carry forward the Product Management stack direction, the owner's existing screen implementation, later owner decisions or the actual Developer implementation state. The project needs a coherent, traceable architecture that incorporates these upstream inputs without silently converting provisional product material or deferred questions into decisions.

## What Changes

- Establish a cross-platform architecture for the shared ZeroDeck identity, using the inherited Expo/React Native Android and separate React/Next.js Web baseline.
- Define the initial local-first core build around PostgreSQL and real PostgreSQL-backed CI tests, with Neon and other hosted integrations deferred to a later approved stage.
- Define boundaries for identity and authorization, on-device file analysis, local quarantine, and gated URL reputation lookup.
- Record security, privacy, data ownership, failure, revocation, testing, and operational constraints.
- Map approved product requirements, RE evidence, PM stack recommendations, owner decisions and the existing interface source to architecture responsibilities and implementation work.
- Require all agent roles to consult the complete Software Rules collection regardless of authorship; distinguish target-software rules from construction-context rules; preserve authority/status; and raise proposed rule changes for Product Owner discussion rather than silently overriding them.
- Reconcile intended architecture with actual Developer implementation and verification evidence, then update outcome-level task status and remaining work before the next Developer handoff.
- Require the Developer to implement and verify one decomposed task per execution cycle, then stop and report.
- Make reuse and integration of the existing owner-supplied UI an explicit implementation outcome.
- Create an ordered Developer implementation plan with acceptance evidence and explicit decision gates.
- Keep unresolved product, platform, provider, security, legal, and operational questions visible; do not silently choose values or vendors.

## Capabilities

### New Capabilities

None. This change establishes the technical architecture and implementation plan for already-defined product behaviour. It does not introduce a new user-visible capability.

### Modified Capabilities

None. The five product contracts and owner decision records remain the authoritative behaviour baseline. Any proposed change to product behaviour must return to the Product Owner.

This change explicitly opts out of OpenSpec delta specs because it does not change product-level behaviour: `skip_specs: true` is set in this change's `.openspec.yaml`.

## Impact

- Planning records under `openspec/changes/core-product-architecture/` and `openspec/tasks-registry.md`.
- Existing application modules, PostgreSQL schema/migrations, platform adapters, API boundaries, automated tests and CI workflows must be reconciled against the updated architecture.
- The architecture update itself changes planning records only; it does not edit application code, select a production provider, activate a hosted database or authorize deployment/live integration.
