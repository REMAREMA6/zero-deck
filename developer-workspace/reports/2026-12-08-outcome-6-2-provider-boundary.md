# Outcome 6.2 — Provider boundary implementation note

**Date:** 2026-12-08  
**Repository:** `REMAREMA6/zero-deck`  
**Base revision:** `c6c4805956c9d593f391608aea634ada6e4da874`  
**Outcome status:** Partial — implementation added; verification pending

## Scope

This change advances Architect outcome 6.2 only. It does not select, configure, or activate a production reputation provider. It does not change the production URL-check service, URL normalization, redirect policy, provider limits, persistence policy, or authorization policy.

## Changes

- Added `apps/api/test/fakes/url-check-provider.ts`, a deterministic injected fake that records each URL and AbortSignal and can return a controlled response or throw a controlled error.
- Extended `apps/api/test/url-checking.integration.test.ts` with cases for:
  - zero fake-provider calls when consent or authorization denies the operation;
  - dispatch only through the injected provider port;
  - no global `fetch` call to the submitted destination;
  - no submitted URL or provider response marker in the protected-work record;
  - provider failure mapped to the generic inconclusive result;
  - invalid provider response mapped to inconclusive.
- Updated the Developer task breakdown and implementation tracker.

## Evidence classification

This is test infrastructure and additional source-level verification coverage. No production behaviour was changed. No ZeroDeck runtime observation is claimed, and no new runtime rule is created. The production provider remains unset.

The existing service source shows that `createUrlCheckService` receives a provider dependency, invokes its `lookup` method through protected work, validates the returned value against the shared contract, and maps provider failure or invalid response to inconclusive. The API composition root passes the injected dependency or `null`; it does not construct a live provider.

## Verification not performed

The integration tests require PostgreSQL. This environment has no connected repository terminal/Codespace, and GitHub Actions were not triggered. Therefore:
- the new tests have **not** been executed;
- formatting, typecheck, API build and PostgreSQL integration results are **not claimed**;
- the outcome remains **Partial** until the owner runs the checks in Codespaces and reviews their output.

## Boundaries preserved

- PR #8 was not modified or merged.
- No Actions workflow was started.
- No production provider, credentials, redirect behaviour, URL limits, quotas, or spend values were selected.
