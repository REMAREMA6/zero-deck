# Brief — Android SAF filename/support defect fix

**Owner approval:** 2026-12-07, in answer to the runtime-verification report question
"Want me to fix the Android filename/support defect and re-run the Android flow?"

## What was asked

Fix the two runtime defects found during Outcome 4.7 verification:

1. Android shows the SAF document ID (`msf:1000000018`) instead of the selected PDF's
   display name.
2. The support matrix classifies the valid PDF `not_evaluated` because it checks only
   the file extension, and the Android adapter cannot recover when the provider name
   has no extension.

Then re-run the Android shipped flow with the real PDF and record fresh evidence.

## Done means

- The Android picker displays the provider display name, not the document ID.
- A real PDF selected from Android's Recent/MediaStore provider is classified
  `supported` by the product adapter.
- Extensionless names can use a known MIME type as a fallback; an explicit unknown
  extension stays fail-closed.
- Domain and Android adapter tests pass; typecheck/build pass.
- Android shipped-flow runtime evidence shows the real filename and still shows zero
  bytes read, zero storage writes and zero network requests.
- The test-only lifecycle harness can use the real product `supportStatus` instead of
  the prior `supported` wrapper.
- Outcome 4.7 remains **Partial** until a production analysis engine is wired; this
  fix does not invent or wire an engine.

## Out of scope

- Wiring `runLocalFileAnalysis` into the shipped UI.
- Changing the analysis result or adding a production engine.
- Reopening Outcome 4.6's Done decision; its runtime integration note is updated only
  to record the fix.
