# Outcome 6.1 — Developer task breakdown

**Outcome:** Architect outcome 6.1 in `openspec/changes/core-product-architecture/tasks.md`  
**Branch:** `task-6-1-website-consent-url-handling`  
**Base:** `31b0acad7215c073dd30e0af6af5f9cc8a524973`  
**Status:** **Verified — 2026-12-08** in the GitHub Codespace (not the owner host). Lint, typecheck, 190 unit/component/API tests, 44 PostgreSQL-backed integration tests, all builds, Web Playwright 14/14, and Android API-35 emulator flows (product smoke and security workspace) passed. Evidence: [`2026-12-08-outcome-6-1-runtime`](../evidence/2026-12-08-outcome-6-1-runtime/README.md). Owner direction is recorded: normalization stays deferred until provider selection. PR #8 remains draft/open and unmerged.

This is a Developer-owned execution breakdown. It does not rewrite the Architect's outcome or expand MVP-03 scope.

## Tasks

| ID | Task | Status | Verification / notes |
|---|---|---|---|
| 6.1-A | Characterize current parser, consent state, Web/Android shared UI wiring, API dispatch boundary and logging/persistence paths | [x] Complete | Source inspection recorded in `reports/2026-12-08-outcome-6-1-start.md`; existing Playwright and API integration coverage inspected. |
| 6.1-B | Add consent UI regression tests for default-denied state, no request before consent, invalid URL rejection, and consent reset after URL changes/paste | [x] Implemented — Core CI passed | Extended the existing Playwright flow; no new screen or design. |
| 6.1-C | Update disclosure copy to state which URL components are submitted, why, and the provider recipient category | [x] Verified — Codespace runtime | SCR-06 names the submitted path/query, purpose, ZeroDeck service and selected-provider recipient category. Web Playwright and Android native flow observed the disclosure. Provider identity remains unresolved. |
| 6.1-D | Add a Fastify log-capture regression proving URL path/query/credential sentinels are not emitted; verify URL-check work records do not persist submitted URL data | [x] Verified — PostgreSQL runtime | Fastify request-log sentinel test and PostgreSQL assertion that work records omit URL path/query values passed in the Codespace run. |
| 6.1-E | Record WHATWG parser/serializer observations as source-derived evidence; keep ZD-Q-WEB-003 deferred until provider selection | [x] Owner direction recorded; technical policy deferred | Owner explicitly directed on 2026-12-08 that provider-independent normalization must not be invented. Review the selected provider contract first. Decision: `../notes/2026-12-08-url-normalization-owner-direction.md`. Existing browser/API whitespace difference remains unchanged and documented. |
| 6.1-F | Update applicable ZeroDeck Software Rules evidence and implementation tracker; run Core CI and inspect results | [x] Verified — Codespace runtime | Added `ZD-SRC-LINK-001` and `ZD-SRC-LINK-002` as unverified source-derived rules with source/test evidence refs; they remain source-derived because no runtime rule was promoted. Codespace run passed lint, typecheck, 190 unit/component/API tests, 44 PostgreSQL integration tests, all builds, Web Playwright 14/14 and both Android emulator flows. Core CI/Software Rules history is retained in the earlier sections; this outcome's runtime evidence is [the Codespace record](../evidence/2026-12-08-outcome-6-1-runtime/README.md). |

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
- [x] Formatting, typecheck, unit/integration tests, builds, Web Playwright E2E and both Android native emulator flows passed in the GitHub Codespace on 2026-12-08; see [runtime evidence](../evidence/2026-12-08-outcome-6-1-runtime/README.md). PR #8 remains open and draft; do not merge without explicit Owner authorization.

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


Android run [47997920635](https://github.com/REMAREMA6/zero-deck/actions/runs/47997920635) passed the dashboard keyboard dismissal and scroll interaction, submitted the URL with consent, and reached the link-result screen. The only remaining failure was an overly exact test assertion: the UI correctly says “No production website reputation provider is configured in this test build,” while the test omitted “in this test build.” Updated the assertion to match the explicit UI disclosure in commit `e13afd90de0b16aa2d02e06614f600e53e9351ef`. This is a test expectation correction; no provider has been enabled and no real reputation lookup is claimed.


## Final Codespace runtime verification (2026-12-08)

The owner directed that the branch be exercised at runtime in a GitHub Codespace, not on the host. The Codespace run at revision `c722282` (plus Prettier-only Web-spec formatting) passed:

- lint and typecheck;
- 190 unit/component/API tests in 31 files, including 44 PostgreSQL-backed API integration tests;
- all production builds (`contracts`, `domain`, `api`, `web` and Android export);
- Web Playwright 14/14 against the production Next.js server;
- Android product smoke 1/1 and the native security-workspace flow 1/1 on an API-35 Pixel 7 Pro AVD with KVM.

The native flow traversed the dashboard URL input, consent checkbox, submission and link-result screen, asserting “Link scan result”, “Check unavailable” and the test-build provider disclosure. Full logs, JUnit XML, screenshots, environment and limits are in [`2026-12-08-outcome-6-1-runtime`](../evidence/2026-12-08-outcome-6-1-runtime/README.md).

This closes the prior Android native runtime gap for the branch. It does not select a production provider, does not change the deferred URL-normalization policy, and does not authorize merging PR #8. The branch-ready evidence commit may still trigger GitHub CI; the Codespace run is the runtime authority for this task.
