# Developer Technical Decisions

**Status:** Reconciled on 2026-11-29 against the updated Architect baseline and upstream PM/RE workspaces. These are implementation choices within inherited constraints, not Product Owner decisions unless explicitly marked.

## Inherited constraints — not Developer-selectable

1. **Android client:** Expo + React Native + TypeScript, with native modules only where platform capabilities require them and are validated.
2. **Web client:** separate React/Next.js + TypeScript application.
3. **Shared contracts/domain:** TypeScript types, API contracts, validation and platform-independent business rules where useful; do not force platform-specific UI or file operations into shared abstractions.
4. **Backend/authentication:** first-party ZeroDeck backend and first-party authentication; no hosted identity provider by default.
5. **Database sequence:** PostgreSQL for the core build and CI integration tests; Neon is the preferred managed PostgreSQL target for the later integration stage, not a core-build dependency.
6. **MVP storage/privacy:** no cloud file/quarantine storage by default; file bytes, quarantine content/keys, raw URLs and full provider payloads stay outside backend persistence unless a separate approved capability says otherwise.
7. **Existing interface:** reuse the owner-supplied screens from `lordwhitefire/Zerodek@86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`, preserved under `developer-workspace/reference-interface/lordwhitefire-Zerodek/`. Do not redesign from scratch. Preserve screen structure/styles/assets and replace demo behaviour with real state or truthful unavailable states.

The PM platform/integration assessment is the upstream source for the client stack direction. Its original status is "leading recommendation; not final". The Product Owner instructed the Architect to carry that baseline forward, and the Architect adopted it in D11. Any material deviation requires an Architect decision and Product Owner review.

## Developer implementation choices

1. **Workspace/toolchain:** pnpm workspaces, one lockfile and strict TypeScript configuration.
2. **Backend:** Fastify on Node.js 24 as a first-party modular monolith. Module folders own routes/services/repositories; no microservices.
3. **Web:** Next.js App Router; server-only functionality stays on the server. Hosting is not tied to Vercel.
4. **Android:** Expo SDK 58 / React Native; use native capability modules only when required.
5. **Database access:** PostgreSQL 17 with SQL migrations and the `pg` driver. Avoid an ORM until a real use case justifies it; keep repositories explicit and testable.
6. **Shared validation:** Zod schemas at network/config/provider boundaries. Contracts and domain packages build to `dist` before consuming apps typecheck or bundle.
7. **Password protection:** maintained `@node-rs/argon2` library with Argon2id; no custom password-hashing primitive or plaintext password persistence. Server-side only.
8. **Email canonicalization:** trim surrounding whitespace, lowercase only the domain, preserve local-part semantics and do not strip plus-tags or apply provider-specific aliases.
9. **Session approach:** random opaque session credentials; persist only token hashes in PostgreSQL; Web uses HttpOnly/Secure/SameSite cookies and Android uses platform secure storage. Session expiry follows owner-approved 7-day inactivity and 30-day absolute limits.
10. **Tests:** Vitest, Fastify inject, real PostgreSQL service, Playwright for browser-visible journeys, Expo export and Android instrumentation when available.
11. **Core-stage external boundaries:** fake email delivery, fake analysis engine and fake URL provider in core CI. No Neon, Vercel, billing, production scanner or production URL provider is activated in the core stage.

## Owner-approved account-deletion policy

The previous statement that the deletion schedule was unresolved is superseded by `developer-workspace/notes/account-deletion-retention-policy.md`:
- Disable access and revoke sessions immediately after a confirmed deletion request.
- Delete personal account data 30 days after the confirmed request.
- Retain only the minimal deletion security/audit record for 12 calendar months after personal-data deletion, with purpose, reason and retention-until timestamp.
- Purge expired records through the daily 02:00 UTC worker.
- Applicable-market legal review remains a production-readiness gate.
- This policy applies to account data only; it does not set quarantine retention.

## Current implementation reconciliation

- The current stack (Next.js, Expo/React Native, TypeScript, Fastify/Node.js, PostgreSQL, Zod and Argon2id) is compatible with the inherited baseline. Fastify/Node and supporting packages remain Developer implementation choices.
- The existing Web and Android app shells do not yet integrate the preserved owner-supplied screens. Outcome 2.7 is added for that work; do not treat the current custom shells as a replacement design.
- The preserved screen source contains sample/demo data, placeholder progress and demo actions. Reuse its visual structure, but do not claim those demo behaviours are real security capabilities.
- No production malware engine, threat-intelligence source, URL provider, billing provider, production hosting target, quarantine cryptographic/key policy, quarantine retention duration or numeric operating limit is selected by this note.

Password acceptance rules, abuse-control thresholds and recovery challenge expiry/resend limits remain owner/security-policy gates. Public registration remains disabled until a configured owner-approved password acceptance and abuse-control policy is supplied. CI uses a test-only policy fixture and does not set production defaults.

These choices do not resolve any owner-gated product/security decisions. Keep affected capabilities disabled where required policies, release gates or platform guarantees have not been approved or evidenced.
