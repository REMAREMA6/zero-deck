# Outcome 2.7 — Developer implementation report

**Date:** 2026-11-29  
**Outcome:** Architect 2.7 — Integrate existing owner-supplied interface screens into Web and Android  
**Status:** In progress — SCR-02–SCR-09 are integrated, but native Android emulator verification is required before completion  
**Branch:** `main`

## Decision and scope

This is the Developer-owned decomposition of Architect outcome 2.7. It does not change the Architect's outcome or acceptance criteria. The in-scope screens remain SCR-02 through SCR-09 only: Dashboard, File Selection, Scan Progress, File Result, Website/Link Input, Link Result, Quarantine List and Quarantine Details. SCR-01 remains optional; SCR-10 onward and admin/health/help/privacy-audit/real-time-protection screens are not promoted into MVP scope.

## Evidence reviewed

- `developer-workspace/reference-interface/lordwhitefire-Zerodek/SOURCE-SNAPSHOT.md` — 51 preserved text files, 51/51 exact Git blob SHA matches.
- `developer-workspace/reference-interface/lordwhitefire-Zerodek/download/security-scanner-expo/README.md` — describes the Expo screens and explicitly documents preview-only sample data, simulated progress, sample results, and placeholder operations.
- `developer-workspace/reference-interface/lordwhitefire-Zerodek/nextjs-preview/` — contains the original Next.js route wrappers and React Native Web bridge (screen loader, shim, safe-area metrics, icon-font support).
- `apps/web/app/page.tsx`, `apps/web/app/file-analysis/page.tsx`, `apps/web/package.json` — current Web shell and file-selection route; no SCR-02–SCR-09 integration and no direct RN Web bridge dependency set.
- `apps/android/App.tsx`, `apps/android/package.json` — current Android shell and file-selection route; no SCR-02–SCR-09 integration and no direct full icon dependency set.
- Existing implementation evidence for outcomes 4.1, 4.2 and 4.4 — platform file adapters, canonical analysis mapping and local analysis orchestration are available for UI integration.
- Complete current `software-rules/` collection, `RULES.md`, and applicable Owner decisions/architecture handoff — preserve the RSR/ZPSR distinction and authority/provenance boundaries; reference screen behaviour does not automatically become ZeroDeck product behaviour.

## Applicable decision review (completed before implementation)

The following recorded decisions and constraints were checked against the implementation. Their authority and limits are preserved; this outcome does not convert reference behaviour or PM proposals into Owner-approved product policy.

| Record | Authority / status | Application to outcome 2.7 |
|---|---|---|
| `ZD-SCOPE-001` (2026-11-27) | Product Owner-approved | Keep the first MVP to manual file security analysis, quarantine/file disposition, and website/link checking. Integrate only SCR-02–SCR-09 for those capabilities. Keep IP tracking/investigation and the listed admin, health, help, privacy-audit, automatic/background-protection and other independent capabilities out of this outcome. SCR-01 remains optional. |
| `ZD-DEC-2026-11-27-02` | Product Owner-approved | Website/link checking remains in MVP scope but is Pro-gated and separately owner-activation-gated. Both server-authoritative gates must allow a request; no provider call is made for non-Pro users or while the owner switch is off. Pro does not imply unlimited usage. |
| `ZD-ARCH-017` and `ZD-WF-DEC-2026-11-29-03` | Owner-directed interface/agent-handoff constraints | Reuse the pinned owner-supplied `lordwhitefire/Zerodek` screen source; preserve hierarchy, styles, assets and interaction patterns; adapt routing/platform bridges only. Do not rebuild the UI. Replace demo behaviour with real state or truthful unavailable states. |
| `ZD-ARCH-016` and `ZD-WF-DEC-2026-11-29-03` | Owner-directed inherited stack baseline | Keep Expo/React Native/TypeScript for Android and a separate React/Next.js/TypeScript Web client, with shared TypeScript contracts where appropriate and the first-party backend boundary. No material stack deviation was made. |
| `ZD-WF-DEC-2026-11-29-04` and `ZD-WF-DEC-2026-11-29-05` | Active Product Owner workflow/governance decisions | Consult the complete Software Rules collection; preserve Reference Software Rules (RSR) versus ZeroDeck Product Software Rules (ZPSR), provenance, authority and maturity. Reference-source behaviour is not automatically ZeroDeck policy. |
| `ZD-ARCH-019` / account-deletion policy | Owner-approved policy, scoped to account deletion | No account-deletion schedule or quarantine-retention policy was inferred from it. The account-deletion schedule does not define quarantine retention. |

**Open product decisions deliberately not invented by this UI task:** no production malware-analysis engine is selected; quarantine platform feasibility, cryptographic/key lifecycle and retention remain unresolved; no production URL reputation provider is selected or activated. Accordingly, the screens show unavailable/inconclusive states rather than claiming scans, quarantine, restore/delete, provider verdicts or secure erasure that have not been implemented and verified.

## Verification boundary

- CI run [46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836) completed successfully; its source-integrity step verified 51/51 pinned Git blob SHAs.
- UI CI run [46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215) completed successfully. The job logs show the formatting, typecheck, unit-test, PostgreSQL integration, API/Web/Android build and browser-test steps completed successfully; Playwright reports 14/14 tests passed. The recorded workspace unit-test result includes 44 passed.
- The previous workflow did not run Android emulator/device instrumentation. That gap is now being closed with `.github/workflows/android-emulator-e2e.yml`, which builds the production APK and a test-flagged build of the same Android `App.tsx`, installs both on an API 35 GitHub-hosted emulator, and runs Maestro UI flows. The native run must pass and its logs/screenshots must be inspected before this report can be closed.

## Implementation risks and constraints

1. **Pinned source integrity:** Never edit the preserved source snapshot. Adapt/copy into production-owned application paths and keep the pinned integrity check green.
2. **Preview data is not product data:** Dashboard/history/quarantine rows, file-selection samples, fake progress, sample file verdicts, sample link verdicts, hard-coded dates and demo settings must be removed from production adaptations.
3. **No false security claims:** Progress must reflect actual engine lifecycle; if the engine is unavailable, say so. A no-match result is not proof of safety. Link results must reflect actual provider outcomes; no-known-match is not described as safe.
4. **No invented quarantine:** Platform feasibility, key lifecycle and retention remain unresolved. Do not create fake quarantined items, claim encrypted app-private storage unless implemented and verified, or enable restore/delete as though those operations work.
5. **Authorization and privacy:** Website checking must use the existing consent and server-authoritative permission/Pro/Owner activation gates. Client-side flags do not authorize provider calls. The client must not fetch the destination or crawl.
6. **Dependency reproducibility:** Required React Native Web/Expo/icon dependencies must be pinned to the current Expo 58 / React Native 0.88 stack and committed with a matching pnpm lockfile. Do not disable frozen-lockfile CI or ignore build errors.
7. **Scope discipline:** One subtask per Developer cycle. Each cycle ends with tests/evidence, tracker update and a report before the next task begins.

## Developer task breakdown

| Task | Scope | Exit evidence |
|---|---|---|
| A5.2 | Screen-runtime dependency and platform bridge foundation | Frozen-lockfile install, Web and Android typecheck/build |
| A5.3 | SCR-02 Dashboard on Web | Route/component tests and responsive Playwright evidence |
| A5.4 | SCR-02 Dashboard on Android | Production APK launch on Android emulator; authenticated workspace and native screen flow exercised |
| A5.5 | SCR-03 File Selection on both clients | Adapter/UI tests for selection, cancellation, revoked/unreadable access, no read/upload |
| A5.6 | SCR-04 Progress and SCR-05 File Result on both clients | Real lifecycle/result mapping, cancellation and failure tests |
| A5.7 | SCR-06 Website/Link Input | Consent/validation/gate tests; denied cases have zero provider calls |
| A5.8 | SCR-07 Link Result | Canonical result and outage/inconclusive mapping tests |
| A5.9 | SCR-08 Quarantine List and SCR-09 Details | Empty/unavailable states and no fake operations; platform-policy gates respected |
| A5.10 | Cross-platform responsive/visual/interaction verification | Web phone/tablet/desktop artifacts plus Android emulator launch, navigation and SCR-02–SCR-09 UI test artifacts; full CI |

Detailed acceptance criteria, dependencies and verification steps are in `developer-workspace/tasks/todo.md` under A5.2–A5.10.

## Implementation result

**Implementation is present; Outcome 2.7 remains In Progress.** SCR-02–SCR-09 are integrated using the preserved owner-supplied screen components, rather than replacement designs. Completion is withheld until the production Android app and authenticated screen flow pass native emulator verification in GitHub Actions.

| Screen | Web | Android | Product-state treatment |
|---|---|---|---|
| SCR-02 Dashboard | /security renders the shared dashboard flow | Authenticated Expo app renders the same shared flow | Empty state; no fabricated scan/history/quarantine rows or sample account |
| SCR-03 File Selection | Browser file chooser exposes metadata only | Existing Android document-picker adapter | No file bytes read/uploaded and no analysis starts on selection |
| SCR-04 Scan Progress | Shared progress screen | Shared progress screen | No simulated percentage/timer; truthful unavailable state while no approved local engine is configured |
| SCR-05 File Result | Shared result screen | Shared result screen | Canonical failed/could-not-decide lifecycle; no sample verdict/date/engine |
| SCR-06 Website/Link Input | Consent and URL validation before BFF request | Consent and URL validation before API request | HTTP/HTTPS only; server-authoritative gates; clients do not fetch destination |
| SCR-07 Link Result | Shared canonical result mapping | Shared canonical result mapping | Known threat, suspicious, no-match, inconclusive, blocked, cancelled and unavailable remain distinct |
| SCR-08 Quarantine List | Shared unavailable/empty screen | Shared unavailable/empty screen | No sample records, invented retention or claimed isolation |
| SCR-09 Quarantine Details | Shared unavailable/empty screen | Shared unavailable/empty screen | No fictional restore/delete or secure-erasure actions |

### Verification evidence

- Preserved source integrity: 51/51 pinned Git blob SHAs verified in [CI run 46237070836](https://github.com/REMAREMA6/zero-deck/actions/runs/46237070836); the pinned snapshot was not edited.
- Full dependency/build/browser workflow: [UI CI run 46254754215](https://github.com/REMAREMA6/zero-deck/actions/runs/46254754215) passed frozen-lockfile refresh/install, formatting, typecheck, unit tests (44 passed), PostgreSQL integration tests, API/Web/Android builds, Playwright browser installation and all 14 responsive/interaction tests.
- Responsive coverage includes small phone, phone, tablet, 1440px, 1680px, 1920px and 2560px desktop.
- The Web browser suite covers authenticated account navigation, unauthenticated redirect, metadata-only file selection, no-scan-started/unavailable analysis, URL consent, no browser destination fetch, denied/cancelled URL results, no-match/inconclusive result semantics and quarantine empty/unavailable states.
- Android integration is present in apps/android/App.tsx: the authenticated app renders SecurityScannerFlow, uses the existing Android file-selection adapter and returns to account/session controls. Expo Android export and workspace typecheck passed in the same workflow.
- **Native Android verification pending:** [Android Emulator E2E run 46261577759](https://github.com/REMAREMA6/zero-deck/actions/runs/46261577759) is building and testing on a GitHub-hosted runner. Earlier attempts failed during Java setup and were corrected by removing Gradle cache setup before Expo prebuild. Do not claim native runtime success until the corrected run passes and the artifacts are reviewed.

### Remaining product capability limitations (not Outcome 2.7 blockers)

- No approved local malware-analysis engine is configured. File selection therefore ends in a truthful unavailable/could-not-decide state; this work does not claim that files were scanned.
- Quarantine platform feasibility, key lifecycle and retention remain unresolved. The screens do not claim quarantine, restore, deletion or secure erasure is operational.
- No approved production website reputation provider is configured. URL checks retain explicit consent and server-side authorization gates and report unavailable when no provider response exists.
- SCR-01 remains optional. SCR-10 onward and admin/health/help/privacy-audit/real-time-protection screens remain outside this outcome.

### Task closure

A5.1–A5.9 implementation is present. A5.10 and Outcome 2.7 remain **In Progress** until the production APK launch and native SCR-02–SCR-09 emulator flow pass on the final implementation revision. This does not expand scope to the separate malware engine, quarantine service or production URL provider.

