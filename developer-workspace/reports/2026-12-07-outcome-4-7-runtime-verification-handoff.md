# Outcome 4.7 — Runtime verification handoff

**Date:** 2026-12-07  
**Repository:** `REMAREMA6/zero-deck`  
**Branch:** `main`  
**Implementation revision already covered by automated CI:** `796ae2111e6853380a9da88675f5041cf90246b8`  
**Current repository head when this handoff was prepared:** `35b7b0359ab3de57e26dae15b7ba1d73c02c6ddc`  
**Developer status:** **Partial — implementation and automated tests pass; end-to-end runtime verification remains outstanding.**

## Why this handoff exists

The implementation for Outcome 4.7 was completed and its automated checks passed. However, the application was not launched for an end-to-end runtime test of the local-file analysis flow. No real PDF was selected and scanned in a running ZeroDeck application while file-data lifecycle, storage, network activity and diagnostics were observed.

Therefore, the earlier **Done** status overstated the evidence. The Developer tracker now classifies Outcome 4.7 as **Partial** until runtime verification is performed.

## What has been verified

The following are verified by source-level regression tests and CI, not by a full application runtime session:

- The domain orchestrator clears the working byte buffer it owns in a `finally` block after success, failure, cancellation and interruption.
- Caller-owned byte arrays are preserved when the orchestrator creates a private copy.
- The Web and Android file adapters return fresh byte arrays under the documented ownership contract.
- The local orchestration path does not call browser persistence APIs, open IndexedDB or initiate `fetch`.
- Engine exception details are converted to a generic inconclusive result and are not emitted through ordinary `console.log`, `console.warn` or `console.error` calls on this path.
- The Core CI run [47760081934](https://github.com/REMAREMA6/zero-deck/actions/runs/47760081934) passed formatting, type checking, 46/46 domain tests, 44/44 PostgreSQL integration tests, the other listed package suites and the all-client/backend build.

These results establish the tested code contracts. They do **not** establish what happens during an actual user session in a running application.

## Runtime verification still required

Perform and record the following checks in a running ZeroDeck build:

1. **Identify the runtime under test.** Record the exact commit/build, platform (Web or Android), browser/device and environment. Do not describe a mocked test engine as the production engine.
2. **Confirm the analysis engine available.** The final production analysis engine has not been selected/verified in the evidence recorded for this outcome. If no real engine is wired into the running build, record that as a blocker; do not claim a real scan succeeded by substituting a fake engine.
3. **Use a non-sensitive test PDF.** Record its test identifier, size and type only. Do not put the document's contents or secrets in logs or evidence.
4. **Run the real user flow.** Launch ZeroDeck, select the PDF, start analysis and record the visible result and any errors.
5. **Observe the working-buffer lifecycle.** Use a temporary, non-content-revealing diagnostic/test hook or debugger observation to verify that the exact buffer owned by the orchestrator is zero-filled after completion and after a forced failure/cancellation. Record only buffer identity/length and zero/non-zero state; never dump bytes or file content. Do not treat a general heap snapshot as proof that every copy was erased.
6. **Observe persistence.** Inspect relevant browser storage/IndexedDB or Android app storage before and after the operation. Record whether scan content or diagnostics were written. Distinguish expected application preferences/session data from scan content.
7. **Observe outbound traffic.** Capture the operation's network activity and inspect requests, payloads and telemetry destinations for file content, scan results, secrets or sensitive diagnostics. Redact credentials and unrelated personal data from any saved evidence.
8. **Inspect diagnostics.** Exercise a controlled failure and verify that user-visible errors, application logs and any enabled crash/analytics reporting do not contain file content, secrets or sensitive local paths.
9. **Repeat on each supported client.** Web and Android require separate observations; a pass on one does not prove the other.
10. **Attach reproducible evidence.** Record steps, expected/actual results, timestamps, build identity, sanitized logs/screenshots or trace references, and any deviations. Do not mark the runtime checks passed without evidence.

## Important scope and interpretation

- Runtime verification must be performed against the actual running app. Unit tests and CI builds are not substitutes.
- If the production analysis engine is not available, the app-level lifecycle can be explored with a clearly labelled test engine, but that result only verifies the surrounding runtime plumbing. Production-engine behaviour remains unverified.
- Typed-array zero-filling is best-effort in a managed JavaScript runtime. Even a successful runtime observation does not prove forensic erasure of every possible memory copy.
- The current tests cover the domain orchestration boundary and ordinary console methods. They do not prove that every application module, crash reporter, analytics SDK or future integration is free of persistence or transmission.
- Successful engine-provided explanations are passed through. The production engine must be separately checked for content/secret leakage in those explanations.
- The Android Emulator E2E workflow previously noted for this work was cancelled; it is not counted as a pass.

## Completion gate

Keep Outcome 4.7 **Partial** until the runtime evidence above is collected and reviewed. The status can be reconsidered only when:

- the real running application flow is demonstrated;
- the working-buffer lifecycle is observed for success and failure/cancellation;
- storage and network observations show no unintended scan-content retention/transmission;
- diagnostics are shown not to expose private content or secrets;
- Web and Android results are separately recorded; and
- production-engine-specific behaviour is verified once that engine is available.

If the production engine remains unavailable, record that explicitly and keep the production-engine portion open rather than claiming full completion.

## Current conclusion

Outcome 4.7 has an implemented data-minimization boundary with passing automated regression tests and CI. **End-to-end runtime verification has not yet been performed.** No claim is made that a real PDF was scanned in a running ZeroDeck application or that runtime storage/network/diagnostic behaviour has been observed. The next work item is to execute the runtime verification plan above and preserve its evidence.

## Addendum — 2026-12-07

Runtime verification was performed after this handoff. The shipped Web and Android flows were
observed with the real test PDF, and the test-engine buffer lifecycle was observed on both
platforms. The shipped flow showed no unintended scan-content persistence, transmission or
content-bearing app diagnostics. Outcome 4.7 remains **Partial** because no production engine is
wired. The Android SAF filename/support defect recorded in the first runtime pass was fixed and
re-verified later on 2026-12-07: the app displays the real PDF filename, the product support
classification is `supported`, and the lifecycle harness no longer needs a test-only wrapper. The
production-engine completion gate item therefore remains the open part. See the
[runtime verification report](2026-12-07-outcome-4-7-runtime-verification-report.md),
[fix report](2026-12-07-android-saf-fix-report.md) and
[fix evidence](../evidence/2026-12-07-android-saf-fix/README.md).
