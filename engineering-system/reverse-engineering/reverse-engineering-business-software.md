# Reverse Engineering Open-Source Business Software: Notes and Plan

Written 2026-11-08. A summary of the full discussion: the goal, the problems, the methods, the tools, and what to do next.

---

## 1. The Goal

Build business software (hotel management, inventory, CRM, invoicing, and similar) **without starting from a blank page**.

Starting from scratch means planning the data layer, the business rules, the system design, and the UI all at once. That is slow. The idea is to study existing open-source business software, pull out *how it works*, and rebuild it in your own code, in your own structure.

Key points about the goal:

- **You do not want to copy or adapt their code.** You like *reading* other people's code, not *writing* it. You can write code in any language. What you need is a **translator** that turns their system into a clean description you can build from.
- **The UI is not the focus.** The UI is its own separate job. What matters is what sits behind it.
- **The output is a spec, not code.** An AI agent should be able to take that spec and build the same behavior in your own language and style.
- **Keep only what you need.** Large systems (like ERPNext) carry years of edge cases. Your version should contain only the parts your target business needs.
- **Stay updatable.** If the original project ships good improvements, you can study them and bring the *ideas* into your version instead of rewriting it.

## 2. Why This Matters (the Business Side)

- Clients and employers will ask: **"Which software do you have?"** Right now you have custom builds (like the car inventory system for TrueSpec), but no portfolio of finished business products.
- Business software is mostly **internal tooling**. Online you only see marketing pages, a signup, or a "book a demo" button. You cannot see how it works, and often cannot see the design either.
- Because that software is hidden, **open-source business software on GitHub is the main place you can actually study how real systems are built.**

## 3. The Principle: Learn the Pattern, Not the Code

This is the same idea as a clean-room rebuild.

**What is generally fine:**
- Studying how a project models its data (tables, relationships).
- Reading its business logic to understand the rules.
- Describing the behavior in your own words (a spec).
- Writing your own code from that spec.

**Where the license matters (if you ever use their actual code):**

| License | What it means |
|---|---|
| MIT, Apache 2.0, BSD | Permissive. Commercial use is fine, keep the copyright notice. |
| GPL | If you use the code, your product usually must also be open source. |
| AGPL | Strictest; even running it as a hosted service can require you to release your source. Many business tools use this. |

Because you are writing your own code from a spec, the license risk is low, but you should still check each project's license and note what you studied.

## 4. The Real Constraint: Credits

- Having an AI model read an entire repository uses too many credits.
- Cheaper models may skim and guess. The direction is to let scripts do deep digging, then give AI small, structured evidence summaries rather than entire repositories.

## 5. Runtime Parity Applied to Backend Systems

The front-end runtime parity approach maps a page as resolved rules: structural nodes, computed CSS, and JavaScript behavior. It rebuilds the behavior independently and compares at runtime.

The backend equivalent is to inspect **resolved behavior**, not every historical source layer:

| Browser concept | Backend equivalent |
|---|---|
| Computed CSS | Live, migrated database schema |
| Hover/click observation | Running scenarios and recording outcomes |
| Winning CSS rule | Code coverage and tracing of executed paths |
| Runtime comparison | Golden-master / characterization tests |

The source may contain overrides, old paths, feature flags, and configuration that never execute in the target scenario. The aim is to identify the behavior that actually runs.

## 6. Request/Response Is Not Enough

Request and response capture plus database changes show the functionality layer, but not why something happens or how the system achieves scale, security, and reliability.

The required layers are:

1. Business logic: rules and decisions.
2. Data layer: models and relationships.
3. System layer:
   - Infrastructure
   - Scalability
   - Reliability
   - Security

The UI is deliberately separate.

## 7. Where Evidence Lives

| Layer | Evidence source | Extraction cost |
|---|---|---|
| Business logic | Source code paths actually executed for a scenario | Medium: coverage/tracing, then inspect the trace |
| Data layer | Live migrated database; migrations and ORM/schema definitions | Low: scripts |
| Infrastructure | Docker/compose, environment and deployment configuration | Low |
| Scalability | Caching, queues, workers, indexes; load tests for proof | Low to test |
| Reliability | Retries, transactions, queues, backups | Low |
| Security | Auth middleware, roles, permissions, rate limits; unauthorized-request tests | Low to inspect and verify |

### Business logic: differential coverage

1. Run the application with coverage enabled.
2. Perform one scenario (for example, cancel a booking before payment).
3. Save the executed lines.
4. Change one condition (cancel after payment) and repeat.
5. Compare the traces to identify the logic that explains the difference.
6. Give only the relevant evidence to the model to express the rule.

### Data layer: resolved schema

Dump the schema after all migrations have run (for example, with `pg_dump --schema-only`). Treat this as the database's resolved state.

### System layer: evidence checklist

Use a fixed checklist. Every finding must cite a file or explicitly say it is not present.

### Security: inspect and test

Read authentication and role definitions, then verify behavior by making requests without permission and checking that they are rejected.

### Scalability: load testing

Only load testing (for example, k6) demonstrates behavior under pressure.

**Limit:** infrastructure, reliability, and scalability extraction show what the project does, not necessarily why its authors made those design decisions.

## 8. Established Related Practices

### Code-to-spec tools

The source notes identify Reversa, Thoughtworks CodeConcise, and Swimm as examples of tools or approaches that extract structured knowledge from software. Reversa is described as a newer, unproven option and should be tested on a small module before adoption.

### Characterization / golden-master tests

The principle is to test what the existing software actually does, not what it ought to do. Run realistic scenarios, record outputs and state changes, then compare the independent rebuild against those records.

Normalize unstable values such as timestamps and IDs. Coverage is limited to scenarios actually run, and golden masters can preserve existing bugs, so intentional deviations must be documented.

## 9. Target Projects to Study

The source notes list:

- Hotels: QloApps
- Inventory/assets: InvenTree, Snipe-IT
- ERP/accounting: ERPNext, Odoo Community, Dolibarr, Akaunting, Invoice Ninja
- CRM/support: Twenty, Chatwoot
- Booking: Cal.com, Easy!Appointments
- E-commerce: Medusa
- Project management: Plane

Check each project's license and begin with a small module. The notes identify Twenty and Medusa as good TypeScript candidates.

## 10. Recommended Pipeline

1. Pick one project and one small module.
2. Extract the data layer from the migrated schema.
3. Map the code structure using scripts (for example, Repomix compress mode or Aider's repo map).
4. Read the tests and use them as scenario candidates.
5. Run the application and record golden-master scenarios.
6. Trace business logic with differential coverage.
7. Fill the system-layer checklist from configuration and evidence.
8. Write behavior-focused specifications, for example in OpenSpec.
9. Build independently from the specification.
10. Measure parity against the recorded scenarios.
11. Review manually; the design decisions remain human decisions.

## 11. OpenSpec

OpenSpec organizes behavior-focused specifications as requirements and scenarios. It does not perform reverse engineering itself; schema extraction, code maps, tests, and traces must be gathered first.

## 12. Open Questions and Caveats

- Reversa is new and should be evaluated on one small module and a low-cost model.
- Its coverage of scalability and security needs verification.
- Coverage-based tracing only reveals scenarios that are run.
- Golden masters can encode bugs; decide and document which deviations are intentional.
- Closed products generally do not expose backend logic; check terms of service.
- The first business domain and target repository have not yet been selected.

## 13. Next Steps

1. Choose the first target business type.
2. Select a matching open-source project and a small module.
3. Test Reversa or run the manual extraction pipeline.
4. Write specifications, build independently, and measure parity.
5. Turn the working process into a reusable agent skill with checks at each layer.
