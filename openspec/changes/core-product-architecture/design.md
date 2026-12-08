# Design

## Context

See [proposal.md](proposal.md) for the motivation and scope. This architecture has been revised after inspecting the complete relevant Reverse Engineering, Product Management and Developer workspaces, including the five product contracts, owner decisions, platform/integration assessment, RE Software Rules, interface source review, preserved owner-supplied UI source and current Developer implementation evidence.

The repository now contains a first-party implementation under `apps/` and `packages/`, PostgreSQL migrations, GitHub Actions workflows and Developer verification evidence. Before the 2026-12-04 update, the Developer tracker recorded 16 Done, 13 Partial, 4 Blocked and 20 Not Started across 53 outcomes. The current tracker records 18 Done, 13 Partial, 4 Blocked and 18 Not Started after owner-accepted closure of outcome 2.7 and completion of outcome 4.6. These are Developer assessments, not independent Architect approval. Existing code and successful CI runs prove only the paths actually tested; they do not establish complete runtime, platform or product conformance. No production deployment/runtime evidence is claimed.

The Software Rules capture remains explicitly incomplete and not replication-sufficient. That maturity status must be preserved, but it does not prevent reuse of the already-built owner-supplied interface. Existing UI source rules are supplementary evidence; the screen source itself is the starting implementation/design asset. No new reverse engineering of unrelated software or additional UI rule extraction is required before reusing it.

Authority is not uniform across the product material:

- Explicit Product Owner decisions and the later owner decision records are normative within their stated scope.
- The five PM contracts are the canonical product-requirements inputs. Their per-requirement authority labels control: PM-proposed requirements are not automatically owner-approved.
- PM's platform/integration assessment is an existing upstream stack recommendation and must be consumed. The Owner has directed the Architect to carry its client-stack baseline forward rather than treat the stack as wholly undecided. The PM artifact's original "leading recommendation; not final" label is preserved; the Architect adopts it as the proposed architecture baseline and any material deviation requires an explicit architecture decision and owner review.
- RE Software Rules distinguish Owner-declared decisions, PM product material, reference-source rules, official platform/provider constraints and unknowns. They inform architecture but do not automatically become ZeroDeck runtime facts.
- Prior-art projects and platform/provider documentation are evidence for evaluating mechanisms, not automatic ZeroDeck requirements.
- The 49 Phase 9 deferred questions remain deferred except where a later explicit Owner decision has superseded a question. In particular, the account-deletion schedule is now owner-approved; quarantine retention remains open.
- The older 2026-11-24 scanner screen-design package is historical design context. The later owner-approved MVP boundary and 2026-11-27/28 PM contracts and decisions govern scope and product policy.
- The Owner clarified that `lordwhitefire/Zerodek` is their original repository containing existing mock screens and UI boilerplate. This clarification supersedes the older RE note describing it as Felix's fork. The preserved copy is under [developer-workspace/reference-interface](../../../developer-workspace/reference-interface/lordwhitefire-Zerodek/SOURCE-SNAPSHOT.md).

The Owner has explicitly selected PostgreSQL for the initial core build and real PostgreSQL-backed development/CI tests. Neon is the preferred managed PostgreSQL service for the later integration stage; Vercel and other hosted integrations remain deferred. The owner does not run local terminal commands; command execution, package installation and CI validation are performed through GitHub Actions.

The current upstream consultation record is [ZD-WF-DEC-2026-11-29-03](../../../developer-workspace/decisions/2026-11-29-upstream-decision-inheritance-and-agent-handoffs.md).

## Goals / Non-Goals

**Goals:**

- One coherent architecture for the same ZeroDeck account identity across Web and Android.
- Keep file bytes and quarantine contents on the user's device by default.
- Make identity, authorization, entitlement and owner-activation decisions server-authoritative.
- Keep the MVP-03 provider boundary enforceable and testable without a production provider.
- Make the core independently buildable and testable against PostgreSQL without Neon, Vercel or live external credentials.
- Isolate platform-specific file access and storage behind explicit capability boundaries.
- Make security, privacy, failure behaviour, and evidence requirements visible in implementation tasks.
- Preserve and integrate the existing owner-supplied screen implementation rather than creating a replacement UI from scratch.
- Preserve portability and an uncomplicated later path to Neon and the separately approved hosting/deployment target without coupling domain logic to a vendor.

**Non-Goals:**

- Adding or expanding product capabilities beyond the owner-approved MVP.
- Selecting a production malware engine, threat-intelligence feed, URL reputation provider, billing provider, or email delivery provider in this change.
- Introducing cloud file analysis, remote quarantine, arbitrary URL fetching, crawling, or unapproved redirect following.
- Building an admin portal, device privacy audit, scan-history feature, browser extension, automatic/background protection, or IP investigation.
- Defining legal conclusions, numeric abuse limits, unresolved quarantine-retention durations, SLOs, RTO/RPO, or provider spend ceilings without evidence and required owner/specialist approval.
- Deploying to Neon or Vercel during the core build.
- Rebuilding the existing interface from scratch or implementing all 17/18 reference screens as though they were all in the approved MVP.
- Selecting a production malware engine, threat-intelligence feed, URL provider, billing provider, production hosting target or cryptographic quarantine policy without the required evidence and approval.
- Treating the Developer's current backend framework/runtime choice as a Product Owner decision; those remain implementation choices within the first-party backend boundary.

## Architecture at a glance

The recommended shape is a **modular monolith backend with two platform clients and explicit local capability adapters**.

- **Web client:** a separate React/Next.js + TypeScript application for account and product UI, browser file-selection/access, local analysis where supported, and browser-local quarantine only where its guarantees are demonstrated. Reuse the existing Next.js preview bridge/screen components or an equivalent adaptation that preserves the supplied screens.
- **Android client:** Expo + React Native + TypeScript, reusing the existing screen components and adding native Android modules only where file access, streaming, encryption/key integration or quarantine semantics require them and are validated.
- **Shared TypeScript packages:** API contracts, domain types, validation and platform-independent business rules. Do not force platform-specific UI, file access or storage into a single abstraction.
- **Backend application:** one first-party trusted application organized into bounded modules for identity/session, authorization and entitlements, owner activation, usage controls, URL-check orchestration, and minimal audit/operations. The current Developer implementation uses Node.js 24 and Fastify; these are Developer implementation choices, not PM-selected frameworks, and may continue if the Developer's conformance review confirms they fit.
- **PostgreSQL:** authoritative persistence for account identity, credential/session state, entitlement and activation state, usage-control records, and justified minimal operational/audit records. Neon remains a later managed integration, not a core-build dependency.
- **Provider ports:** interfaces for email delivery, analysis-engine integration where applicable, and URL reputation lookup. During the core build, deterministic test adapters are used; no production provider is called.
- **CI:** GitHub Actions runs application checks, PostgreSQL-backed integration tests, and browser tests. Platform-specific Android tests run in a controlled CI environment.

The modular monolith is a starting topology, not a commitment to a microservice split. Modules must have clear ownership and interfaces so that later extraction is possible only if measured operational needs justify it.


## Decisions

### D1. One product identity, server-authoritative account state

Web and Android authenticate against the same account principal and backend identity boundary. The account principal is not the email address or password. Email/password is the launch sign-in method; phone and social sign-in are not required. Email changes use a verified process.

The backend owns account state, credential verification, recovery challenges, session issuance/revocation, entitlement state, owner activation state and protected-operation authorization. Clients may cache presentation state, but cached state never authorizes a protected operation.

**Rationale:** preserves the cross-platform identity invariant and prevents divergent authorization rules in the clients.

**Alternatives considered:** separate platform accounts (rejected: contradicts one product identity); client-authoritative entitlements (rejected: stale or tampered clients could bypass gates); third-party identity vendor (not selected: no owner/provider approval and it would introduce a deferred external dependency).

The eight approved authentication decisions remain exact: email/password; unverified account creation with restricted use of unverified email; optional MFA; verified-email single-use time-limited recovery; 7-day inactivity and 30-day absolute session limits; current-session logout and logout-all at launch; individual-session revocation supported by the service; fresh authentication before sensitive account changes/deletion. Exact challenge expiry, resend limits, rate thresholds and renewal cadence remain unresolved. The initial account-deletion schedule is owner-approved and recorded in D7; applicable-market legal review remains a production gate.

### D2. Modular monolith for the initial backend

Keep backend modules in one deployable application and one PostgreSQL database for the core build. Define module contracts and prohibit clients from reaching around the backend authorization boundary. Avoid distributed services, queues and event infrastructure unless an accepted requirement or measured test demonstrates a need.

**Rationale:** lowest operational complexity for the initial product while preserving testable domain boundaries and a later extraction path.

**Alternatives considered:** microservices (rejected for initial scale and operational overhead); serverless-per-feature functions (deferred because it complicates shared authorization, local testability and later Vercel integration); client-only product (rejected because account identity and protected URL checks require an authoritative backend).

### D3. PostgreSQL first; hosted database later

Use PostgreSQL as the only relational database for core development and CI. Tests that exercise persistence must run against a real PostgreSQL service, not only mocks or an in-memory substitute. Keep SQL/data-access boundaries portable and avoid Neon-specific APIs or connection assumptions in domain modules.

Neon is deferred until the integration stage. At that point, validate migrations, connection behaviour, pooling compatibility, transaction semantics, backup/recovery and operational controls against the selected Neon configuration.

**Rationale:** directly follows the owner's database and sequencing decisions.

**Alternatives considered:** SQLite-only core (rejected: does not prove PostgreSQL behaviour); Neon from day one (rejected: violates the agreed integration sequence); vendor-specific database APIs (rejected: unnecessary lock-in).

### D4. File analysis is local-first and platform-adapted

File content is acquired through user-initiated platform file access and processed on-device by default. No file bytes are uploaded to the backend or a remote analysis provider in MVP-01. The analysis engine is behind a narrow adapter so that its choice, version, update source and platform packaging can be evaluated independently.

The result model preserves distinct outcomes: confirmed threat, suspicious, no known threat found, and could not decide/inconclusive. A no-known-threat result is not a safety guarantee. Unsupported, unreadable, encrypted, malformed, interrupted or engine-unavailable inputs must not be represented as clean.

Do not choose file formats, limits, engine, threat-intelligence source, fingerprint algorithm, confidence threshold or numeric resource budget in this design. Build a platform/engine evaluation spike and retain a deterministic fake engine for automated tests. A fingerprint is an integrity/content identity aid, never a safety verdict.

**Rationale:** preserves the no-cloud default while allowing the product to prove orchestration and error handling before committing to an engine.

**Alternatives considered:** remote scanning as the default (rejected: contradicts MVP-01 policy); direct engine calls from UI components (rejected: prevents independent testing and platform substitution); treating unsupported input as clean (rejected: unsafe and contradicts result semantics).

### D5. Quarantine is device-local, explicit, encrypted, and capability-scoped

Quarantine contents and their encryption keys remain on the user's device and are excluded from backend backups by default. Quarantine requires explicit user confirmation; automatic quarantine is not enabled in MVP. A verified quarantine copy must exist before the UI offers the separate choice to remove the original. The original is never removed automatically. Restoration requires a fresh analysis and explicit confirmation; integrity binding must be checked. Quarantined content is never executed.

Use platform-specific storage adapters. Android uses app-private storage and an established platform key-protection mechanism, with actual hardware-backed protection capability detected rather than assumed. Web quarantine is enabled only for operations whose browser storage, file permission, persistence, encryption and recovery guarantees have been demonstrated. If a browser cannot provide a promised operation, the client must disclose the limitation and deny that operation rather than imply device-wide isolation.

Do not select a cipher, key lifecycle, retention period, hash algorithm, storage capacity, backup policy for metadata, or secure-erasure claim here. Use established cryptographic libraries/mechanisms; no custom cryptography. Do not promise forensic irrecoverability.

**Rationale:** protects the user's file content while respecting materially different browser and Android storage models.

**Alternatives considered:** backend/cloud quarantine (rejected: contradicts local-only boundary); automatic source deletion (rejected: owner-approved policy requires confirmation); identical Web and Android guarantees (rejected: platform capabilities differ and remain to be proven).

### D6. URL checking is a server-side, fail-closed provider boundary

The client accepts only HTTP/HTTPS URL input. It obtains the required disclosure and explicit consent before URL-related information is sent to a provider. The backend is the only component allowed to dispatch a reputation lookup. It does not fetch the destination, crawl a site, probe arbitrary hosts, or follow arbitrary destination redirects.

Immediately before dispatch, the backend must positively establish both independent gates:
1. The account has active Pro entitlement.
2. The owner-controlled feature activation switch is enabled.

False, missing, stale, unavailable or unknown gate state denies the operation. Pro does not mean unlimited use. Per-account and global usage controls, a hard spend ceiling, monitoring and an emergency stop are release requirements; numeric values require evidence and owner approval.

The core build uses a deterministic fake provider adapter. The production provider remains unselected. Caching is off by default and can be enabled only if provider terms allow it and a defined freshness/expiry policy is approved. The backend stores neither submitted URLs nor full provider responses/check results by default. Logs and audit records exclude full URLs, credentials and sensitive query components.

If protected work is queued, the worker must re-check the authoritative gates immediately before dispatch. After revocation, queued/not-yet-dispatched work is denied. Already-dispatched work is cancelled where supported and must not initiate follow-on provider calls.

**Rationale:** centralizes provider secrets, gates, quotas and disclosure, while ensuring the owner-approved no-call invariant is enforceable.

**Alternatives considered:** direct client-to-provider calls (rejected: exposes credentials and weakens enforcement); destination fetch/proxy (rejected: outside product scope and creates SSRF risk); fail-open on entitlement/activation uncertainty (rejected: directly contradicts owner policy).

### D7. Persist only backend-owned data that needs server authority

PostgreSQL holds the minimum state needed for shared identity, authentication/session revocation, entitlements, owner activation, usage controls and justified minimal audit/operational records. File bytes, quarantine content and keys, submitted URLs, full provider responses and scan/check results are not persisted by default.

Data categories, field-level retention, audit access, backup expiry, deletion propagation and legal exceptions must be documented before release. The Owner has approved the initial account-deletion policy: disable access and revoke sessions immediately; delete personal account data 30 days after the confirmed request; retain only the minimal deletion security/audit record for 12 calendar months after personal-data deletion; purge expired audit records through the approved daily 02:00 UTC worker. This schedule applies to account data only and does not resolve quarantine retention. Applicable-market legal review remains a production-readiness gate. Backup and audit retention must not silently defeat account deletion.

**Rationale:** aligns storage with server authority and data-minimization policy.

**Alternatives considered:** persist all scan/check history (rejected: no approved purpose or retention policy); back up quarantine content (rejected: owner-approved exclusion); unbounded audit logs (rejected: privacy and retention conflict).

### D8. Test ports, not live services, during the core stage

Every external dependency is represented by an interface with deterministic test implementations. Core feature tests must not require a real email provider, billing system, malware feed, scanning SaaS, URL reputation provider, Neon database, Vercel deployment or live API credentials.

Use real PostgreSQL for repository/integration tests. Test authorization and dispatch using controlled entitlement/activation fixtures and a fake provider that records whether it was called. Test local file operations using platform-specific test fixtures and controlled file adapters. Use Playwright for browser-visible flows and responsive behaviour where applicable.

The Developer Agent owns implementation and continuous testing. Each task group lands its own tests and documentation. A separate Software Assurance Agent is reserved for later independent whole-platform assurance.

### D9. Platform differences are explicit architecture contracts

Web and Android share product identity, server authorization rules, result vocabulary and product-level policy. File access, quarantine storage, encryption/key protection, persistence, cancellation and background execution are platform adapters with independently tested capability matrices.

No unsupported browser permission persistence or Android hardware-backed key support is assumed. The product must disclose material differences. A platform operation is unavailable where its required guarantees cannot be established.

### D10. GitHub Actions is the execution environment

All package installation, OpenSpec commands, database setup, builds, tests, Playwright runs and validation execute in GitHub Actions. Workflows use least privilege and pinned/reviewed actions where practical. PostgreSQL is provisioned as a CI service for integration suites. Test reports, screenshots, traces and other useful evidence are retained as artifacts.

No local terminal instructions are assigned to the owner. Live credentials are not needed for core work and must not be invented or committed. Later integration credentials are supplied through GitHub Secrets or an owner-approved secret store.

### D11. Adopt the inherited client-stack baseline

The client stack baseline is:
- Android: Expo + React Native + TypeScript.
- Web: separate React/Next.js + TypeScript.
- Shared: TypeScript contracts, domain types, validation and non-platform business rules where useful.

This carries forward the Product Management Agent's platform/integration assessment and the Owner's instruction that the upstream stack direction is a constraint, not a blank slate. The assessment itself labels the client stack a leading recommendation rather than a final approved implementation architecture; this architecture adopts it as the technical baseline. A material change requires an Architect decision and Product Owner review.

The first-party backend/authentication boundary and PostgreSQL core/Neon-later sequence are inherited owner directions. The Developer retains discretion over the backend runtime/framework and supporting packages where not selected upstream. The current Node.js 24/Fastify implementation may continue if its Developer conformance review confirms compatibility.

### D12. Reuse the existing owner-supplied interface

The pinned source at `lordwhitefire/Zerodek@86908bff1aa1bbf85a231ba0d47b8fe9fff148c6` is the starting interface implementation/design asset. It is preserved under `developer-workspace/reference-interface/lordwhitefire-Zerodek/`.

Reuse the existing screens for the approved MVP:
- SCR-02 Dashboard;
- SCR-03 File Selection;
- SCR-04 Scan Progress;
- SCR-05 File Result;
- SCR-06 Website/Link Input;
- SCR-07 Link Result;
- SCR-08 Quarantine List;
- SCR-09 Quarantine Details.

SCR-01 Welcome is an entry-screen reference; its exact inclusion in the MVP reproduction boundary is not established. Screens SCR-10 onward and admin/health/help/privacy-audit/real-time-protection surfaces are not promoted into the MVP merely because they exist in the source repository.

Preserve visual hierarchy, screen structure, styling, assets and responsive interaction patterns. Adapt routing, platform bridges and callbacks as required by the approved architecture. Do not redesign or recreate the screens from scratch. Replace demo/sample data, fake progress and placeholder actions with real application state or truthful unavailable/unsupported states. Existing source code is not proof that scanning, quarantine, restore, deletion or URL-provider operations work.

No additional reverse engineering of unrelated software or new UI software-rule extraction is required before reuse. The existing UI-SRC-001..011 rules remain supplementary source-derived evidence; actual ZeroDeck runtime verification is a Developer responsibility.

### D13. Upstream workspace consultation and decision inheritance

Each agent must inspect the relevant predecessor workspaces and deliverables before planning. The Architect consumes RE evidence and Software Rules, PM contracts and recommendations, owner decisions, screen/design material and the existing Developer implementation. The Developer must consult those same applicable inputs plus the updated architecture and release material before implementation.

Preserve authority labels. Owner decisions bind within scope; RE evidence describes its reference target; PM proposals remain proposals unless adopted; Architect decisions constrain Developer implementation; Developer discretion applies only where upstream material leaves a choice open. A missing release package or uninspected workspace is a visible gap, not permission to invent.

## System boundaries and data ownership

| Boundary | Owns | Must not own |
|---|---|---|
| Web client | UI state, user consent capture, browser file handles and browser capability reporting | Authoritative Pro/activation decisions, provider secrets, remote file storage |
| Android client | UI state, Android URI permissions, local analysis orchestration, app-private quarantine | Authoritative Pro/activation decisions, provider secrets, remote file storage |
| Identity/session module | Account principal, password credential verification, recovery challenges, sessions and revocation | Product-specific file bytes or URL payloads |
| Authorization/entitlement module | Server-authoritative permission, Pro status, owner activation, quota/dispatch decisions | Client-trusted authorization claims |
| Analysis module/adapter | Scan orchestration, result mapping, progress/cancellation semantics | Cloud upload of file content in MVP |
| Quarantine adapter | Local encrypted content, integrity metadata, lifecycle operations | Backend backup of file content or keys |
| URL-check module | URL validation, disclosure/consent state, gate evaluation, quota check, provider dispatch and result mapping | Destination fetching, crawling, arbitrary redirects, default result persistence |
| PostgreSQL | Minimal authoritative account and operational state | File bytes, quarantine content/keys, raw URLs and full provider payloads |
| External provider adapters | Translate approved internal requests/responses | Policy decisions or bypassing backend gates |

## Core request flows

### Account sign-in and protected action

1. Client submits credentials over a protected transport.
2. Backend verifies the credential and issues a session with server-enforced inactivity and absolute expiry.
3. Each protected backend operation validates the session and current authoritative account/permission state.
4. Client state is presentation only; an expired, revoked, missing or unverifiable session denies the operation.
5. Recovery, password change, verified recovery-email change and deletion require fresh authentication according to the approved policy.

### Manual file analysis

1. User explicitly selects a file through the platform's supported file-access mechanism.
2. Client checks that the file is accessible and supported by the current tested capability matrix.
3. The platform adapter streams/reads bytes locally into the analysis adapter; it does not upload them.
4. Engine outcome maps to one of the approved distinct result classes.
5. Cancellation, process interruption, permission loss, read failure or engine failure produces an honest incomplete/unavailable outcome, never a clean result by default.
6. Any later retention of result metadata requires a documented purpose and policy; file content is not retained after active analysis by default.

### Quarantine and disposition

1. User chooses quarantine for an eligible item and explicitly confirms.
2. Client checks storage capacity and permission; content is copied into protected app-controlled local storage.
3. Client verifies the stored artifact against its integrity metadata before declaring quarantine successful.
4. Only after verified copy completion does the client ask separately whether the original should be removed.
5. If the user declines, the original remains. If removal is attempted and fails, the record reports failure and the original is not represented as removed.
6. Restore requires fresh analysis, explicit confirmation and integrity verification. Ineligible or inconclusive results block restoration.
7. Purge reports only what the platform confirms; no secure-erasure guarantee is made.

### Website/link check

1. Client validates HTTP/HTTPS syntax and presents the approved disclosure of information, purpose and recipient.
2. User explicitly consents to provider disclosure.
3. Backend validates session and positively checks active Pro entitlement and owner activation independently.
4. Backend applies approved account/global usage controls and emergency stop.
5. Immediately before provider dispatch, backend revalidates gates and cancellation state.
6. Fake provider is used in the core stage. Production provider integration is a later owner-approved stage.
7. Result mapping preserves confirmed match, no-known-match, suspicious/ambiguous and unavailable/inconclusive outcomes. No-match is not described as safe.
8. Raw URL and full provider payload are not persisted by default; diagnostics are redacted.

## Failure and security posture

- **Unknown authorization state:** deny protected work.
- **Session revocation:** immediately deny newly evaluated operations; block queued work; cancel dispatched work where supported; do not start follow-on provider requests.
- **Database unavailable:** fail closed for operations requiring authoritative account, entitlement, activation or quota state. Do not trust cached client state as fallback.
- **Provider unavailable/quota exceeded:** return unavailable/inconclusive; never imply a clean result.
- **Analysis engine unavailable or input inaccessible:** return could-not-decide/inconclusive; do not classify as clean.
- **Quarantine storage full, permission lost or integrity check failed:** do not claim success; preserve the original; report exact outcome.
- **Sensitive diagnostics:** exclude passwords, secrets, file contents, full URLs, credentials and sensitive URL query components.
- **Dependency compromise/update:** release process must verify provenance, support rollback and emergency withdrawal before production.
- **No arbitrary network destinations:** URL-check code may call only the configured provider endpoint through its adapter; it must not fetch user-supplied URLs.

Threat modelling must cover account takeover, session replay, stale entitlement, activation bypass, client tampering, malicious/malformed files, archive bombs/resource exhaustion, parser/engine compromise, quarantine escape, key loss, local storage loss, URL parser confusion, SSRF, provider credential exposure, quota/spend abuse, logging leakage, dependency compromise and deletion/backup retention conflicts.

## Risks / Trade-offs

- **[Browser file/quarantine guarantees differ by browser]** → Gate each operation behind a tested capability matrix; disable unsupported operations and disclose differences.
- **[No production analysis engine is selected]** → Build stable engine contracts and deterministic fakes first; block claims of detection quality or release readiness until representative corpus validation.
- **[No URL provider is selected]** → Build the server-side port and fake adapter; keep production dispatch disabled until provider review, consent copy, cost controls and owner activation.
- **[Modular monolith may need scaling later]** → Keep module boundaries explicit and measure before considering service extraction.
- **[PostgreSQL outages block protected actions]** → Fail closed; define operational recovery targets and verify recovery before launch.
- **[Device loss/uninstall may destroy quarantine content and keys]** → Warn users clearly; do not back up content/keys by default; test and document actual platform behaviour.
- **[Deferred numeric limits could cause resource or cost exposure]** → Keep release gates closed until representative performance, abuse and cost tests establish values and the owner approves required ceilings.
- **[Incomplete Software Rules capture]** → Maintain requirement/evidence traceability and preserve unknowns; do not claim replication completeness.

## Migration Plan

There is no existing ZeroDeck application runtime to migrate. Implementation proceeds in gated increments:

1. Establish repository/application scaffolding and PostgreSQL-backed CI.
2. Implement shared identity and authoritative authorization.
3. Implement platform file access and local analysis behind testable adapters.
4. Implement local quarantine and disposition behind platform capability checks.
5. Implement the gated URL-check orchestration with a fake provider only.
6. Complete cross-platform, security, performance, privacy and failure validation; resolve all release-blocking deferred questions.
7. Only after the core product is working and tested, prepare a separate architecture change for approved hosted integrations, including Neon and Vercel. That change must document configuration, data flows, secrets, failure behaviour, security, acceptance criteria and rollback before implementation.
8. Developer implements and tests those approved integrations; deploy and verify only after the owner authorizes that stage.

Rollback during core development is a normal code/database migration concern. Each database migration must have a documented safe rollback or forward-repair strategy; destructive production migration policy is a later operations decision. No production deployment is authorized by this change.

## Open Questions

The following remain intentionally open because their exact values do not change the selected boundaries, but they must be resolved before the affected capability is released:

- Exact email verification/recovery challenge expiry, resend limits, rate thresholds and session renewal cadence.
- Supported browser/Android versions and device capability matrix.
- Supported file types, file size/count/archive limits, encrypted-file handling and resource budgets.
- Analysis engine, threat-intelligence source, verdict thresholds, update trust and representative validation corpus.
- Quarantine cipher/key lifecycle, integrity identifier algorithm, retention period/start event, capacity, metadata backup and platform recovery details.
- URL parser/canonicalization details, provider choice/terms, URL length, timeouts, concurrency, quota/reset values, hard spend ceiling and alert thresholds.
- Data classification, audit fields/access/retention, backup expiry, legal exceptions, RTO/RPO, availability targets, incident roles and support commitments. The account-deletion schedule is approved; quarantine retention remains open.
- Launch jurisdictions and qualified legal/privacy review.
- The client stack baseline is adopted from PM's upstream recommendation as described in D11. Backend runtime/framework and supporting packages remain Developer implementation choices where not selected upstream (the current implementation uses Node.js 24/Fastify). Hosting remains open and requires later review.

These questions are tracked in the architecture open-decision register and the relevant tasks. If investigation shows that an answer changes an owner-approved product policy or this architecture's boundaries, stop and return the issue to the Product Owner rather than silently changing the contract.

## Software Rules governance and change discussion

The architecture follows Product Owner decision [ZD-WF-DEC-2026-11-29-04](../../../developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md).

The full Software Rules collection is required context for Reverse Engineering, Product Management, Architecture and Development. Consultation is global: agents must consider applicable rules regardless of authorship and preserve each record's target, provenance, evidence, limitations, authority and maturity.

Two purposes must remain distinct:

- **Target-software rules** describe actual source/runtime behaviour of a named reference product or, after evidence exists, ZeroDeck itself. They support replication, implementation comparison and debugging.
- **Construction-context rules** describe the requirements, proposals, owner decisions, architecture choices, implementation decisions and engineering constraints used to build ZeroDeck. They explain the construction context and guide later work/debugging; they do not prove actual runtime behaviour.

These records are mandatory context for consideration, not immutable law. If an agent finds an applicable rule mistaken, unsuitable, outdated or conflicting, it must surface the evidence, impact and alternatives to the Product Owner. It must not silently ignore or independently override the rule. Owner-authorized changes are recorded as new/superseding decisions and propagated to affected architecture, requirements and tasks.

## Developer implementation reconciliation — updated 2026-12-04

The Architect reviewed the current Developer reconciliation report, implementation tracker, source-level implementation evidence and cited CI results. The current Developer assessment covers all 53 outcomes:

| Status | Count | Outcome IDs |
|---|---:|---|
| Done | 18 | 1.6, 2.2, 2.4, 2.7, 3.1–3.9, 4.1–4.4, 4.6 |
| Partial | 13 | 1.1, 1.2, 1.3, 2.1, 2.3, 2.5, 2.6, 6.1, 6.2, 6.3, 6.7, 6.8, 6.9 |
| Blocked | 4 | 4.5, 5.2, 6.5, 6.6 |
| Not started | 18 | 1.4, 1.5, 4.7, 5.1, 5.3–5.8, 6.4, 7.1–7.7 |

These are Developer-reported implementation statuses supported by the Developer's evidence register; they are not an independent assertion that all completed outcomes are production-ready. The Architect outcome plan now marks the 18 reported completed outcomes and retains partial, blocked and not-started outcomes as open. Detailed evidence, caveats and remaining acceptance gaps remain in the Developer tracker.

### Current architecture-to-implementation findings

- **Client baseline:** existing Next.js/TypeScript Web and Expo/React Native/TypeScript Android clients align with the inherited PM/Owner baseline.
- **Backend and persistence:** current Node.js 24/Fastify first-party API and PostgreSQL 17 implementation fit the approved first-party backend and PostgreSQL-core boundary; these concrete backend choices remain Developer implementation choices.
- **Identity and authorization:** implementation includes shared account identity, credential/session lifecycle, recovery, fresh-authentication guard, authoritative permission/entitlement/activation gates, protected-work revocation/cancellation and account deletion. The cited CI runs verify the implemented paths; production email delivery, unresolved abuse thresholds and applicable-market legal review remain separate.
- **MVP-01:** local file-selection adapters, canonical result mapping and local orchestration are implemented and tested. No production analysis engine is selected. Safe parsing/resource isolation (4.5) is blocked pending supported formats and resource budgets; support matrix and full data-minimization validation remain open.
- **MVP-02:** quarantine feasibility, key lifecycle, retention and platform storage operations remain unimplemented or blocked. Do not infer quarantine implementation from the existing screens or product rules.
- **MVP-03:** input, provider-port, gate, result and redaction work is partial. No production provider is selected or activated; production dispatch remains gated by provider, terms, consent, cost and owner decisions.
- **Interface:** SCR-02–SCR-09 are integrated into the Web and authenticated Android clients using the preserved owner-supplied screens. The Owner installed the E2E APK and manually verified the complete SCR-02–SCR-09 journey on 2026-12-04 (finding F1 in `engineering-system/facts/findings.md`); outcome 2.7 is Done on that basis. Automated Android Maestro/SAF-picker verification remains flaky and is not claimed as passed. The separate navigation back-stack/hardware-back issue is an open UX decision (finding F2), not a 2.7 acceptance failure.
- **Verification:** GitHub Actions is the execution environment. The Developer's tracker cites passing runs for completed work. This reconciliation does not claim deployed runtime, full supported-platform coverage or production readiness.

### Architect ownership and next handoff

The Architect owns this architecture and its outcome-level plans. The Developer owns detailed task decomposition and implementation. This update reconciles what is intended, what the Developer has already implemented and verified, and what remains.

Outcome 2.7 is closed. The Developer's next action must be selected from the remaining incomplete outcomes using the current dependency graph and task tracker; this reconciliation does not guess which remaining outcome is dependency-ready. The Developer should select one eligible task, implement and verify exactly one task, update its tracker/evidence, then stop and report before starting another. Any rule or architecture conflict must be raised for Product Owner discussion rather than silently overridden.
