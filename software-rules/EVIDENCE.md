# ZeroDeck Software Rules — Evidence and Provenance Register

**Maturity:** Draft  
**Evidence location rule:** Raw RE evidence remains in `re/zerodek-product-re/2026-11-27/`. This deliverable links to it and does not duplicate it.

## Evidence classes

| Class | Meaning in this deliverable |
|---|---|
| Owner-declared | Explicit owner decision; defines intended scope/policy, not runtime enforcement. |
| Product-material | Supplied product decision/material; supports only the content actually documented. |
| Source-derived prior art | Inspected source implementation; describes that source, not ZeroDeck. |
| Platform/provider contract | Official documentation; defines a platform/provider contract or constraint, not ZeroDeck implementation. |
| Runtime-observed (ZeroDeck) | No deployed ZeroDeck runtime evidence currently exists. |
| Runtime-observed (reference project) | Directly observed behaviour in an upstream CI execution of a pinned prior-art project; applies only to that project and run. |
| Unknown | Not established; cannot be treated as false, absent, safe, or not applicable. |

## Primary ZeroDeck decision and product-material records

| Evidence ID | Artifact | Immutable revision / blob | Use |
|---|---|---|---|
| EVD-SRC-PRODUCT-001 | `lordwhitefire/Zerodek/upload/android_security_scanner_product_decisions.txt` | Commit `86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`; blob `c0b247ab3ba990890f5ebce2e161fed08fc801f3` | Working-draft product material for file scanning, quarantine, privacy, link checking, proposed retention, and unresolved design choices. Preserve its draft/proposed/open labels. |

## Primary ZeroDeck decision records

| Evidence ID | Artifact | Immutable blob SHA | Use |
|---|---|---|---|
| EVD-ZD-SCOPE-001 | `re/zerodek-product-re/2026-11-27/MVP-SCOPE-DECISION.md` | `7666e50f29f47913724e1321f9edb006ed885283` | Owner-approved three-capability MVP, exclusions and IP future-candidate boundary. |
| EVD-ZD-PRO-001 | `re/zerodek-product-re/2026-11-27/PRO-GATED-LINK-CHECK-DECISION.md` | `8887085dfc323c3f304ef29a74bfecb1a361f751` | Pro entitlement and separate owner activation gate, no-call conditions, usage/budget-control requirement. |
| EVD-ZD-CAP-001 | `re/zerodek-product-re/2026-11-27/CAPABILITY-INVENTORY.md` | `fef4184fdf32ecf68fd5f2df76c8bc3f2f1e4695` | Evidence-backed capability workflows and provisional product-material requirements; traces back to the inspected scanner product-decision source. |
| EVD-ZD-MAP-001 | `re/zerodek-product-re/2026-11-27/CAPABILITY-FACET-MAPPING.md` | `436be0bd1348447f3888aa8a9ee5e1ec791ad144` | Seven MVP scenarios, 15-facet applicability and required-property questions. |
| EVD-ZD-P4-001 | `re/zerodek-product-re/2026-11-27/PHASE-4-SOURCE-RULE-EXTRACTION.md` | `7cc66f225f82a23a2b94bc53c3364c200f990f64` | Source-derived prior-art rules and official Android/Web Risk contracts with provenance. |
| EVD-ZD-P4-002 | `re/zerodek-product-re/2026-11-27/PHASE-4-15-FACET-COVERAGE-AUDIT.md` | `3b32ea7b60d90c30b1511a2e878a411cacc3a648` | 15-facet evidence/gap audit across the three MVP capabilities. |

## Prior-art evidence — not ZeroDeck requirements

| Evidence ID | Source and immutable revision | Inspected material | Permitted use |
|---|---|---|---|
| EVD-SRC-HYP-001 | MaintainTeam/Hypatia `c0f98977be935e58849726313635a2459cac3892` | MalwareScanner.kt, Database.kt, GPGDetachedSignatureVerifier.java; Phase 4 report records file blob SHAs and locations. | Prior-art hash scanning, Bloom membership, signature verification and failure semantics. No dependency adoption. |
| EVD-SRC-HYPDB-001 | MaintainTeam/HypatiaDatabases `3c35f52e1a847caed46d8e1ad34968bfa3c8b10a` | README, App.java, stable-generation workflow, Bloom-generation script. | Prior-art feed parsing, filtering, Bloom generation and publication. No feed redistribution or dependency approval. |
| EVD-DOC-ANDROID-001 | Android official storage documentation, accessed 2026-11-27 | Storage categories, scoped storage, SAF overview/control flow/client app. | Platform constraints for file access/quarantine design; does not establish ZeroDeck platform choice or behaviour. |
| EVD-DOC-KEYSTORE-001 | Android Keystore official documentation, accessed 2026-11-27 | Key non-exportability, hardware backing, usage authorizations and limitations. | Key-protection capability reference; does not select ZeroDeck encryption/key policy. |
| EVD-DOC-WEBRISK-001 | Google Web Risk official Lookup/REST/ThreatType/caching/pricing docs, accessed 2026-11-27 | Single-URL Lookup contract, threat types, response/expiry, cache guidance and price. | Provider contract/prior art only; no production provider procurement or runtime call. |

## Runtime evidence status

No runtime evidence from a deployed ZeroDeck build is available. The product reference repository is a mock-screen/source-material repository, not a verified running target. The machine-readable capture therefore contains no ZeroDeck runtime observations or runtime rules. It records declared scope and explicitly incomplete coverage.

### Reference-project runtime evidence (not ZeroDeck runtime)

| Evidence ID | Artifact | Execution provenance | Permitted use |
|---|---|---|---|
| EVD-RT-REF-001 | `re/zerodek-product-re/2026-11-27/PHASE-7-RUNTIME-OBSERVATION-MAP.md` | Exact-pinned upstream CI runs: Hypatia `26000483662` at `c0f98977be935e58849726313635a2459cac3892`; HypatiaDatabases `37898012266` at `3c35f52e1a847caed46d8e1ad34968bfa3c8b10a` and current failure `45974623484`; ClamAV `45055471772` at `cad7b18a3e6505195fe08db1412449a18fc9f012`. | Contextual reference-runtime observations only: generator feed counts and unsigned publication, ClamAV CVD/signature/callback tests, and bounded CI completion. Not ZeroDeck behaviour, not automatic product requirements, and not dependency approval. Raw logs and scenario/facet mapping remain in the RE workspace. |

The Phase 7 investigation did not execute ZeroDeck or transfer reference-project behaviour into the ZeroDeck capture. All seven ZeroDeck MVP scenarios have an evidence-or-skip disposition; none was run against a deployed ZeroDeck target. The capture's runtime-observation count remains zero by design.

## Provenance constraints

- Source-derived rules from Hypatia/HypatiaDatabases describe those pinned repositories only.
- Android and Google documentation are mutable public documents; access date and page/section provenance are recorded in the Phase 4 report, not a fabricated immutable commit.
- The Google Web Risk provider is not a selected production dependency.
- No real user file, URL, API key, malware sample, or ZeroDeck production environment was used in this synthesis.

## Additional renewed Phase 7 reference-runtime evidence (not ZeroDeck runtime)

| Evidence ID | Artifact | Execution provenance | Permitted use |
|---|---|---|---|
| EVD-RT-REF-002 | `re/zerodek-product-re/2026-11-27/PHASE-7-RENEWED-ACTIONS-RESULTS.md` and `PHASE-7-RUNTIME-OBSERVATION-MAP.md` renewed section | Investigation-initiated GitHub Actions runs at exact pinned revisions: Hypatia `46034540816` (`c0f98977be935e58849726313635a2459cac3892`); HypatiaDatabases `46034540816` (`3c35f52e1a847caed46d8e1ad34968bfa3c8b10a`); ClamAV `46029241394` (`cad7b18a3e6505195fe08db1412449a18fc9f012`). Workflow commits: `0234ea7b99d7c9db44f6fbba076df6de84a94b8a` and `31ea0904840ef0572641ec73052d7da8d0f42c2a`. | Contextual reference evidence only: Hypatia Android build/APK/lint (NO-SOURCE; pinned source tree contains no test source paths); HypatiaDatabases normal, malformed-input and exclusion fixture runs (Maven test sources absent); ClamAV CMake build and CTest 15/15 targets, 0 failed, with 416 Python tests passed and 2 skipped. HDB artifact `15216505853` SHA-256 `f903678afc226cb39e92383c65c4ddc917c932cd642595eb37df6c8c2b0d988e`; ClamAV artifact `15214502404` SHA-256 `861109e76bc61ddb4ff3f4e6baaadc3ad6d8158f985661e2a36f41f33b92c944`. No ZeroDeck runtime behaviour, automatic product requirement, or dependency approval. |

The renewed runs do not change the ZeroDeck runtime-observation count. Hypatia and HypatiaDatabases build/test outcomes and ClamAV's own test suite remain attributed to their pinned source projects. The follow-up HypatiaDatabases invalid-hash and exclusion branches were verified from the run's job log; the artifact currently retains the primary valid-fixture outputs.



## ZeroDeck implementation source and verification evidence — Outcome 4.7

| Evidence ID | Artifact | Immutable revision / blob | Use |
|---|---|---|---|
| EVD-SRC-ZD-001 | First-party ZeroDeck implementation source: `packages/domain/src/index.ts`, `packages/domain/src/index.test.ts`, `apps/web/lib/file-selection.ts`, `apps/android/src/file-selection.ts` | Commit `796ae2111e6853380a9da88675f5041cf90246b8`; source blob SHAs and exact locations are recorded in `capture.json`. | Source-derived ZPSR facts for local working-buffer ownership/clearing, generic engine-failure diagnostics, and the domain orchestrator's lack of browser-storage writes/network fetch. Not runtime evidence. |
| EVD-TEST-ZD-001 | [ZeroDeck Core CI run 47760081934](https://github.com/REMAREMA6/zero-deck/actions/runs/47760081934), artifact [16033494946](https://github.com/REMAREMA6/zero-deck/actions/runs/47760081934/artifacts/16033494946) | Head commit `796ae2111e6853380a9da88675f5041cf90246b8`; quality job `146432316541`. | Formatting, typecheck, unit-test, PostgreSQL integration-test and all-client/backend build evidence. Domain package: 46 tests passed. Supporting CI evidence only; not a deployed-product runtime observation. |


## Origin and ownership interpretation (2026-11-29)

The evidence register contains material produced for different purposes. Apply the following ownership classification when reading the records:

- **Reverse Engineering Agent:** Phase 4 source-code rules about the pinned Hypatia, HypatiaDatabases and `lordwhitefire/Zerodek` UI source; Phase 7 runtime/build/test evidence about pinned reference projects; and DOC-01..03 official documentation-derived constraints. None of these are ZeroDeck runtime observations.
- **Product Manager Agent:** `EVD-SRC-PRODUCT-001` points to a working-draft product-decision document used as product research/inference/planning input. It is not software source code and does not prove runtime behaviour. The 27 PM-FILE/PM-QUAR/PM-LINK entries retain their provisional/draft status.
- **Product Owner:** `EVD-ZD-SCOPE-001` and `EVD-ZD-PRO-001` support explicit owner decisions. They are not agent inference or software observations.
- **ZeroDeck implementation:** first-party source-derived records `ZD-SRC-FILE-001..003` were captured by the Developer Agent for Outcome 4.7 from the immutable source revision in `EVD-SRC-ZD-001`. CI test/build evidence is separately recorded as `EVD-TEST-ZD-001`; it is not a deployed-product runtime observation. ZeroDeck runtime rules remain uncaptured.

See [Origin, Ownership and Target Register](ORIGIN-AND-OWNERSHIP.md) and the [decision record](../developer-workspace/decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md).

Provenance rule: retain source details already present in the originating records. If a source was not specified, mark it unspecified. Do not invent or research a source merely to fill a gap during this classification work.


## ZeroDeck implementation source and verification evidence — Outcome 6.1

| Evidence ID | Artifact | Immutable revision / run | Use |
|---|---|---|---|
| EVD-SRC-ZD-URL-001 | First-party ZeroDeck website-check implementation source: shared SCR-06 screen, API URL-check service/routes, Fastify app logging path, API redaction and persistence tests, Web consent E2E test. | Commit `e245530d7014c9e5a4c73e82b840ce7461073abc`; exact paths are recorded in `capture.json`. | Source-derived facts for consent state/reset and API consent gate, URL-check logging and protected-work persistence boundaries. Not deployed-runtime evidence. |
| EVD-TEST-ZD-URL-001 | [ZeroDeck Core CI run 47983704312](https://github.com/REMAREMA6/zero-deck/actions/runs/47983704312) | Head commit `e245530d7014c9e5a4c73e82b840ce7461073abc`; quality job `147198881516`. | Formatting, typecheck, unit tests, PostgreSQL integration tests, all-client/backend build and Web Playwright E2E passed. Supporting CI/browser test evidence only; not a deployed-product runtime observation. |

Developer source-derived rules `ZD-SRC-LINK-001` and `ZD-SRC-LINK-002` reference these records and remain `unverified` in the capture. No ZeroDeck runtime rule is claimed. Native Android E2E remains a separate pending verification path.
