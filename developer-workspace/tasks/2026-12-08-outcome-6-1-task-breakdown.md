# Outcome 6.1 — Developer task breakdown

**Outcome:** Architect outcome 6.1 in `openspec/changes/core-product-architecture/tasks.md`  
**Branch:** `task-6-1-website-consent-url-handling`  
**Base:** `31b0acad7215c073dd30e0af6af5f9cc8a524973`  
**Status:** Partially verified; owner decision required for normalization and native Android runtime evidence.

This is a Developer-owned execution breakdown. It does not rewrite the Architect's outcome or expand MVP-03 scope.

## Tasks

| ID | Task | Status | Verification / notes |
|---|---|---|---|
| 6.1-A | Characterize current parser, consent state, Web/Android shared UI wiring, API dispatch boundary and logging/persistence paths | [x] Complete | Source inspection recorded in `reports/2026-12-08-outcome-6-1-start.md`; existing Playwright and API integration coverage inspected. |
| 6.1-B | Add consent UI regression tests for default-denied state, no request before consent, invalid URL rejection, and consent reset after URL changes/paste | [x] Implemented — Core CI passed | Extended the existing Playwright flow; no new screen or design. |
| 6.1-C | Update disclosure copy to state which URL components are submitted, why, and the provider recipient category | [x] Implemented — CI pending | SCR-06 now names the submitted path/query, purpose, ZeroDeck service and selected-provider recipient category. Provider identity remains unresolved. |
| 6.1-D | Add a Fastify log-capture regression proving URL path/query/credential sentinels are not emitted; verify URL-check work records do not persist submitted URL data | [x] Implemented — CI pending | Added Fastify request-log sentinel test and PostgreSQL assertion that work records omit URL path/query values. |
| 6.1-E | Record WHATWG parser/serializer observations as source-derived evidence and request Owner resolution of ZD-Q-WEB-003 | [!] Blocked on Owner | Current browser/API whitespace handling differs. Do not freeze ZeroDeck normalization policy until the Owner resolves `ZD-Q-WEB-003`. |
| 6.1-F | Update applicable ZeroDeck Software Rules evidence and implementation tracker; run Core CI and inspect results | [~] In progress | Added `ZD-SRC-LINK-001` and `ZD-SRC-LINK-002` as unverified source-derived rules with source/test evidence refs. Core CI run [47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312) passed formatting, typecheck, unit tests, PostgreSQL integration tests, all builds and Web Playwright E2E. Latest run after the capture update is pending/in progress; Android emulator run is not yet complete. |

## Dependencies and constraints

- **Owner input:** `ZD-Q-WEB-003` exact URL normalization policy (scheme, host, IDN, port, path, query and fragment).
- **Provider gate:** provider identity and provider-specific disclosure/contract remain unavailable because no production provider is selected. No live provider call is in scope.
- **Existing decisions:** HTTP/HTTPS only; provider lookup only; no arbitrary destination redirects; no default persistence of submitted URLs/results; disclosure and explicit consent before provider disclosure.
- **Architecture:** preserve the existing shared SCR-06 component and server-side URL-check boundary. Do not alter other MVP-03 outcomes.

## Completion criteria

- [x] Unsupported schemes and malformed/credential-bearing URLs are rejected before provider dispatch (API validation tests; Web Playwright unsupported-scheme test).
- [x] Consent is explicit, unchecked by default, invalidated when the submitted URL changes or is pasted, and required before the request boundary (Web Playwright).
- [x] Disclosure explains the submitted URL data, purpose and provider recipient category; it does not imply a production provider is configured.
- [x] Tests prove sensitive URL components do not appear in the tested Fastify request logs and submitted URL path/query values are not persisted in the protected-work record.
- [x] URL parsing/normalization behaviour and the unresolved `ZD-Q-WEB-003` policy are documented without promoting unresolved semantics to an Owner-approved policy.
- [x] Software Rules capture and Developer implementation tracker updated with source-derived rules and CI evidence.
- [x] Formatting, typecheck, unit/integration tests, builds and Web Playwright E2E passed in Core CI run [47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312); rerun after Software Rules capture update pending.

## Not included

- Selecting/configuring/activating a production provider.
- Resolving provider-specific URL equivalence, request-size, timeout, quota, caching or spend values without the required evidence/Owner decisions.
- Destination fetching, crawling, arbitrary redirects, SSRF probing or other reconnaissance.
- Implementing Outcomes 6.2–6.9 beyond tests strictly needed to verify 6.1's consent/redaction boundary.
