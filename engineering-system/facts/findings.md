# Findings — Manual Verification & UX Gaps

## F1 — 2.7 security-workspace verified manually (2026-12-04)
Owner installed the E2E APK and walked the full SCR-02–SCR-09 journey by hand.
All steps behaved correctly: dashboard → Scan file → pick fixture → analysis
unavailable / no scan started → analysis status / Not performed → quarantine list
(empty) → quarantine details unavailable → website-link check (Check unavailable /
no provider configured). The back button now returns Home (SafeAreaView fix).
**Basis for closing 2.7:** owner manual verification. The automated Maestro
security-workspace flow is still flaky on the Android SAF system file-picker
(DocumentsUI is stateful; "Downloads" is ambiguous) — test-infrastructure, not app.

## F2 — No navigation back-stack (UX gap, not a 2.7 failure)
Owner observation: the on-screen "Back to home" button always jumps Home (there is
no "previous screen" to return to), and the phone's hardware Back closes the app.
Root cause: the app holds a single current-screen value with no history/back-stack,
and does not intercept the Android hardware back event to step back through screens.
This is a design/UX decision to make (add a back-stack + hardware-back handling), not
a defect in the 2.7 acceptance sense. Recorded for the new way-of-working / product
decision pass. Status: Open (needs a product decision).