# Software Rules — Origin, Ownership and Target Register

**Status:** Active provenance register  
**Decision:** [ZD-WF-DEC-2026-11-29-01](../developer-workspace/decisions/2026-11-29-software-rules-provenance-and-agent-ownership.md)  
**Purpose:** Make the creator, target, evidence type, source and intended use of every existing rule group explicit.

## 1. Two rule families; evidence class is a separate dimension

Use the Product Owner's explicit names from [ZD-WF-DEC-2026-11-29-05](../developer-workspace/decisions/2026-11-29-software-rules-classification-names.md):

1. **Reference Software Rules (RSR):** rules extracted from identified external/reference software, including open-source projects, and used as reference inputs when understanding, designing and building ZeroDeck. They describe the named reference target, not ZeroDeck.
2. **ZeroDeck Product Software Rules (ZPSR):** rules describing ZeroDeck itself. These include intended/declared product rules (PM proposals, requirements, Owner decisions/contracts, with authority and maturity preserved) and implemented product rules (supported by ZeroDeck's own source code or runtime evidence).

The existing **Runtime** and **Source Code** classifications are evidence/capture classes, not rule families:
- Runtime = observed by executing the named target.
- Source Code = extracted by inspecting the named target's source.
- Either class can apply to RSR or ZPSR, provided the named target is explicit.
- Official documentation-derived constraints, PM proposals and Owner declarations retain their own origin labels; do not mislabel them as Runtime or Source Code.

A rule discovered in reference software remains RSR even if ZeroDeck later adopts the idea. Record the adopted ZeroDeck product rule separately as ZPSR with its own authority, rationale and status. Intended/declared ZPSR is not proof of implemented behaviour.

## 2. Reference Software Rules (RSR) — Reverse Engineering Agent source-code rule groups

These records are extracted from inspected source code. Their target is the named reference project, not ZeroDeck.

| Rule IDs | Count | Reference target | Existing source/provenance | Classification |
|---|---:|---|---|---|
| `HYP-FILE-001..011` | 11 | MaintainTeam/Hypatia | Repository `https://github.com/MaintainTeam/Hypatia`, revision `c0f98977be935e58849726313635a2459cac3892`; inspected file paths, blob SHAs and code locations are in Phase 4 §2–3. | Reference Software Source Code Rules |
| `HYP-DB-001..010` | 10 | MaintainTeam/Hypatia | Same pinned repository/revision; `Database.kt` and `GPGDetachedSignatureVerifier.java` source locations are recorded in Phase 4. | Reference Software Source Code Rules |
| `HYP-GEN-001..010` | 10 | MaintainTeam/HypatiaDatabases | Repository `https://github.com/MaintainTeam/HypatiaDatabases`, revision `3c35f52e1a847caed46d8e1ad34968bfa3c8b10a`; README, `App.java`, workflow and script blob SHAs/locations are in Phase 4 §2–3. | Reference Software Source Code Rules |
| `UI-SRC-001..011` | 11 | `lordwhitefire/Zerodek` UI source in the owner's fork | Repository `https://github.com/lordwhitefire/Zerodek`, revision `86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`; inspected source paths and blob SHAs are listed in [UI source-derived rules](../re/zerodek-product-re/2026-11-27/UI-SOURCE-DERIVED-RULES.md). | Reference Software Source Code Rules |

**Important UI target distinction:** the `lordwhitefire/Zerodek` repository is a reference/fork containing product-intent UI source. The actual ZeroDeck product repository is `REMAREMA6/zero-deck`. UI-SRC rules describe the inspected reference UI source; they are not proof of ZeroDeck's runtime behaviour or a requirement to copy every implementation detail.

**Count:** 42 source-code-derived rule records are explicitly identified above (31 Hypatia/HypatiaDatabases and 11 UI source rules).

## 3. Reference Software Rules (RSR) — reference runtime/build/test evidence

These records report executions or test/build outcomes from reference projects. They are runtime evidence about those reference projects; they are not ZeroDeck runtime observations.

| Evidence IDs | Target | Existing source/provenance | Classification and limit |
|---|---|---|---|
| `RT-HYP-001`, `RT-HYP-002` | MaintainTeam/Hypatia | [Phase 7 runtime observation map](../re/zerodek-product-re/2026-11-27/PHASE-7-RUNTIME-OBSERVATION-MAP.md); pinned revision `c0f98977be935e58849726313635a2459cac3892`. | Reference-project build/CI evidence. Does not establish ZeroDeck runtime behaviour or detailed scanner behaviour beyond what the recorded logs support. |
| `RT-HDB-001..005` | MaintainTeam/HypatiaDatabases | Same Phase 7 map; pinned revision `3c35f52e1a847caed46d8e1ad34968bfa3c8b10a`. | Reference-project generator execution, feed/fixture processing, artifact generation/publication and failure evidence. |
| `RT-CLAM-001..003` | Cisco-Talos/ClamAV | Same Phase 7 map; pinned revision `cad7b18a3e6505195fe08db1412449a18fc9f012`. | Reference-project build/test and example-case evidence. Not ZeroDeck execution or a selected dependency. |

The authoritative details, run identifiers, workflow commits, test counts, skipped paths and limitations remain in the Phase 7 reports. Do not summarize a successful upstream build/test as proof of detection efficacy or ZeroDeck conformance.

## 4. Reference documentation-derived constraints (separate evidence origin)

These are not source-code rules and not runtime observations. They are constraints/contracts extracted from official documentation.

| IDs | Document/target | Source already recorded | Classification |
|---|---|---|---|
| `DOC-01`; rule IDs `AND-STO-001..005`, `AND-SAF-001..006` | Android storage and Storage Access Framework | Official pages `https://developer.android.com/training/data-storage` and `https://developer.android.com/guide/topics/providers/document-provider`; accessed 2026-11-27; sections listed in Phase 4 §2 and rule locations in §4. | Reference Documentation-Derived Constraints (11 extracted rules) |
| `DOC-02`; rule IDs `AND-KEY-001..005` | Android Keystore | Official page `https://developer.android.com/privacy-and-security/keystore`; accessed 2026-11-27; sections listed in Phase 4 §2 and rule locations in §4. | Reference Documentation-Derived Constraints (5 extracted rules) |
| `DOC-03`; rule IDs `WR-API-001..012` | Google Web Risk Lookup API | Official Lookup, REST, ThreatType, caching and pricing pages; URLs and access date 2026-11-27 listed in Phase 4 §2 and rule locations in §5. | Reference Documentation-Derived Constraints (12 extracted rules) |

These records constrain or inform possible designs. They do not establish which platform/provider ZeroDeck has selected or what ZeroDeck currently implements. **Count:** 28 documentation-derived rule records are explicitly identified here (16 Android storage/SAF/Keystore constraints and 12 Web Risk API contract rules).

## 5. ZeroDeck Product Software Rules (ZPSR) — Product Manager intended/declared material

The following 27 statements were produced as Product Manager Agent product material. They are product research, synthesis, inference and workflow planning, not rules extracted from a software runtime or software source code.

| Rule IDs | Count | Intended product area | Existing source | Classification |
|---|---:|---|---|---|
| `PM-FILE-001..008` | 8 | Manual file analysis | `lordwhitefire/Zerodek/upload/android_security_scanner_product_decisions.txt`, revision `86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`, blob `c0b247ab3ba990890f5ebce2e161fed08fc801f3`; source is labelled working draft. | Product Manager Agent inferred/planned product material |
| `PM-QUAR-001..013` | 13 | Quarantine and file disposition | Same working-draft product-decision document. | Product Manager Agent inferred/planned product material |
| `PM-LINK-001..006` | 6 | Website/link checking | Same working-draft product-decision document. | Product Manager Agent inferred/planned product material |

Preserve the maturity/status of every statement. Some entries are explicitly proposed, planned, open, or unresolved. The presence of a rule ID does not mean the Product Owner approved it. The source is product material, not software evidence. This register does not add any source beyond the one already specified in the original file.

## 6. ZeroDeck Product Software Rules (ZPSR) — Product Owner declared product decisions

These are owner decisions, not rules extracted by either agent.

| IDs | Count | Existing source | Classification |
|---|---:|---|---|
| `ZD-OWNER-001..006` | 6 | [Owner-declared rules](OWNER-RULES.md), with decision references to `ZD-SCOPE-001` and `ZD-DEC-2026-11-27-02`. | Product Owner decisions / declared product contracts |
| `ZD-LINK-OWNER-001..005` | 5 | Phase 4 §5.3 and [Pro-gated link-check decision](../re/zerodek-product-re/2026-11-27/PRO-GATED-LINK-CHECK-DECISION.md). | Product Owner decisions / declared product intent |

These owner rules are intentionally separate from the Product Manager Agent's 27 product-material statements and from reference-software evidence.

## 7. ZeroDeck Product Software Rules (ZPSR) — implemented product rules

The following categories describe the actual `REMAREMA6/zero-deck` product and retain separate evidence classes:

| Category | Producer | Required target/evidence | Current state |
|---|---|---|---|
| ZeroDeck Runtime Rules | Reverse Engineering Agent | Actual ZeroDeck build/version, environment, scenario, execution, observation and supporting evidence. | No ZeroDeck runtime rules captured; CI unit tests are not scenario-level product runtime observations. |
| ZeroDeck Source Code Rules | Developer Agent for implementation-source capture; Reverse Engineering Agent for independent source/runtime investigation | ZeroDeck repository revision, source file, code location and supporting evidence. | Three source-derived ZPSR records, `ZD-SRC-FILE-001..003`, captured for MVP-01 Outcome 4.7 at commit `796ae2111e6853380a9da88675f5041cf90246b8`; see `EVD-SRC-ZD-001`. |

The three source-derived rules cover the local analysis working-buffer lifecycle, generic failure diagnostics, and the absence of browser-storage writes/network fetch within `runLocalFileAnalysis`. They describe inspected source paths and their test coverage, not every application module or a deployed runtime. These implemented-product records must not be populated with Hypatia, HypatiaDatabases, ClamAV, the UI reference fork or platform/provider documentation. PM proposals and Owner declarations remain in the intended/declared ZPSR group above.

## 8. Machine-readable capture boundary

The current `software-rules/capture.json` has:
- 7 investigation scenarios;
- 0 executions;
- 0 observations;
- 0 `runtimeRules`;
- 3 `sourceRules`;
- 3 declared contracts;
- 16 evidence records;
- 15 facet coverage records.

The empty runtime-rule collection means no scenario-level rules about ZeroDeck's own runtime have been captured. The three sourceRules are first-party implementation-source findings for Outcome 4.7; they do **not** establish deployment or whole-product runtime behaviour.

The current machine capture must not be populated by relabelling reference-project or Product Manager material as ZeroDeck rules. Preserve its governing schema and the evidence distinctions it already models.

## 9. Provenance rules for future records

For every future record, capture where applicable:
- unique rule/evidence ID;
- producing agent or decision owner;
- rule category and evidence class;
- target software/product/document;
- source repository/document URL;
- immutable repository revision and blob SHA, or document access date and section;
- file path and code line/symbol, or runtime scenario/execution/observation locator;
- exact statement supported by the evidence;
- limitations, uncertainty and inference status;
- whether the statement is merely reference knowledge, a proposed ZeroDeck requirement, an owner-approved contract, or an observed ZeroDeck implementation fact.

If the source was not supplied or cannot be identified from the existing record, say so. Do not invent or research a replacement source during provenance cleanup.


## 10. Other investigated references and non-selected candidates

The following names are present in the existing Phase 3 prior-art register and/or the current 4.3 evaluation report. This list is an index of investigated or evaluated references, not a claim that source-code rules were extracted from every item.

| Reference | Existing repository record | Treatment in the current rule inventory |
|---|---|---|
| Google Safe Browsing API v4 | Phase 3 prior-art register, SRC-03 | API/documentation reference and commercial-use restriction; no source-code rule group listed. |
| Google Web Risk Lookup API | Phase 3 register, SRC-04; Phase 4 DOC-03 | Documentation-derived provider contract; no source-code extraction. |
| `muety/safe-browse-url-lookup` | Phase 3 register, SRC-05; pinned revision is recorded in its research source links | Wrapper/reference only; no extracted rule group listed. |
| Cisco-Talos/ClamAV | Phase 3 register, SRC-06; Phase 7 runtime map; 4.3 evaluation report | Reference engine and runtime/build/test evidence; no Phase 4 source-code rule group listed. |
| URLhaus / abuse.ch | Phase 3 prior-art register | Threat-intelligence source/terms investigation; no software rule group listed. |
| LibreAV | Phase 3 prior-art register | Non-selected candidate; no rule group listed. |
| YARA | Phase 3 prior-art register | Non-selected candidate; no rule group listed. |
| Quark | Phase 3 prior-art register | Non-selected candidate; no rule group listed. |
| Androguard | Phase 3 prior-art register | Non-selected candidate; no rule group listed. |
| MobSF | Phase 3 prior-art register | Non-selected candidate; no rule group listed. |
| YARA-X | 4.3 engine/threat-intelligence evaluation report | Evaluated candidate; no Reverse Engineering Agent source-code rule group is listed in the Phase 4 extraction. |
| Google Play Protect / Play Integrity | 4.3 engine/threat-intelligence evaluation report | Evaluated platform capability; no source-code rule group listed. |
| MalwareBazaar | 4.3 engine/threat-intelligence evaluation report | Threat-intelligence source evaluation; no source-code rule group listed. |
| ThreatFox | 4.3 engine/threat-intelligence evaluation report and Phase 7 HypatiaDatabases feed evidence | Threat-intelligence feed/reference evidence; not a ZeroDeck rule source. |
| VirusTotal | 4.3 engine/threat-intelligence evaluation report | Service/terms evaluation; no source-code rule group listed. |
| ClamAV CVD | 4.3 engine/threat-intelligence evaluation report and Phase 7 reference evidence | Signature database/update evidence associated with ClamAV; not a ZeroDeck rule group. |

The Phase 3 register also identifies the Android storage, Storage Access Framework and Keystore documentation as the selected prior-art basis for quarantine/platform constraints; these are catalogued separately as DOC-01 and DOC-02.

**Boundary:** where the existing repository records a candidate but no extracted rule group, this register deliberately leaves it as a candidate/reference only. It does not imply that a source was inspected more deeply than the existing reports say, and it does not create new rules or provenance.


**Owner-rule overlap note:** `ZD-OWNER-001..006` in `OWNER-RULES.md` and `ZD-LINK-OWNER-001..005` in the Phase 4 extraction are two existing representations of owner-declared decisions. Their coverage overlaps; do not add their counts together or interpret the second set as five additional independent owner approvals. The owner-decision records remain authoritative.

## 11. Purpose classification and cross-agent consultation

**Owner decision:** [ZD-WF-DEC-2026-11-29-04](../developer-workspace/decisions/2026-11-29-software-rules-governance-and-agent-consideration.md).

Every record must be understood through two independent questions:

- **What does this describe?** Rules of the target software (source/runtime behaviour of a named reference or of ZeroDeck itself), or construction-context rules (decisions, requirements, constraints, proposals and engineering context used to build ZeroDeck).
- **What is its authority and maturity?** Reference evidence, documentation-derived constraint, PM inference/proposal, Product Owner decision, Architect decision/proposal, Developer implementation decision, or another explicitly identified class.

The purpose classification does not replace the existing provenance/evidence classes. For example, a Reverse Engineering source-code rule about Hypatia is a target-software rule for Hypatia and reference knowledge for ZeroDeck construction; a PM proposal is construction-context material, not evidence of actual ZeroDeck behaviour; a ZeroDeck source/runtime rule, once captured, describes ZeroDeck itself.

The Reverse Engineering Agent, Product Manager Agent, OpenSpec Architect Agent and Developer Agent must all consult the full Software Rules collection before relevant work, regardless of authorship. They must consider applicable rules, not blindly treat them as unquestionable law. If a rule appears wrong, unsuitable, outdated or conflicting, the agent must present the evidence, impact and alternatives to the Product Owner for discussion. No agent may silently ignore or unilaterally override it. Owner-authorized changes must be recorded as new/superseding decisions with history preserved.
