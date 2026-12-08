# Outcome 6.1 — Website-check consent and URL handling: start report

**Date:** 2026-12-08  
**Repository:** `REMAREMA6/zero-deck`  
**Branch:** `task-6-1-website-consent-url-handling`  
**Base commit:** `31b0acad7215c073dd30e0af6af5f9cc8a524973`  
**Outcome:** 6.1 — HTTP/HTTPS validation and explicit disclosure/consent  
**Status:** **Verified — 2026-12-08** in the GitHub Codespace. Lint, typecheck, 190 unit/component/API tests, 44 PostgreSQL-backed integration tests, all builds, Web Playwright 14/14, and both Android native emulator flows passed. Evidence: [`2026-12-08-outcome-6-1-runtime`](../evidence/2026-12-08-outcome-6-1-runtime/README.md). PR #8 remains open and draft; main remains **Partial** until merge. Owner direction recorded: keep exact URL normalization deferred until a production provider is selected.

## 1. Scope

Implement and verify the existing Architect outcome: HTTP/HTTPS-only URL input validation and the approved disclosure/explicit-consent interaction using the preserved SCR-06 Website/Link Input screen. Do not select or activate a production reputation provider, change the architecture, or implement other MVP-03 outcomes under this task.

## 2. Current implementation inspected

### API

- `apps/api/src/modules/website/url-checking.ts` parses an absolute URL with the platform WHATWG `URL` implementation.
- It accepts only `http:` and `https:`, requires a hostname, rejects username/password components, and rejects input whose leading/trailing whitespace differs from the submitted string.
- The service checks `consent` before parsing and before any provider work.
- A successful parse is serialized with `URL.toString()` and passed to the provider port.
- A missing provider returns unavailable without creating provider work.
- No submitted URL or provider result is written by this service to PostgreSQL.

### Web/Android shared UI

- `packages/ui-screens/src/WebsiteLinkScreen.tsx` is the preserved shared SCR-06 screen.
- It performs local HTTP/HTTPS syntax checks, rejects credentials, starts with consent unchecked, disables the Check link button until consent is selected, and resets consent when the URL changes or a clipboard value is pasted.
- The current disclosure says the URL is sent to the approved reputation provider and warns against private tokens/sensitive information. It does not explicitly state that the submitted path and query are included.
- `SecurityScannerFlow` forwards the consent value to the URL-check callback; the Web page also refuses to call its API proxy when consent is false.
- Existing Playwright coverage checks the disabled consent state, a consented request, and that the browser does not fetch the submitted destination. It does not yet fully characterize consent reset/invalid-input cases or capture API logs for sensitive URL values.

### Logging and persistence

- `apps/api/src/app.ts` logs a fixed `UNHANDLED_REQUEST_ERROR` marker rather than request body or URL data.
- The URL-check route/service currently contain no URL logging path.
- The URL-check service does not persist the submitted URL, full provider response, or check result. Existing work-item records carry authorization/work metadata rather than the URL.
- There is not yet a test that captures Fastify's enabled request/error logs using a URL containing unique path/query sentinels and proves those values are absent.

## 3. Governing decisions and unresolved policy

- Owner decision `ZD-Q-WEB-001`: accept HTTP and HTTPS only; reject other schemes and non-URL input forms.
- Owner decision `ZD-Q-WEB-002`: use provider URL lookup only; ZeroDeck must not fetch destinations, crawl, or probe arbitrary hosts.
- Owner decision `ZD-Q-WEB-004`: do not follow arbitrary destination redirects.
- Owner decision `ZD-Q-WEB-013`: do not persist submitted URLs, full provider responses, or check results by default beyond the requested operation.
- Owner decision `ZD-Q-WEB-014`: before provider disclosure, explain what URL-related information is sent, the purpose and recipient/processor, and obtain explicit consent.
- `ZD-Q-WEB-003` remains deferred by explicit Owner direction recorded 2026-12-08: exact scheme/host/IDN/port/path/query/fragment parsing and canonicalization must be settled against the selected provider contract. Do not establish provider-independent normalization semantics. See `../notes/2026-12-08-url-normalization-owner-direction.md`.
- `ZD-Q-WEB-015` remains deferred for exact audit fields/access/retention; the current task will test the already-required exclusion of full URLs, credentials and sensitive query components from diagnostics/logs without inventing an audit schema.
- No production provider is configured or authorized. Core tests use a deterministic fake only.

## 4. Standards checked

- The WHATWG URL Standard defines interoperable URL parsing and serialization; it does not decide ZeroDeck's provider-specific equivalence policy.
- Node.js documents its WHATWG `URL` API as browser-compatible and documents serialization/canonicalization via `URL.toString()`.
- Fastify v5 documents its Pino logger, custom log streams, request serializers and log-redaction facilities. The implementation will test the actual configured logger path rather than assume request bodies are logged or safe.

References:
- WHATWG URL Standard: https://url.spec.whatwg.org/
- Node.js URL API: https://nodejs.org/api/url.html
- Fastify v5 Logging: https://fastify.dev/docs/v5.0.x/Reference/Logging/

## 5. Changes made on the task branch

- `packages/ui-screens/src/WebsiteLinkScreen.tsx`: disclosure now states that the submitted URL includes its path and query parameters, identifies the ZeroDeck website-check service and selected reputation-provider recipient category, and warns against private links, passwords, access tokens and personal information.
- `apps/web/e2e/security-workspace.spec.ts`: expanded the existing browser test to check the consent default-deny state, no API request before consent, unsupported-scheme rejection, consent reset after edits and clipboard paste, and one consented request. The existing test also verifies that the browser does not fetch the submitted destination.
- `apps/api/test/url-check-redaction.test.ts`: added Fastify v5 custom-stream tests proving that valid sensitive path/query/fragment values, embedded credentials and the session token are absent from request logs. The credential-bearing URL case uses the actual URL-check parser and proves it is rejected before database access/provider lookup.
- `apps/api/test/url-checking.integration.test.ts`: extended the PostgreSQL-backed success case to verify the protected-work record does not contain the submitted URL path or sensitive query value.
- `.github/workflows/core-ci.yml`: added the existing Web Playwright E2E suite to Core CI after the production Web build, with the test-results directory included in CI evidence artifacts. This ensures the new browser assertions are actually executed in CI.

These are implementation/test changes only; the ZeroDeck normalization policy is still not selected.

## 6. Verification and CI status

Draft PR: https://github.com/REMAREMA6/zero-deck/pull/8

**Core CI passed** on commit `e245530d7014c9e5a4c73e82b840ce7461073abc`, run [47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312). A subsequent Core CI run [47984314408](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314408) also passed after the Software Rules/report updates. On the latest documentation revision, Core CI [47985402512](https://github.com/REMAREMA6/zero-deck/actions/runs/47985402512) passed formatting, type checking, unit tests, PostgreSQL integration tests and all builds, but Web Playwright stopped before running tests because `test.use({ screenshot, trace, video })` was placed inside a `test.describe` group. This was a test-harness configuration error, not an application assertion failure. The invalid nested `test.use` call was removed in commit `81b3e79c9bc824cc93e2dd4418e0e2a642638cbd`; rerun against that correction is required.

The Android Emulator E2E workflow [47984314426](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314426) was cancelled during standalone APK compilation. The native UI automation and emulator never started; the job log records GitHub cancellation, not an application/build failure. A retry is required before Android runtime verification can be claimed. Core CI and Software Rules validation after the capture update passed (runs [47984314408](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314408) and [47984314427](https://github.com/REMAREMA6/zero-deck/actions/runs/47984314427)).

The earlier Core CI attempt [47983450815](https://github.com/REMAREMA6/zero-deck/actions/runs/47983450815) failed only at Prettier formatting for three touched files. The subsequent authoritative Core CI run [47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312) passed the formatting check and all later steps.

## 7. Work breakdown

1. Characterize and extend Web/Android shared-screen consent tests: unchecked by default, no request before consent, consent invalidated after URL edits/paste, invalid schemes rejected, and disclosure visible before consent.
2. Clarify the disclosure copy so it identifies the submitted URL components, purpose and provider recipient category without claiming a production provider is configured.
3. Capture Fastify logs for requests containing unique sensitive URL sentinels; verify the full URL, credentials and sensitive query values do not appear. Verify no submitted URL is persisted in URL-check work records.
4. Record current WHATWG parser/serializer behaviour as source-derived evidence only. Keep `ZD-Q-WEB-003` deferred until a provider is selected, as directed by the Owner.
5. Add/update the ZeroDeck Software Rules source-derived evidence and Developer tracker; run Core CI and inspect its results. The source-derived rules are recorded as unverified pending runtime observation.

## 8. Acceptance and stop conditions

Outcome 6.1 can be reported complete only when the HTTP/HTTPS rejection, explicit-consent no-call boundary, approved disclosure requirements, and redaction evidence are covered by tests and recorded in the Software Rules/tracker.

The exact ZeroDeck URL-normalization policy is intentionally deferred per Owner direction `ZD-Q-WEB-003` until a production provider is selected and its contract reviewed. Current code has a client/server whitespace mismatch: the UI trims input while the API rejects leading/trailing whitespace. No behavior change will be made to resolve that mismatch until the Owner selects the intended policy.

The production provider identity is still unselected, so no production-provider name, terms, or live disclosure/dispatch behaviour can be claimed or tested in this outcome.


## Latest verification update (2026-12-08)

- Corrected Core CI [47986115505](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115505) passed formatting, typecheck, unit tests, PostgreSQL integration tests, all client/backend builds, Chromium installation and the Web Playwright E2E suite.
- Software Rules validation [47986115572](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115572) passed.
- Android run [47986115472](https://github.com/REMAREMA6/zero-deck/actions/runs/47986115472) successfully compiled both the production and native E2E APKs, installed Maestro and passed KVM/emulator preflight. The actual emulator/app exercise step failed. The following diagnostic step is still running and has not yet produced downloadable logs/artifacts, so the specific native failure cause is not established.
- The diagnostics step was unbounded and may be hanging while collecting ADB/dumpsys/logcat output. Its commands are now individually time-bounded and logcat is capped to the latest 3,000 lines in commit `da0ea359d567d5410d776cb69b76ff9f0736e1d0`. A fresh Android run [47988863865](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863865) is queued; Core CI [47988863882](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863882) is running against this workflow adjustment; Software Rules validation [47988863860](https://github.com/REMAREMA6/zero-deck/actions/runs/47988863860) passed.


## Android native test diagnosis and correction (2026-12-08)

The Android E2E run [47989317049](https://github.com/REMAREMA6/zero-deck/actions/runs/47989317049) passed production APK compilation, native E2E APK compilation, emulator boot, the product smoke flow, and fixture transfer. The security workspace flow failed at the fixture selection assertion. The captured screenshot showed Android's “Open with” chooser: tapping the visible text-file name invoked a viewer instead of selecting the document in DocumentsUI. This is a test automation interaction error, not evidence of a production app defect.

The repository already contains a prior verified native DocumentsUI flow using `com.google.android.documentsui:id/item_root` to select the file row. The Maestro test now uses that row selector and asserts the selected filename and MIME/size summary. Change: `apps/android/e2e/maestro/security-workspace.yaml`, commit `2f48de90fb8c3ee040a8f7d56cf70de0e8307078`.

Fresh verification is running: Android [47991908995](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908995), Core CI [47991909036](https://github.com/REMAREMA6/zero-deck/actions/runs/47991909036), Software Rules validation [47991908948](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908948). Do not claim native Android verification until the security flow passes end-to-end.


The next Android run [47991908995](https://github.com/REMAREMA6/zero-deck/actions/runs/47991908995) confirmed the DocumentsUI row selector works: the selected file summary displayed correctly and the flow reached the analysis-status screen. It then failed because the Maestro script attempted to tap “View quarantine” while that action was below the visible viewport. The screen is a ScrollView; the action exists in source but must be scrolled into view. The Maestro flow now uses `scrollUntilVisible` before both the “View quarantine” and “View quarantine details” actions. Change committed as `07024aa5abbfaeaa850bbc98b8b70aa4770365ae`. Fresh Android run [47994568361](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568361), Core CI [47994568366](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568366), and Software Rules validation [47994568370](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568370) are running.


## Latest Android follow-up (2026-12-08)

Android run [47994568361](https://github.com/REMAREMA6/zero-deck/actions/runs/47994568361) passed both APK builds, emulator boot, DocumentsUI file selection, analysis-status navigation, quarantine list and quarantine details. It then reached the dashboard URL input but failed to locate the Check button while the keyboard was open / action was outside the visible viewport. The test now dismisses the keyboard with Maestro `pressKey: BACK`, scrolls the Check action into view, and allows 20 seconds for that scroll. Correction committed in `ab056070c4eba06534d6dc00a55366562f3673d2`. A new Android/Core CI/Software Rules run is pending or in progress; do not claim Android native verification until that rerun passes.


Android run [47997920635](https://github.com/REMAREMA6/zero-deck/actions/runs/47997920635) passed the dashboard keyboard dismissal and scroll interaction, submitted the URL with consent, and reached the link-result screen. The only remaining failure was an overly exact test assertion: the UI correctly says “No production website reputation provider is configured in this test build,” while the test omitted “in this test build.” Updated the assertion to match the explicit UI disclosure in commit `e13afd90de0b16aa2d02e06614f600e53e9351ef`. This is a test expectation correction; no provider has been enabled and no real reputation lookup is claimed.


## Final Codespace runtime verification (2026-12-08)

The owner directed that the branch be exercised at runtime in a GitHub Codespace, not on the owner host. The Codespace run at revision `c722282` (plus Prettier-only formatting of the Web Playwright spec) passed:

- Prettier and TypeScript checks across the workspace;
- 190 unit/component/API tests in 31 files, including 44 PostgreSQL-backed API integration tests in 10 files against PostgreSQL 17;
- contracts, domain, API, Web and Android-export builds;
- Web Playwright 14/14 against the production Next.js server;
- Android product smoke 1/1 (21.2 s) and native security-workspace E2E 1/1 (80.9 s) on an API-35 Pixel 7 Pro AVD with KVM.

The native security-workspace flow traversed the dashboard URL input, the explicit consent checkbox, submission and the link-result screen, asserting “Link scan result”, “Check unavailable” and the test-build provider disclosure. The production APK and native E2E APK both compiled; their SHA-256 hashes are recorded in the evidence.

This closes the prior native Android runtime gap for the branch. It does **not** establish a live provider lookup, production provider identity/terms, deployed logging behavior, or the deferred URL-normalization policy. The Android result is the explicit test-build “no production provider configured” path. Web Playwright uses route mocks for `/api/url-checks`; the live URL-check service boundary is covered separately by the Fastify/PostgreSQL tests, not by a live-provider end-to-end journey.

Full evidence, logs, JUnit XML, screenshots, environment and limits: [`2026-12-08-outcome-6-1-runtime`](../evidence/2026-12-08-outcome-6-1-runtime/README.md).

PR #8 remains open and draft. Do not merge without explicit Owner authorization. The main implementation tracker remains **Partial** until the PR is merged.
