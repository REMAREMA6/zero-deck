# Round 002 — Outcome 2.7 Web Runtime Evidence Pilot

**Date:** 2026-11-29  
**Investigation focus:** Outcome 2.7 — existing Web UI runtime behaviour  
**Governing decision:** [ZD-WF-DEC-2026-11-29-06](../../../developer-workspace/decisions/2026-11-29-runtime-evidence-first-testing-and-investigation-rounds.md)  
**Batch ceiling:** 30 independent CI runs; this repository currently has 14 independently selectable Web Playwright E2E cases for this UI flow. Do not add unrelated tests merely to reach 30.

## Purpose

Exercise the existing Web security workspace in a real Chromium browser and extract evidence from runtime, including event receipt, DOM mutations, rendered DOM, visible element geometry, clipping/occlusion, network activity, console/page errors, screenshot, video and Playwright trace.

Each independently identified Playwright case runs in its own GitHub Actions workflow. A green test status is not enough; inspect its evidence.

## Runtime instrumentation

The Playwright suite `apps/web/e2e/security-workspace.spec.ts` now records:
- browser click/input/change/submit events and a post-dispatch state sample;
- DOM mutation counts;
- final URL, page title, ready state, viewport and document scroll dimensions;
- body text and a DOM snapshot;
- interactive element positions, computed visibility/layout styles and center-point occlusion;
- network requests/responses/failures, console messages and page errors;
- final screenshot, video and Playwright trace for successful and unsuccessful runs.

The generic browser instrumentation does not prove a specific React/application handler function was invoked. When that distinction is material, add a targeted spy or application-level trace marker.

## Pilot CI history

### Attempt 1 — runner setup failure

- **Run:** [46296879569](https://github.com/REMAREMA6/zero-deck/actions/runs/46296879569)
- **Result:** Failed before the selected browser test ran.
- **Observed cause:** Next.js could not resolve `@zerodeck/contracts` and `@zerodeck/domain` because the standalone workflow attempted the Web build before building these workspace packages.
- **Classification:** CI/test-harness setup failure. No application runtime observation was made.
- **Correction:** Build contracts and domain first, verify their `dist/index.js` outputs, then build Web.

### Attempt 2 — first actual browser runtime probe

- **Run:** [46297004907](https://github.com/REMAREMA6/zero-deck/actions/runs/46297004907)
- **Test ID:** `R002-WEB-001`
- **Test:** `dashboard layout and empty state at small-phone`
- **Environment:** Chromium / Next.js production server / viewport 320 × 720.
- **CI result:** Passed; exactly one Playwright test executed.
- **Evidence artifact:** [zerodeck-46297004907-1-evidence](https://github.com/REMAREMA6/zero-deck/actions/runs/46297004907/artifacts/15323943091)

### What actually happened at runtime

- Browser navigated to `/security`; the page reached `readyState=complete`.
- The dashboard heading, file/link cards, recent activity, empty scan state, quarantine unavailable state and mobile navigation were present in the rendered body.
- Document viewport width and document scroll width were both 320px. The existing assertion therefore passed.
- No browser console messages or page errors were recorded.
- The page made the expected `GET /security`, static asset/font requests and mocked `GET /api/session`; all recorded responses were HTTP 200.
- The screenshot and DOM evidence show the dashboard content at 320px.
- **Important unexpected visual observation:** the “Check” button's measured rectangle was `x=251, width=75`, so its right edge was 326px — six pixels beyond the 320px viewport. The screenshot shows the right side of that control and some right-aligned text clipped at the viewport edge. The element exists in the DOM and has visible CSS styles, but its full bounds do not fit on screen.
- This demonstrates why `document.documentElement.scrollWidth <= viewportWidth` and a passing assertion are not enough to establish a correct visual result. A child can extend outside the viewport while an ancestor clips it and keeps document scroll width at 320px.

**Current interpretation:** The 320px dashboard has a likely horizontal clipping/layout defect. The evidence establishes the visible symptom, not its precise source. No source correction has been made yet.

### Attempt 3 — targeted geometry investigation

- **Run:** [46297244836](https://github.com/REMAREMA6/zero-deck/actions/runs/46297244836)
- **Purpose:** Re-run the same 320px browser case with additional evidence for overflow candidates and their ancestor geometry, including each ancestor's bounds, client width, scroll width and `overflow-x`.
- **Status at record creation:** Queued.
- **Next:** Inspect this evidence to identify which layout container allows the control to extend beyond the viewport and whether clipping is caused by a constrained ancestor. Then make one targeted correction and verify it at 320px before launching the remaining Web cases.

## Remaining independently selectable Web cases

There are 13 additional cases in the same Playwright file: six more viewport sizes and seven navigation/file-selection/website-result/quarantine cases. They are prepared for separate CI runs but have **not** been launched. Do not launch them until the 320px clipping issue is understood and corrected, consistent with the one-problem-at-a-time decision.

## Batch conclusion so far

The first browser pilot demonstrates that:
1. the Playwright runner can build the shared workspace packages, start the Web application, execute one selected test and upload evidence;
2. the test passed, but the runtime evidence exposed a likely user-visible clipping problem that the old assertion missed;
3. the next action is to investigate and correct that one problem, not to launch unrelated tests.


## Targeted geometry findings and correction

**Geometry probe:** [Run 46297244836](https://github.com/REMAREMA6/zero-deck/actions/runs/46297244836)  
**Artifact:** [zerodeck-46297244836-1-evidence](https://github.com/REMAREMA6/zero-deck/actions/runs/46297244836/artifacts/15324537976)

The second runtime capture confirmed the overflow path:

- The page content area was 320px wide.
- The primary column was only 284px wide.
- Its child action-card stack and cards were 329px wide, extending to x=347.
- The URL row and “Check” button extended to x=326.
- The activity panel and “View all” text also extended beyond the 320px viewport.
- The scroll view had `overflow-x: hidden`, which concealed the excess width. The document itself still reported 320px, so the previous assertion did not detect the clipping.

The source layout explains this runtime result: the base `grid` style sets `alignItems: 'flex-start'`; the narrow variant changed only `flexDirection` to `column`. In a column, that leaves children aligned to their intrinsic width instead of stretching to the available cross-axis width.

**Targeted correction committed to main:** `4cc8a261e39166ac1399040a1108bef2fab1069e`  
Changed `gridNarrow` to set `alignItems: 'stretch'`.

**Verification assertion added:** commit `c14fcf4f9d89daed64bc1bb71c7a8294c1cab627` adds a runtime check that no visible element extends beyond the horizontal viewport bounds. This checks actual element rectangles rather than relying only on document scroll width.

**Focused verification run:** [46297400804](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804). It reruns the same 320px dashboard case against the correction and strengthened assertion. **Status at this update:** in progress; do not mark the clipping issue resolved until its runtime evidence is inspected.


## 320px clipping fix — verified

**Focused verification:** [Run 46297400804](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804)  
**Evidence artifact:** [zerodeck-46297400804-1-evidence](https://github.com/REMAREMA6/zero-deck/actions/runs/46297400804/artifacts/15323669207)

The same 320 × 720 Chromium test was rerun against the targeted correction and the stronger horizontal-bounds assertion.

Runtime evidence now shows:

- Test status: passed.
- Document viewport and scroll width: 320px.
- No visible element extends beyond the horizontal viewport; `overflowCandidates` contains no elements with left/right bounds outside the viewport.
- The “Check” button is now at x=206 with width 75px, ending at x=281 (inside the 320px viewport).
- The “Scan file” button is 242px wide and fits its card.
- The full-page screenshot shows the cards and right-aligned labels fully within the viewport.
- The browser recorded no console messages or page errors.

**Conclusion:** The 320px horizontal clipping issue is resolved by the narrow-grid stretch correction, and the strengthened runtime assertion now detects this class of visible overflow. The issue is considered fixed for the tested 320px browser configuration.

## Next focused batch

The remaining 13 independently selectable Web Playwright cases are now authorized to run as separate CIs. They cover the other responsive viewports and the account, unauthenticated, file-selection, website-consent/result and quarantine UI flows. Each run will retain its own runtime evidence. The batch remains within the 30-run ceiling. Review the evidence and resolve the first new issue found before starting another investigation round.


## Remaining Web batch launched — 13 independent CIs

All 13 remaining cases were launched on 2026-11-29. Each run selects exactly one Playwright test and uploads its own structured runtime evidence, screenshot, video and trace.

| Test ID | Focus | Workflow run | Initial status |
|---|---|---:|---|
| R002-WEB-002 | Phone viewport | [46297580510](https://github.com/REMAREMA6/zero-deck/actions/runs/46297580510) | In progress |
| R002-WEB-003 | Tablet viewport | [46297583619](https://github.com/REMAREMA6/zero-deck/actions/runs/46297583619) | In progress |
| R002-WEB-004 | 1440px desktop | [46297586288](https://github.com/REMAREMA6/zero-deck/actions/runs/46297586288) | In progress |
| R002-WEB-005 | 1680px desktop | [46297589056](https://github.com/REMAREMA6/zero-deck/actions/runs/46297589056) | In progress |
| R002-WEB-006 | 1920px desktop | [46297591732](https://github.com/REMAREMA6/zero-deck/actions/runs/46297591732) | In progress |
| R002-WEB-007 | 2560px wide desktop | [46297594361](https://github.com/REMAREMA6/zero-deck/actions/runs/46297594361) | In progress |
| R002-WEB-008 | Account navigation | [46297596741](https://github.com/REMAREMA6/zero-deck/actions/runs/46297596741) | In progress |
| R002-WEB-009 | Unauthenticated redirect | [46297600423](https://github.com/REMAREMA6/zero-deck/actions/runs/46297600423) | In progress |
| R002-WEB-010 | File-selection flow | [46297603396](https://github.com/REMAREMA6/zero-deck/actions/runs/46297603396) | In progress |
| R002-WEB-011 | Website consent flow | [46297605961](https://github.com/REMAREMA6/zero-deck/actions/runs/46297605961) | In progress |
| R002-WEB-012 | Website denied/cancelled states | [46297609541](https://github.com/REMAREMA6/zero-deck/actions/runs/46297609541) | In progress |
| R002-WEB-013 | No-known-match/inconclusive results | [46297612684](https://github.com/REMAREMA6/zero-deck/actions/runs/46297612684) | Queued |
| R002-WEB-014 | Quarantine unavailable state | [46297616082](https://github.com/REMAREMA6/zero-deck/actions/runs/46297616082) | Queued |

Do not interpret these initial statuses as feature outcomes. Review the selected test execution and its uploaded runtime evidence for each run.
