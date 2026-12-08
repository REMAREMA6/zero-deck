# Outcome 6.1 — Developer task breakdown

**Outcome:** Architect outcome 6.1 in `openspec/changes/core-product-architecture/tasks.md`  
**Branch:** `task-6-1-website-consent-url-handling`  
**Base:** `31b0acad7215c073dd30e0af6af5f9cc8a524973`  
**Status:** Core CI and Web Playwright E2E passed on commit `d52d44cba1a2dc9f902ba806a985946654de67e2`; Software Rules validation passed. Android APK builds passed, but native emulator/app exercise failed. Diagnostics were bounded in commit `da0ea359d567d5410d776cb69b76ff9f0736e1d0`; fresh Android run is queued. Owner direction is recorded: normalization stays deferred until provider selection.

This is a Developer-owned execution breakdown. It does not rewrite the Architect's outcome or expand MVP-03 scope.

## Tasks

| ID | Task | Status | Verification / notes |
|---|---|---|---|
| 6.1-A | Characterize current parser, consent state, Web/Android shared UI wiring, API dispatch boundary and logging/persistence paths | [x] Complete | Source inspection recorded in `reports/2026-12-08-outcome-6-1-start.md`; existing Playwright and API integration coverage inspected. |
| 6.1-B | Add consent UI regression tests for default-denied state, no request before consent, invalid URL rejection, and consent reset after URL changes/paste | [x] Implemented — Core CI passed | Extended the existing Playwright flow; no new screen or design. |
| 6.1-C | Update disclosure copy to state which URL components are submitted, why, and the provider recipient category | [x] Implemented — CI pending | SCR-06 now names the submitted path/query, purpose, ZeroDeck service and selected-provider recipient category. Provider identity remains unresolved. |
| 6.1-D | Add a Fastify log-capture regression proving URL path/query/credential sentinels are not emitted; verify URL-check work records do not persist submitted URL data | [x] Implemented — CI pending | Added Fastify request-log sentinel test and PostgreSQL assertion that work records omit URL path/query values. |
| 6.1-E | Record WHATWG parser/serializer observations as source-derived evidence; keep ZD-Q-WEB-003 deferred until provider selection | [x] Owner direction recorded; technical policy deferred | Owner explicitly directed on 2026-12-08 that provider-independent normalization must not be invented. Review the selected provider contract first. Decision: `../notes/2026-12-08-url-normalization-owner-direction.md`. Existing browser/API whitespace difference remains unchanged and documented. |
| 6.1-F | Update applicable ZeroDeck Software Rules evidence and implementation tracker; run Core CI and inspect results | [~] Web/Core and Software Rules verified; Android native rerun pending | Added `ZD-SRC-LINK-001` and `ZD-SRC-LINK-002` as unverified source-derived rules with source/test evidence refs. Core CI runs [47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312) and [47984314408](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314408) passed, including Web Playwright E2E. Latest run [47985402512](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402512) passed formatting, typecheck, unit/integration tests and builds, but Playwright stopped at configuration because `test.use()` was nested inside `test.describe`; no browser test executed in that run. The invalid nested call was removed in commit `81b3e79c9bc824cc93e2dd4418e0e2a642638cbd`; a rerun is required. Software Rules validation [47985402436](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402436) passed. Android run [47985402517](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402517) was superseded/cancelled during branch update; a fresh run for the corrected revision is required. |

## Dependencies and constraints

- **Provider gate:** `ZD-Q-WEB-003` exact URL normalization policy remains intentionally deferred until a production provider is selected and its contract reviewed. No provider-independent policy is to be invented.
- **Provider gate:** provider identity and provider-specific disclosure/contract remain unavailable because no production provider is selected. No live provider call is in scope.
- **Existing decisions:** HTTP/HTTPS only; provider lookup only; no arbitrary destination redirects; no default persistence of submitted URLs/results; disclosure and explicit consent before provider disclosure.
- **Architecture:** preserve the existing shared SCR-06 component and server-side URL-check boundary. Do not alter other MVP-03 outcomes.

## Completion criteria

- [x] Unsupported schemes and malformed/credential-bearing URLs are rejected before provider dispatch (API validation tests; Web Playwright unsupported-scheme test).
- [x] Consent is explicit, unchecked by default, invalidated when the submitted URL changes or is pasted, and required before the request boundary (Web Playwright).
- [x] Disclosure explains the submitted URL data, purpose and provider recipient category; it does not imply a production provider is configured.
- [x] Tests prove sensitive URL components do not appear in the tested Fastify request logs and submitted URL path/query values are not persisted in the protected-work record.
- [x] URL parsing/normalization behaviour and Owner direction to defer exact `ZD-Q-WEB-003` semantics until provider selection are documented; no provider-independent normalization policy is invented.
- [x] Software Rules capture and Developer implementation tracker updated with source-derived rules and CI evidence.
- [x] Formatting, typecheck, unit/integration tests, builds and Web Playwright E2E passed in Core CI run [47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312); rerun after Software Rules capture update passed [47984314408](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314408); Software Rules validation passed [47984314427](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314427). Android runtime remains pending because run [47984314426](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314426) was cancelled during APK compilation.

## Not included

- Selecting/configuring/activating a production provider.
- Resolving provider-specific URL equivalence, request-size, timeout, quota, caching or spend values without the required evidence/Owner decisions.
- Destination fetching, crawling, arbitrary redirects, SSRF probing or other reconnaissance.
- Implementing Outcomes 6.2–6.9 beyond tests strictly needed to verify 6.1's consent/redaction boundary.


## Latest CI result

- Core CI [47986115505](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115505): passed, including Web Playwright E2E.
- Software Rules validation [47986115572](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115572): passed.
- Android E2E [47986115472](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115472): both APK builds and emulator prerequisites passed; native emulator/app exercise failed. Diagnostic step did not finish within the observation window, so failure cause is unknown.
- Android diagnostics are now bounded in commit `da0ea359d567d5410d776cb69b76ff9f0736e1d0`; rerun [47988863865](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863865) is queued. Do not claim Android runtime verification until the emulator tests pass.


## Android run 96 finding and fix

- Android [47989317049](https://github.com/REMAREMA6/zero-deck/actions/runs/47989317049): APK builds, emulator boot, product smoke, and fixture transfer passed. Security flow failed because tapping the filename launched Android's “Open with” chooser instead of selecting the file.
- Corrected the test to tap `com.google.android.documentsui:id/item_root` (the proven DocumentsUI selection row) and assert the selected file summary. Commit: `2f48de90fb8c3ee040a8f7d56cf70de0e8307078`.
- Current reruns: Android [47991908995](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908995), Core CI [47991909036](https://github.com/REMAREMA6/zero-deck/actions/runs/47991909036), Software Rules [47991908948](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908948). Native Android remains unverified until the security flow passes.


### Android flow follow-up

The DocumentsUI selection fix was confirmed by Android run [47991908995](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908995): the selected filename and metadata displayed and the flow reached the analysis-status screen. The next failure was a test-only viewport issue: “View quarantine” and “View quarantine details” are below the fold in the screen's ScrollView. Added `scrollUntilVisible` before both actions in commit `07024aa5abbfaeaa850bbc98b8b70aa4770365ae`. Current rerun: Android [47994568361](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568361), Core CI [47994568366](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568366), Software Rules [47994568370](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568370).


## Latest Android follow-up (2026-12-08)

Android run [47994568361](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568361) passed both APK builds, emulator boot, DocumentsUI file selection, analysis-status navigation, quarantine list and quarantine details. It then reached the dashboard URL input but failed to locate the Check button while the keyboard was open / action was outside the visible viewport. The test now dismisses the keyboard with Maestro `pressKey: BACK`, scrolls the Check action into view, and allows 20 seconds for that scroll. Correction committed in `ab056070c4eba06534d6dc00a55366562f3673d2`. A new Android/Core CI/Software Rules run is pending or in progress; do not claim Android native verification until that rerun passes.


Android run [47997920635](https://github.com/REMAREMA6/zero-deck/actions/runs/47997920635) passed the dashboard keyboard dismissal and scroll interaction, submitted the URL with consent, and reached the link-result screen. The only remaining failure was an overly exact test assertion: the UI correctly says “No production website reputation provider is configured in this test build,” while the test omitted “in this test build.” Updated the assertion to match the explicit UI disclosure in commit `e13afd90de0b16aa2d02e06614f600e53e9351ef`. New verification run is pending. This is a test expectation correction; no provider has been enabled and no real reputation lookup is claimed.
