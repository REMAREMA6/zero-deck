# Problems found: ZeroDeck

ISO 9241-210:2010, 6.5.

- Method: inspection, not user testing.
- Who checked: Claude, in headless Chromium at 320, 390 and 1440 px, with axe-core 4.14.1; Tab key through each screen.
- Rules: requirements.md, Nielsen's heuristics, WCAG 2.2 A and AA.
- Severity: Nielsen 0 to 4. One evaluator, so provisional.

| No. | Where | Problem | Rule | Sev. | Fix | Checked again |
|---|---|---|---|---|---|---|
| 1 | File picker | Recent, Documents, Images and Downloads tabs never listed anything | R2 | 3 | Removed | Yes |
| 2 | Link result | "Open link" button only said it was disabled | R2 | 3 | Removed | Yes |
| 3 | Link result | Every answer, including "no known match", looked like a red alarm | Nielsen 1 | 3 | Colour and icon follow the answer; nothing is green | Code and browser tests |
| 4 | Link result, file result | Green shield beside "request denied" and "not quarantined" | R1 | 3 | Removed or made neutral | Yes |
| 5 | Workspace | Grey and blue text below 4.5:1 | R3 | 3 | Darker colours | Yes |
| 6 | All pages | Several controls smaller than 24 px, or 48 dp on Android | R4 | 3 | Enlarged | Web yes; Android by emulator run |
| 7 | Link check | 40 by 20 consent switch | R4 | 2 | Full-width tick box | Yes |
| 8 | Link check | "Approved reputation provider", "eligibility gates", "dispatched" | R8 | 2 | Plain words; names Cloudflare and what is sent | Yes |
| 9 | File result | The same sentence four times | Nielsen 8 | 2 | Said once or twice | Yes |
| 10 | Workspace | Called "Security Scanner" while the rest is ZeroDeck | R9 | 2 | ZeroDeck | Yes |
| 11 | All pages | Same page title everywhere; workspace had no headings | R5 | 2 | Titles and headings | Yes |
| 12 | Logo link | Spoken name differed from the shown name | WCAG 2.5.3 | 2 | Fixed | Yes |
| 13 | Account | Sign out was the main button; "Rotate session credential" | R8, Nielsen 5 | 2 | Workspace is the main button; "Refresh this sign-in" | Yes |
| 14 | Scan progress | PDF icon for every file | Nielsen 2 | 1 | Plain file icon | Code |
| 15 | Top bar | Arrow beside Account promised a menu | Nielsen 4 | 1 | Removed | Yes |
| 16 | Register | Password rule shown below the button | GOV.UK hint text | 1 | Above the button | Yes |

## Still open
| Where | Problem | Sev. |
|---|---|---|
| File picker, link check | Buttons are disabled until ready; GOV.UK advises against this | 1 |
| Web inline links | 24 px high: meets WCAG AA, below Apple's 44 pt advice | 1 |
| Workspace screens | axe-core reports no level-one heading although an h1 is on each; not looked into further | 1 |

## Not checked
- Real users. **The design is not accepted.**
- Screen readers (TalkBack, VoiceOver, NVDA), 200% text resize, text spacing, and a real phone.
- Android screens were checked in code and by the emulator run, not measured.
- Verify, recover and owner flows with real email, which is not configured.
