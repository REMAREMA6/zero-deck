# Task 2.7 Remediation Plan and Investigation Follow-up

**Date:** 2026-12-01  
**Branch:** `ci/task-2-7/non-android-investigation`  
**Scope:** Task 2.7 (preserved SCR-02–SCR-09 interface integration and cross-platform verification), with separately identified downstream product-capability gaps.

## Scope correction

Task 2.7 is the integration of the preserved owner-supplied Dashboard, File Selection, Scan Progress, File Result, Website/Link Input, Link Result, Quarantine List and Quarantine Details screens into Web and Android. It requires truthful service/domain states instead of sample data, fake progress or demo actions, and evidence that the integrated screens preserve the source design and behave correctly.

The following are **not Task 2.7 implementation defects by themselves**; they are downstream capability outcomes and remain separately gated:
- Local file-engine safety, format/resource support and support-matrix evidence: outcomes 4.5–4.7.
- Device-local quarantine feasibility, key/retention decisions and implementation: outcomes 5.1–5.8.
- Production URL provider selection, configuration and dispatch: outcomes 6.5–6.8.

Task 2.7 must continue to show truthful unavailable states until those downstream outcomes are implemented and approved. Do not add a production malware engine, live reputation provider, quarantine storage, cryptographic design, retention value or vendor choice as part of this remediation.

## Evidence-backed findings

1. The final preserved-APK Maestro investigation selected a 129-byte `text/plain` fixture, but analysis was not performed because no approved local engine is configured.
2. The same run showed quarantine unavailable, zero quarantined items and no item details; no file was moved or isolated.
3. The same run submitted `https://example.invalid` through the consent flow and received an unavailable result because no production reputation provider is configured; no page was opened or crawled.
4. The native picker displayed either the original fixture filename or an opaque `msf:1000000017` name in different runs. The evidence does not establish the cause.
5. The portrait Quarantine Details screenshot showed a very narrow content area. Source inspection identifies a fixed 280px sidebar rendered at every width while the component's compact breakpoint only changes the help-bar wrapping. On a phone viewport this leaves insufficient width for the main content.
6. The preserved APKs are from workflow run `46494749055`; the test-only Maestro workflow verifies their SHA-256 values and contains no Expo prebuild, Gradle or APK compilation step.

## Remediation sequence

### Task 2.7 work

1. **Responsive Quarantine Details layout:** adapt the existing component's compact layout so the fixed desktop sidebar does not consume phone-width content; preserve the existing desktop sidebar and original screen hierarchy. Add a regression test for phone and desktop layout behaviour.
2. **Native picker display-name handling:** trace the Android document-picker URI/display-name contract. Preserve the opaque provider identifier separately from a user-facing display name; show only metadata actually returned by the platform. Do not infer a friendly filename from a URI or fabricate one.
3. **Authenticated native screen-flow evidence:** extend the test-only Maestro workflow only where the existing APK can demonstrate the behaviour. Clearly label any requirement that cannot be tested against the preserved APK because it requires a newly compiled app.
4. **Responsive and interaction evidence:** exercise the affected shared screen at phone, tablet and desktop widths; collect screenshots, UI hierarchy, test reports and exact workflow/artifact links.
5. **Update Developer tracker and Task 2.7 report:** mark only criteria supported by source, tests and runtime evidence; retain unresolved native/authenticated limitations.

### Downstream capability work (not silently folded into Task 2.7)

6. **Safe file-test corpus:** use generated benign fixtures for type/size/metadata/error-path tests and the harmless EICAR anti-malware test string only for verifying test-signature plumbing. Do not fetch or execute live malware. Do not upload user files, contact live malware feeds, or claim real-world detection accuracy from EICAR.
7. **Analysis engine:** continue outcomes 4.5–4.7 only after supported formats, resource budgets, isolation requirements, lawful labelled corpus and an owner-approved isolated lab are established. Engine/vendor selection remains owner-gated.
8. **Quarantine:** continue outcomes 5.1–5.8 only after platform feasibility and owner-approved key, integrity, retention and capacity decisions exist. Until then keep operations unavailable and source files untouched.
9. **URL provider:** continue outcomes 6.5–6.8 only after provider terms, privacy/data-processing, geography, quotas, spend ceiling and owner approval are documented. Keep live provider dispatch disabled until then.

## Verification and build constraints

- Do not run Expo prebuild, Gradle, Android APK compilation or any workflow that produces a new APK.
- Reuse the preserved APK artifact from run `46494749055` for Maestro runtime probes; verify its recorded SHA-256 hashes before installation.
- Run a dedicated CI verification workflow containing dependency installation, formatting, type checks, unit tests and PostgreSQL integration tests, but no `pnpm build`, Expo export, Gradle or APK build step.
- A preserved APK cannot contain source changes made after it was built. Therefore Maestro on that APK is valid for unchanged runtime paths and regression baselines, but cannot prove a new native source fix. Use source-level/unit/UI evidence for the changed code and explicitly record the native runtime verification limitation rather than rebuilding.
- Do not download, unpack or execute live malware. Test fixtures must be harmless, generated or standard anti-malware test strings, and run only in isolated CI/test storage.
- Keep all file bytes local to the analysis adapter; do not send file contents to the API or third-party services.
- Each implementation slice must have its own test/evidence checkpoint and tracker update. Do not mark a capability implemented based only on a green workflow.

## Execution constraints and current environment

The requested Codespace resume is not available through the connected GitHub actions in this session: the available GitHub connection exposes repository/workflow operations but no Codespaces start/resume operation or Codespace terminal. Do not claim the Codespace has been resumed. Repository and CI work can proceed through the connected GitHub workflow path; Codespace runtime work requires an available Codespaces control/terminal connection.

## First implementation slice

Start with the Quarantine Details compact-layout defect because the source-level cause is identifiable and the fix does not require selecting a malware engine, provider or quarantine storage policy. Add a regression test and verify the source-level behaviour in CI without producing an APK. Then proceed to the next dependency-ready Task 2.7 slice.
