# Round 001 — Ten Independent Runtime Test CIs

**Launch date:** 2026-11-29  
**Repository:** `REMAREMA6/zero-deck`  
**Base revision containing the standalone runner:** `61c13e72a41b47f5c9ac382519fc764a5ed3ff7e`  
**Workflow:** `.github/workflows/standalone-test.yml`  
**Status at launch verification:** 10 independent workflow runs created; 9 reported `in_progress`, 1 reported `queued`. No run results were inspected and no run was awaited to completion.

## Execution model

Each test has:
- its own branch;
- its own manifest at `.ci/standalone-test.json`;
- its own commit;
- its own GitHub Actions workflow run;
- a Vitest filter targeting exactly one named test case;
- its own JSON result and uploaded evidence artifact.

This is not a matrix and not ten tests in one workflow. The workflow validates that Vitest reports exactly one test case in the run. The standalone workflow deliberately has no shared concurrency group, so the Core CI's same-ref cancellation rule does not cancel this batch.

## Ten launched CIs

| CI | Purpose | Test | Branch | Run |
|---|---|---|---|---|
| CI-001 | Diagnostic | Android picker cancellation returns no selection | `ci/standalone/round-001/ci-001-picker-cancelled` | [46292062926](https://github.com/REMAREMA6/zero-deck/actions/runs/46292062926) |
| CI-002 | Investigative | Selection reads metadata only until explicit byte read | `ci/standalone/round-001/ci-002-metadata-before-read` | [46292066104](https://github.com/REMAREMA6/zero-deck/actions/runs/46292066104) |
| CI-003 | Boundary investigation | Android document read does not invoke network fetch | `ci/standalone/round-001/ci-003-local-no-network` | [46292069420](https://github.com/REMAREMA6/zero-deck/actions/runs/46292069420) |
| CI-004 | Diagnostic | Missing/revoked document handle is rejected before read | `ci/standalone/round-001/ci-004-missing-handle` | [46292072954](https://github.com/REMAREMA6/zero-deck/actions/runs/46292072954) |
| CI-005 | Diagnostic | Permission revoked after selection is reported unavailable | `ci/standalone/round-001/ci-005-permission-revoked` | [46292075577](https://github.com/REMAREMA6/zero-deck/actions/runs/46292075577) |
| CI-006 | Diagnostic | Provider read failure is normalized without leaking provider detail | `ci/standalone/round-001/ci-006-read-error-sanitized` | [46292079563](https://github.com/REMAREMA6/zero-deck/actions/runs/46292079563) |
| CI-007 | Boundary investigation | File-size change after selection is detected | `ci/standalone/round-001/ci-007-file-mutated` | [46292082511](https://github.com/REMAREMA6/zero-deck/actions/runs/46292082511) |
| CI-008 | Verification | Secure session storage writes, reads, and clears opaque credential | `ci/standalone/round-001/ci-008-secure-store-cycle` | [46292085520](https://github.com/REMAREMA6/zero-deck/actions/runs/46292085520) |
| CI-009 | Diagnostic | Secure storage unavailable fails closed | `ci/standalone/round-001/ci-009-secure-store-unavailable` | [46292089290](https://github.com/REMAREMA6/zero-deck/actions/runs/46292089290) |
| CI-010 | Diagnostic | Secure-store write failure propagates | `ci/standalone/round-001/ci-010-secure-store-write-error` | [46292092826](https://github.com/REMAREMA6/zero-deck/actions/runs/46292092826) |

## Simultaneous-run capacity research

The repository is public. GitHub's official Actions billing documentation says standard GitHub-hosted runners are free for public repositories. GitHub's current Actions limits documentation lists **20 total concurrent standard GitHub-hosted jobs on the Free plan** (with higher limits on paid plans). Therefore, ten independent standard Linux runner jobs are within the published Free-plan concurrency ceiling, assuming the account has no more than ten other concurrent standard jobs consuming those slots.

Official references:
- [GitHub Actions concurrency](https://docs.github.com/en/actions/concepts/workflows-and-actions/concurrency): multiple workflow runs in a repository can run concurrently by default; concurrency groups can serialize/cancel runs.
- [GitHub Actions limits](https://docs.github.com/en/actions/reference/limits): standard GitHub-hosted runner concurrency by plan; Free = 20 total concurrent jobs.
- [GitHub Actions billing and usage](https://docs.github.com/en/actions/concepts/billing-and-usage): standard hosted runners are free for public repositories.

**Observed launch snapshot:** 9 of these runs were reported `in_progress` and 1 was `queued` when checked. This confirms that all ten workflow runs were created, but it does not prove that all ten runner jobs were executing simultaneously at that instant. The queued run may start when runner capacity is available. No repeated polling was performed.

## Handoff

The user explicitly asked not to wait for completion and will notify when the round is finished. Do not poll these runs, inspect their final logs, launch replacements, or start Round 002 until the user says the round is complete.

When notified:
1. inspect all ten runs, job steps, logs, and artifacts;
2. distinguish CI execution status from the observed system behaviour;
3. interpret each observation against its manifest question;
4. investigate any unexpected observation before changing implementation code;
5. document each result and the batch-level findings;
6. only then prepare the next ten independent runs.
