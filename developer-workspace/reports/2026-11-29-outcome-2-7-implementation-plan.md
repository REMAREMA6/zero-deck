# Outcome 2.7 — Developer implementation breakdown

**Date:** 2026-11-29  
**Outcome:** Architect 2.7 — Integrate existing owner-supplied interface screens into Web and Android  
**Status:** Planning complete; implementation not started  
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
| A5.4 | SCR-02 Dashboard on Android | Android export and navigation/component tests |
| A5.5 | SCR-03 File Selection on both clients | Adapter/UI tests for selection, cancellation, revoked/unreadable access, no read/upload |
| A5.6 | SCR-04 Progress and SCR-05 File Result on both clients | Real lifecycle/result mapping, cancellation and failure tests |
| A5.7 | SCR-06 Website/Link Input | Consent/validation/gate tests; denied cases have zero provider calls |
| A5.8 | SCR-07 Link Result | Canonical result and outage/inconclusive mapping tests |
| A5.9 | SCR-08 Quarantine List and SCR-09 Details | Empty/unavailable states and no fake operations; platform-policy gates respected |
| A5.10 | Cross-platform responsive/visual/interaction verification | Phone/tablet/desktop visual and interaction artifacts; full CI |

Detailed acceptance criteria, dependencies and verification steps are in `developer-workspace/tasks/todo.md` under A5.2–A5.10.

## Current result

- Completed: planning/decomposition only; A5.1 remains complete.
- Not completed: no product UI component, route, dependency or app runtime has been changed for SCR-02–SCR-09.
- Outcome 2.7 remains **Not started** until a screen integration subtask has been implemented and verified. The first eligible implementation task is A5.2.

