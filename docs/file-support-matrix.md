# ZeroDeck File Support Matrix (MVP-01, Outcome 4.6)

**Status:** Active MVP baseline. Owner-approved suggestion (2026-12-04).
**Follow-up (2026-12-07):** Android provider display-name handling and the extensionless
MIME fallback described below were added after the 4.7 runtime verification.
**Scope:** Which files the product accepts for **local analysis**. This is eligibility
only — it is **not** a safety verdict. No analysis engine is selected yet, so an
accepted file still yields "could not decide", never "clean".

## Accepted file types (MVP)

| Category  | Extensions                                  |
| --------- | ------------------------------------------- |
| Documents | `pdf`, `docx`, `xlsx`, `pptx`, `txt`, `csv` |
| Images    | `png`, `jpg`, `jpeg`, `gif`, `webp`         |
| Archives  | `zip`                                       |

Everything else is **not accepted** in MVP and reports `not_evaluated` ("could not
decide"). It is refused (fail-closed) and is never treated as clean.

## Extensionless names and MIME fallback

Android content providers can return a **document id** (for example
`msf:1000000018`) instead of a user-visible filename. The Android picker now asks
the provider for its display name and uses that name in the UI. As a safety net,
when a selected name has **no extension**, the matrix accepts a known MIME type
reported by the provider for one of the accepted types above.

- The extension remains authoritative when one is present.
- An explicit unknown extension (for example `.exe`) stays `not_evaluated`, even
  if the provider reports a supported MIME type.
- An extensionless name with an unknown MIME type stays `not_evaluated`.
- MIME matching is case-insensitive and ignores parameters such as `; charset=...`.

The extension-to-MIME map is in `packages/domain/src/support-matrix.ts`.

Deferred to a later release (not accepted now): RTF, legacy Office (doc/xls/ppt),
other archives (rar, 7z, tar, gz), audio/video, and executables/scripts
(exe, apk, msi, dmg, js, vbs, ps1).

## Size limit

- **Maximum accepted size: 25 MB** (`MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024`).
- A file over the limit is `unsupported` (explicitly refused).

## Platform targets

- **Android:** Android 10+ (API 29+).
- **Web:** latest two versions of Chrome, Edge, Firefox, Safari (desktop + mobile).
- Web quarantine stays off except where a browser's storage/encryption is proven.

## Engine / data freshness

- **Engine: not selected.** Detection outcome is `could_not_decide`.
- **Data freshness:** N/A until an engine and feed are chosen (4.3 was evidence only).

## Behaviour (fail-closed)

| Situation                                 | supportStatus   | Result                                                        |
| ----------------------------------------- | --------------- | ------------------------------------------------------------- |
| Accepted type, ≤ 25 MB                    | `supported`     | Eligible for analysis (engine still returns could_not_decide) |
| No extension, accepted MIME type, ≤ 25 MB | `supported`     | Eligible; provider display name may be unavailable            |
| Over 25 MB                                | `unsupported`   | Refused                                                       |
| Any other type                            | `not_evaluated` | Refused; never "clean"                                        |

## Source of truth

`packages/domain/src/support-matrix.ts` — `evaluateFileSupport()`, used by both the
Web (`apps/web/lib/file-selection.ts`) and Android
(`apps/android/src/file-selection.ts`) adapters. Tests:
`packages/domain/src/support-matrix.test.ts`.
