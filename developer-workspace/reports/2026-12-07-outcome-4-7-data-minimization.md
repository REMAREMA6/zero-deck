# Outcome 4.7 — Scan-result and diagnostic data minimization

**Date:** 2026-12-07  
**Repository:** `REMAREMA6/zero-deck`  
**Branch:** `main`  
**Final implementation revision:** `796ae2111e6853380a9da88675f5041cf90246b8`  
**Implementation status:** Done, with the limits below retained explicitly. **Outcome status:** Partial — runtime verification was performed on 2026-12-07; no production engine is wired. The Android SAF filename/support defect found in the first runtime pass was fixed and re-verified on 2026-12-07 (see the addendum below). See [runtime verification report](2026-12-07-outcome-4-7-runtime-verification-report.md).

## Acceptance coverage

### 1. File content is not retained by the analysis orchestrator after active analysis by default

- `runLocalFileAnalysis` creates a private copy when it receives caller-owned `Uint8Array` input. The caller's original buffer is not mutated.
- For `LocalFileByteSource`, the interface now states that `readBytes()` returns a fresh disposable `Uint8Array` whose ownership transfers to the analysis orchestrator.
- The Web and Android adapters satisfy that contract by returning a new `Uint8Array` from the selected file's `ArrayBuffer`.
- The orchestrator zero-fills its owned working buffer in `finally`, covering successful completion, engine failure, cancellation and interruption.
- Tests assert the engine's buffer is zeroed after completion, adapter-owned bytes are zeroed after success and failure, and caller-owned bytes remain unchanged.

### 2. Scan input/results are not persisted or transmitted by this local orchestration boundary

- The domain orchestrator does not call browser persistence APIs or initiate `fetch`.
- Regression tests stub `localStorage`, `sessionStorage`, `indexedDB` and `fetch`; they assert no storage writes, IndexedDB open or network fetch occurs during local analysis.
- No standalone scan-history or persisted scan-result feature was added. Conditional scan-result retention requirement ZD-FILE-022 remains applicable only if future product work retains results beyond the active interaction.

### 3. Ordinary failure diagnostics do not expose file content or secrets

- Engine exceptions are discarded at the orchestrator boundary and converted into a fixed generic inconclusive failure result.
- No exception message is written to `console.log`, `console.warn` or `console.error` by this path.
- The regression test injects an error string containing private file content, an API token and a local file path; it asserts the returned result excludes that sensitive detail and the ordinary console methods are not called.

## Evidence and verification

- **Source-derived rules:** `ZD-SRC-FILE-001..003` in `software-rules/capture.json`, backed by `EVD-SRC-ZD-001`.
- **CI evidence:** [ZeroDeck Core CI run 47760081934](https://github.com/REMAREMA6/zero-deck/actions/runs/47760081934), final head `796ae2111e6853380a9da88675f5041cf90246b8`; [uploaded evidence artifact 16033494946](https://github.com/REMAREMA6/zero-deck/actions/runs/47760081934/artifacts/16033494946).
- **Observed checks:** Prettier formatting passed; TypeScript type check passed; domain package tests **46/46 passed**; API/PostgreSQL integration tests **44/44 passed**; all-client/backend build completed; evidence artifact uploaded successfully.
- **Other package suites in the same CI run:** contracts 6/6, API unit tests 59/59, UI screens 11/11, Android adapter tests 21/21, Web tests 25/25.
- **Implementation files:** `packages/domain/src/index.ts`, `packages/domain/src/index.test.ts`, `apps/web/lib/file-selection.ts`, `apps/android/src/file-selection.ts`.

## Limits and remaining safeguards

- JavaScript typed-array zero-filling is best-effort in a managed runtime. It is not secure or forensic erasure and does not guarantee that garbage-collected memory is overwritten.
- Direct caller-owned byte arrays remain unchanged; only the orchestrator's private copy is cleared.
- A future analysis engine could create or retain independent copies. That behaviour is not controlled or verified here; engine implementations must follow their own data-lifecycle and diagnostic-safety contract.
- The tests cover the domain orchestrator and ordinary console methods. They do not prove the absence of every possible persistence, analytics, crash-reporting or telemetry path elsewhere in the application or in future integrations.
- Successful engine-provided explanations are passed through for user-facing findings. A production engine must not include file content, secrets or sensitive metadata in those explanations.
- No production analysis engine was selected and no deployed ZeroDeck runtime was observed. The evidence is source-derived implementation evidence plus CI unit/build tests, not a runtime capture.

## Conclusion

Outcome 4.7 is implemented and passes the current Core CI suite for the scoped local-analysis boundary. The analysis-owned byte buffers are cleared after use, local orchestration does not persist or fetch scan data, and engine exception details are not exposed through the result or ordinary console diagnostics. The limits above remain explicit and must be revisited when a production engine, telemetry integration or retained-result feature is introduced.

## Runtime addendum — 2026-12-07

Runtime verification was performed after this implementation report. Web and Android shipped-flow
observations showed no scan-content persistence, upload or content-bearing diagnostics; the
test-engine lifecycle showed the 6,487-byte orchestrator buffer zeroed after success, forced
failure and cancellation on both platforms. On Android the real PDF was classified
`not_evaluated` because the SAF picker returned the document ID `msf:1000000018` and the support
matrix checks the extension only; the lifecycle harness therefore used a test-only
`supportStatus: 'supported'` wrapper. No production engine is wired. This addendum does not change
the implementation evidence or limits above; Outcome 4.7 remains **Partial**. See the
[runtime verification report](2026-12-07-outcome-4-7-runtime-verification-report.md) and
[evidence index](../evidence/2026-12-07-4-7-runtime/README.md).

## Android SAF fix addendum — 2026-12-07

The Android filename/support defect from the runtime pass was fixed after this report. The Android
picker now uses `expo-document-picker` for the provider display name and MIME metadata, and the
support matrix accepts a known MIME type when an extensionless provider name would otherwise be
refused. The real PDF is now classified `supported`; the test-only lifecycle harness used the real
product `supportStatus` (no wrapper) and again left the 6,487-byte buffer zeroed after success,
forced failure and cancellation. No production engine is wired, so Outcome 4.7 remains **Partial**.
See the [fix report](2026-12-07-android-saf-fix-report.md) and
[fix evidence](../evidence/2026-12-07-android-saf-fix/README.md).
