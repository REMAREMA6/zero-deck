# Outcome 6.1 — Scope and Verification Record

**Date:** 2026-12-08  
**Repository:** `REMAREMA6/zero-deck`  
**Branch:** `task-6-1-website-consent-url-handling`  
**Pull request:** [#8 — Outcome 6.1: strengthen URL disclosure, consent and redaction evidence](https://github.com/REMAREMA6/zero-deck/pull/8)  
**Status:** Verified at the agreed Outcome 6.1 scope on the task branch. PR #8 remains open, draft, and unmerged.

## 1. Purpose

Outcome 6.1 establishes the consent, URL validation, request-handling, and privacy safeguards required before ZeroDeck submits a website URL for checking.

It does **not** deliver a production website-reputation service. No production reputation provider has been selected or activated.

## 2. What must be tested at this stage

These are part of Outcome 6.1 and must be verified now:

- Consent is unchecked by default.
- No URL-check request is submitted before the user explicitly consents.
- Consent is reset when the URL is edited or replaced through clipboard paste.
- Unsupported URL schemes are rejected.
- Credential-bearing URLs are rejected before provider work or database access.
- The disclosure explains that the submitted URL includes its path, query parameters, and fragment, identifies the purpose and recipient category, and warns users not to submit private links, passwords, access tokens, or personal information.
- Sensitive URL values, credentials, and session tokens are excluded from captured request logs.
- Submitted URL path/query values are not persisted in protected-work records.
- The browser does not independently fetch the submitted destination.
- Web and Android user flows handle the current checking and unavailable states correctly.

## 3. What is not required at this stage

| Item | Required now? | Explanation |
|---|---:|---|
| Consent, validation, request-boundary, and privacy tests | **Yes** | These safeguards are the purpose of Outcome 6.1. |
| Web and Android flow verification | **Yes** | Both application surfaces are in scope. |
| Production reputation-provider selection and integration | **No** | This is a later provider-dependent step. |
| A real live reputation lookup | **No** | There is no production provider selected or configured to perform it. |
| Final URL normalization/equivalence policy | **No** | Explicitly deferred until a provider is selected and its contract is reviewed. |

**Do not confuse a tested unavailable-provider response with a live reputation lookup.** The Android test verified that the app communicates the unavailable/no-provider state correctly. It did not check a real website against a production reputation service.

## 4. Verification performed

The Codespace runtime evidence is stored at:

`developer-workspace/evidence/2026-12-08-outcome-6-1-runtime/`

Recorded results:

| Check | Result |
|---|---:|
| Prettier | Passed |
| Workspace TypeScript checks | Passed |
| Unit, component, and API tests | 190 passed across 31 files |
| PostgreSQL-backed API integration tests | 44 passed across 10 files, using PostgreSQL 17 |
| Contracts, domain, API, Web, and Android-export builds | Passed |
| Web Playwright end-to-end tests | 14/14 passed |
| Android product smoke test | 1/1 passed |
| Android native security-workspace end-to-end flow | 1/1 passed |

The Android native flow exercised URL entry, explicit consent, submission, and the link-result screen. It asserted the unavailable-checking state and the test-build provider disclosure.

Web Playwright used route mocks for `/api/url-checks`; those browser tests verify the UI/request interaction, not a live reputation provider. The Fastify and PostgreSQL tests separately verify the backend request boundary, logging, and persistence behavior.

The evidence directory contains the run README, environment details, logs, JUnit XML, screenshots, and APK hashes.

## 5. Deferred work and explicit boundary

The following work is intentionally outside Outcome 6.1:

1. Select and approve a production reputation provider.
2. Integrate that provider with the URL-checking service.
3. Review the provider's contract and define URL normalization/equivalence behavior against it.
4. Test real provider requests, responses, errors, and unavailable conditions.

Owner question `ZD-Q-WEB-003` remains deferred until provider selection and contract review. Do not invent provider-independent equivalence rules for schemes, hostnames, IDNs, ports, paths, queries, or fragments.

The current UI/API whitespace behavior mismatch is documented and remains unchanged pending that provider-contract decision.

No destination fetching, crawling, or arbitrary network probing is introduced by this outcome.

## 6. Delivery status

- Outcome 6.1 implementation and its defined-scope runtime verification are complete on the task branch.
- PR #8 remains **open and draft**.
- The PR has **not** been merged.
- The main-branch implementation tracker remains **Partial** until the PR is merged.
- No production provider integration or live reputation lookup is claimed.
- GitHub Actions are not the verification basis for this record; the recorded Codespace runtime evidence is.

## 7. Completion statement

**Outcome 6.1 is verified at its agreed scope.** The consent, URL-handling, and privacy safeguards required now have been tested. Production reputation checking and provider-dependent URL normalization are future work, not missing tests for this outcome.

The branch still requires the normal review and merge decision before the work is delivered on `main`. PR #8 must remain unmerged unless the Owner explicitly authorizes merging.
