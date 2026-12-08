# Outcome 6.1 — GitHub Codespace runtime verification

**Date:** 2026-12-08
**Codespace:** `refactored-space-garbanzo-v65gq9646jxj3wp74`
**Repository:** `REMAREMA6/zero-deck`
**Branch:** `task-6-1-website-consent-url-handling`
**Draft PR:** https://github.com/REMAREMA6/zero-deck/pull/8
**Tested revision:** `c722282be38dfcdbd3bd5dad7bbf652a4fd95a83`, plus the Prettier-only
formatting of `apps/web/e2e/security-workspace.spec.ts` committed with this evidence. The
formatting change contains no runtime-code or assertion changes.
**Verdict:** **PASS** for the runtime and build checks listed below, within the stated scope.

The checks were executed inside the GitHub Codespace, not on the owner's host. The host was used
only to edit, commit and push the branch.

## Results

| Check | Result | Evidence |
|---|---|---|
| Reference-interface integrity | 51/51 pinned files match | `logs/verify-reference.log` |
| Prettier formatting | Passed: “All matched files use Prettier code style!” | `logs/lint3.log` |
| TypeScript typecheck | Passed for all workspace packages | `logs/typecheck.log` |
| Unit/component/API tests | 190 tests in 31 files passed | `logs/unit-tests.log` |
| PostgreSQL-backed API integration tests | 44 tests in 10 files passed against PostgreSQL 17 | `logs/integration-tests.log` |
| Production build | Contracts, domain, API, Web and Android export passed | `logs/build.log` |
| Web Playwright E2E | 14/14 passed in Chromium against the production Next.js server | `logs/web-e2e.log` |
| Android product smoke | 1/1 passed; 21.2 s | `android/product-app-smoke.xml`, `android/product-smoke.log` |
| Android security-workspace E2E | 1/1 passed; 80.9 s | `android/security-workspace.xml`, `android/security-workspace.log` |
| Native screenshots | Captured after both Android flows | `android/zerodeck-product-smoke.png`, `android/zerodeck-security-workspace.png` |

The Android security-workspace flow exercised the native dashboard URL input, the website-link
consent checkbox, submission, and the result screen. It asserts “Link scan result”, “Check
unavailable”, and the test-build provider disclosure. This is the unavailable/no-production-
provider path, not a real reputation lookup.

## Environment

See [`environment.txt`](environment.txt). Key facts:

- Node `v24.22.2`; pnpm `12.0.0`; JDK `17.0.21.1`.
- PostgreSQL `17` container on test-only port `55432`.
- Android AVD `zd35`: Pixel 7 Pro profile, API 35, `google_apis/x86_64`, 1440×3120.
- Android emulator `37.3.10.0`; KVM available and used.
- Production APK SHA-256: `5a99a4828389cec185433ddc83861cfb96b035a1a73bfccae5d501dab60268e7`
- Native E2E APK SHA-256: `78d613294ca5b16f35d39fb3b6cd645972c3d78a266a122de35b978df3b450a9`

The APK binaries are not committed; only their hashes and runtime evidence are retained.

## Scope boundaries

- **No production provider is selected or configured.** The Android result is the explicit
  test-build “provider unavailable” path. No live provider lookup, provider disclosure naming, or
  production provider retention behavior is claimed.
- **Web E2E uses route mocks for the URL-check API.** It verifies the browser consent boundary and
  that the submitted destination is not fetched by the browser. The live URL-check service is
  covered separately by the Fastify/PostgreSQL integration tests; this is not a live-provider
  end-to-end test.
- **Exact URL normalization remains deferred** under Owner decision `ZD-Q-WEB-003`. The existing
  UI-trims/API-rejects-surrounding-whitespace difference is unchanged.
- The GitHub Actions Android Emulator E2E history is not used as evidence here. This verification
  is the Codespace emulator run recorded above.
- PR #8 remains open and draft. This evidence does not authorize a merge.

## Notes on setup

- The branch initially could not parse the Maestro flow because line 74 of
  `apps/android/e2e/maestro/security-workspace.yaml` had an extra two-space indent. That
  test-only indentation was corrected in `c722282`.
- The first Prettier run picked up generated `.cxx` JSON from an earlier Android build in the
  Codespace and also reported the tracked Web spec as unformatted. The generated build directory
  was removed from the working tree, and the spec was formatted with the repository's Prettier.
  The final lint run is `logs/lint3.log`.
- The Codespace was previously left on `main` with uncommitted work from the earlier Android SAF
  task. That work was stashed as `pre-6.1-runtime-2026-12-08`; it was not deleted. The Codespace
  was then switched to the PR branch for this verification.

## Reproduction outline

The commands were run in the Codespace from `/workspaces/zero-deck` with JDK 17, the test
PostgreSQL container, and Android SDK at `/tmp/android-sdk`:

```sh
export DATABASE_URL=postgresql://zerodeck:zerodeck_ci_only@127.0.0.1:55432/zerodeck_test
export NODE_ENV=test
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter @zerodeck/api test:integration
pnpm build
CI=1 pnpm --filter @zerodeck/web test:e2e
```

The Android APKs were built with `expo prebuild --platform android --no-install --clean`
followed by `./gradlew assembleRelease --no-daemon --refresh-dependencies --stacktrace`, first
without and then with `EXPO_PUBLIC_ZD_ANDROID_E2E=1`. Both Maestro flows were run against the
booted API 35 emulator; the product flow used the production APK and the security flow used the
E2E APK after pushing the fixture to `/sdcard/Download`.
