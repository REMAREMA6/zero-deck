# MVP-01 — Engine and Threat-Intelligence Evaluation (Architect Outcome 4.3)

**Evaluation date:** 2026-11-29  
**Branch:** main  
**Status:** Evidence review recorded; empirical detection/resource benchmark and owner selection approval remain outstanding.  
**Decision:** No production engine, rule pack, threat-intelligence source or external service is selected or enabled.

## 1. Scope and authority

Architect outcome 4.3 requires an evidence-led evaluation of detection quality, licensing/redistribution, update trust, privacy, supported platforms, resource use and cost. Owner approval is required before selecting a production engine/source.

This evaluation preserves the product boundary:
- MVP-01 is manual file security analysis on Web and Android.
- File bytes remain on-device by default. No sample was uploaded, no live provider/feed API was called, and no malware was executed for this review.
- The four canonical outcomes remain distinct: confirmed threat, suspicious, no known threat found, and could not decide.
- A no-match is not proof that a file is safe.
- No file formats, resource budgets, detection thresholds, freshness targets, commercial terms or platform support claims are invented.
- The manual-file-analysis contract remains a draft except for the owner-approved scope and explicit owner decisions. The product handoff and software-rules/OPEN-PROPERTIES.md leave engine, threat-intelligence, format, threshold, freshness, resource and cost choices open.

**Relevant ZeroDeck sources**
- openspec/changes/core-product-architecture/tasks.md — outcome 4.3.
- product-management/2026-11-28/40-ARCHITECTURE-HANDOFF.md — local-by-default boundary and owner-approval rule.
- product-management/product-rules/contracts/MANUAL-FILE-ANALYSIS.md — four-outcome semantics, unknown detection criteria and platform boundary; draft/authority labels retained.
- software-rules/OPEN-PROPERTIES.md — unresolved engine, source licensing, update trust, thresholds, supported formats and resource limits.
- packages/domain/src/index.ts and packages/domain/src/index.test.ts — current engine port, canonical mapping and deterministic fake-engine tests.
- re/zerodek-product-re/2026-11-27/PHASE-7-AVAILABLE-RUNTIME-EVIDENCE.md and PHASE-7-CLOSEOUT-AUDIT.md — prior-art runtime evidence and explicit limitations.

## 2. Executive findings

1. **ClamAV is a credible desktop/local scanning candidate for a controlled proof of concept, not an approved product choice.** It has a signature-driven engine, broad documented file/container parsing, signed official CVD databases and an updater. Its GPLv2 licensing creates a material redistribution/linking review: ClamAV's own libclamav documentation says closed-source commercial software may not link against it. Its official tested-platform list does not establish Android or browser support.
2. **YARA-X is a promising permissively licensed pattern-matching component, not a complete antivirus engine or threat feed.** Its BSD 3-Clause license is comparatively simple for redistribution. It requires a separately governed, licensed and maintained rule corpus. Official binary support is documented for Linux/macOS/Windows; Android and browser-WASM production readiness for ZeroDeck is not established.
3. **Hypatia is useful Android prior art, not a drop-in ZeroDeck engine.** Its design uses ClamAV-style hash/signature databases and Bloom filters. Maintainer-published resource claims are not independent benchmarks. The app is AGPL-3.0-or-later and its reference workflow has broader device-wide permissions than ZeroDeck's user-selected-file boundary. The separate database pipeline has feed licensing and signing dependencies; ZeroDeck's Phase 7 evidence recorded an HTTP 410 failure at ThreatFox in a November 27, 2026 run.
4. **MalwareBazaar and ThreatFox are candidate intelligence sources only under reviewed commercial terms and explicit data-flow controls.** Their community APIs are described as fair-use/free, while commercial or for-profit use may require the enhanced paid API. Both require API keys. ThreatFox expires IOCs older than six months. No price quote or SLA has been established.
5. **VirusTotal's public API is unsuitable for integration into a commercial product.** Its official terms prohibit public API use in commercial products/services. Commercial/private API access requires a separate premium agreement and quote. File upload would also introduce cloud disclosure incompatible with the default local-only path unless separately approved.
6. **No source currently has ZeroDeck-specific detection-quality or resource evidence.** An older academic Linux study reported a 97.9% ClamAV detection rate in its particular test setup, but that result is dated and not transferable to ZeroDeck's current file types, platform or threat mix. The reference ClamAV CI run proves upstream build/tests, not detection effectiveness.
7. **Outcome 4.3 is Partial.** The comparison and evidence gaps are recorded; production selection is intentionally withheld. A safe, reproducible corpus/device benchmark and owner decision are required before selecting or shipping an engine/source.

## 3. Engine comparison

| Candidate | Detection model and evidence | License / redistribution | Update trust | Web / Android fit | Resource and cost evidence | Evaluation |
|---|---|---|---|---|---|---|
| **ClamAV / libclamav** | Signature-based antivirus engine with archive/container and executable/document parsing. Official docs caution that not every evolving/packed variant can be unpacked. RHUL 2021 technical report measured 97.9% average detection in its own Linux sample/test configuration; it did not reach 100%. ZeroDeck has no corpus benchmark. | GPLv2. libclamav docs explicitly state closed-source commercial software may not link against the library. Redistribution, process-boundary options and obligations require qualified legal review before integration. | Official CVD databases are digitally signed; FreshClam retrieves and updates them. This is a positive documented property, but ZeroDeck still needs trust-root pinning, rollback/freshness policy, update failure handling and reproducible update tests. | Official regularly tested platform list covers desktop Linux, Windows and macOS. No official Android or browser/Web support is established by that list. Android NDK/ABI integration and browser WASM feasibility are unverified. | No ZeroDeck measurements for cold start, scan latency, CPU, peak memory, battery, database size/download or update cost. Software license has no purchase fee; integration, legal review, distribution, maintenance and support costs are unknown. | **Advance to isolated feasibility/benchmark only.** Strongest conventional AV candidate in this review; GPLv2 and platform gaps are major gates. |
| **YARA-X** | Rust rewrite of YARA: compiles analyst-authored text/hex/regex/format rules and scans bytes/files. It is a pattern/rule engine, not a turnkey antivirus product, verdict-calibrated malware engine or threat-intelligence feed. No independent ZeroDeck detection benchmark exists. | BSD 3-Clause; source/binary redistribution is permitted subject to preserving notices/disclaimer and non-endorsement clause. Review bundled rules separately: engine license does not license rule content. | No vendor-maintained universal malware signature set is established by the engine itself. ZeroDeck would own rule-source selection, provenance, review, signing, versioning, rollback, freshness and emergency revocation. | Official prebuilt CLI binaries are documented for Linux/macOS/Windows. Rust/C/C++/Go/Python APIs exist. The upstream repository contains a JS/WASM component, but production browser support, memory constraints and Expo/Android native integration are unverified. | Scanner API exposes timeout and maximum scan-size controls; some timeout overruns are possible and memory mapping can be unsafe if another process truncates a file. No ZeroDeck measurements for latency, memory, CPU, battery, WASM bundle size or rule-set size. No license purchase fee; rule authoring, curation, review, build and distribution costs are unmeasured. | **Advance to isolated feasibility/benchmark only as a detection component.** Best licensing posture, but requires a separately approved rule corpus and cannot be represented as a full AV engine alone. |
| **Hypatia Android reference** | Android scanner using ClamAV-style signature databases/Bloom filters. Its own project documentation claims small-/large-file timings and memory use; these are maintainer claims, not independently reproduced ZeroDeck results. Existing Phase 7 review found upstream CI build/test evidence, not controlled scan efficacy or device performance for ZeroDeck. | AGPL-3.0-or-later for the app; database generator is AGPL-3.0-or-later. Bundled feed/signature materials have multiple distinct licenses and must be reviewed individually. | Reference database flow aggregates third-party feeds, generates Bloom filters and uses a separate signing/publishing stage. Phase 7 did not verify the separate signing stage. A November 27, 2026 upstream generation workflow failed when ThreatFox returned HTTP 410. | Android-only reference. It requests broad storage/app visibility and background/realtime permissions for its own feature set; these do not fit ZeroDeck's explicit selected-file-only MVP without substantial redesign. No Web engine. | Maintainer claims default databases under 120 MB; extended databases may need 8 GB RAM and can be unstable. These claims are not a ZeroDeck benchmark. No confirmed operational/feed distribution cost or support commitment. | **Reference architecture only; do not adopt the app or feed pipeline as-is.** AGPL, broad permission model, multi-source licensing and feed reliability are unresolved. |
| **Google Play Protect / Play Integrity** | Play Integrity can report device/app integrity and a Play Protect verdict about potentially harmful apps on the device. It is not documented as an API for scanning an arbitrary user-selected document/file byte stream. | Google service terms and eligibility apply; no engine redistribution is involved. | Google operates its own service/update lifecycle; ZeroDeck does not control its detection corpus or update policy. | Android ecosystem only; not a Web equivalent and not a selected-file scanner API. | No applicable per-file scan latency/resource/cost comparison for MVP-01. | **Not a candidate engine for selected-file scanning.** Potentially relevant to app/device trust only, outside this outcome. |

### Evidence quality notes

- ClamAV's RHUL study is a 2021 MSc technical report using a particular Linux desktop corpus. Its 97.9% figure is a historical, setup-specific observation, not a current product claim, guarantee or acceptance threshold.
- ClamAV upstream CI evidence in the ZeroDeck Phase 7 runtime report records a successful pinned upstream build/test run, including 17/17 Ubuntu CTest tests. Those tests do not establish detection quality, Android support or ZeroDeck resource performance.
- Hypatia's speed/memory statements originate in its own README. Treat them as maintainer claims pending independent reproduction.
- No malware samples were executed or uploaded in this evaluation. No score, false-positive rate, false-negative rate, confidence threshold or coverage percentage is asserted for ZeroDeck.

## 4. Threat-intelligence source comparison

| Source | Available data / integration shape | License, terms and cost | Trust/freshness | Privacy and fit | Evaluation |
|---|---|---|---|---|---|
| **ClamAV official CVD** | Signed ClamAV signature databases used by the engine; FreshClam performs downloads/updates. | Engine and signature redistribution obligations must be reviewed under GPLv2 and applicable database terms. No ZeroDeck distribution/support price is established. | CVD is a digitally signed container. This is the clearest documented update-authenticity mechanism in the candidate set; ZeroDeck still needs trust-root pinning, rollback handling, freshness policy and update-failure tests. | Can be consumed locally after download; selected file bytes need not leave device. Database downloads still create network traffic and need a controlled update policy. | **Strongest update-integrity evidence, conditional on licensing and platform feasibility.** |
| **MalwareBazaar** | Hash lookups, metadata, sample retrieval and sample submission; also bulk exports. | Community API is fair-use/free; commercial/for-profit usage may require paid enhanced abuse.ch API. API key required. No quote/contract reviewed. | Fresh malware sample submissions are expected; API exposes recent detections and sample metadata. Source vetting, confidence, feed completeness and freshness SLA need evaluation. | Use hash-query/read-only endpoints only if separately approved; never upload selected files. A hash query still discloses a file-derived identifier to an external service. | **Candidate supplementary hash intelligence only, pending commercial terms, privacy review and empirical coverage/false-positive tests.** |
| **ThreatFox** | IOC database/API including file-hash, domain, URL and IP-related indicators. API key required. | Community API fair-use/free; commercial/for-profit usage may require paid enhanced abuse.ch API. No quote/contract reviewed. | IOCs older than six months are expired from API/export to reduce false positives. The Phase 7 upstream HypatiaDatabases workflow returned HTTP 410 for a ThreatFox feed endpoint on 2026-11-27; this is a concrete dependency/reliability concern, not proof all ThreatFox API operations are unavailable. | A hash query discloses a file-derived identifier. Avoid file submission and do not send selected-file bytes. IOC matches need context and cannot alone establish file malware verdicts. | **Candidate supplementary IOC source only; feed availability, commercial terms, freshness and confidence must be verified before adoption.** |
| **VirusTotal** | Multi-engine file/URL analysis, hash reports and extensive metadata. File upload is a cloud analysis path. | Official public API terms prohibit use in commercial products/services. Premium/private API supports commercial/government use under a separate paid agreement; pricing is quote-based. | Aggregates many vendor detections, but ZeroDeck would depend on its terms, API availability, quotas and provider semantics. | Uploading file content directly conflicts with local-by-default MVP-01. Hash lookup still discloses an identifier and requires privacy/legal review and product approval. | **Do not use the public API. Premium is not evaluated or approved; no calls made.** |
| **HypatiaDatabases aggregate** | Aggregates ClamAV, ESET, ThreatFox, MalwareBazaar, ThreatView, SaneSecurity, Signature Base and other sources into hash/Bloom-filter databases. | Feed licenses differ (examples include GPLv2, BSD-2-Clause, CC BY-SA 4.0, CC BY 2.0, CC BY 4.0 and CC0). A per-feed redistribution inventory and legal review are required; generator itself is AGPL-3.0-or-later. | Generator/publish workflow has an unsigned generation stage and a separate signing stage. Phase 7 confirmed an older successful generation pipeline but did not verify signing; a recent run failed at ThreatFox HTTP 410. | Local lookup can avoid file-content upload, but downloaded aggregate DBs still need provenance, integrity, freshness and privacy-safe update handling. | **Do not adopt the aggregate without per-source licensing, signed release verification, source health monitoring and reproducible generation review.** |

## 5. Cross-cutting qualitative scorecard

This is an evidence map, not a weighted ranking. No numeric weights or pass thresholds have been created because none are owner-approved.

| Criterion | ClamAV | YARA-X | Hypatia | Threat feeds |
|---|---|---|---|---|
| Detection-quality evidence for ZeroDeck | Not measured | Not measured | Not measured | Coverage/precision not measured |
| License clarity | GPLv2; material copyleft gate | BSD 3-Clause; comparatively permissive | AGPL-3.0-or-later; material copyleft gate | Source-specific; commercial terms vary |
| Update authenticity | Signed official CVD | Must be designed for selected rule source | Separate signing stage not verified in Phase 7 | API auth/TLS plus source-specific provenance; no ZeroDeck trust design |
| Local privacy fit | Good if DB preloaded/updated and no sample upload | Good if rules are local | Local lookup possible | Hash/IOC query discloses derived data; external lookup requires approval |
| Web feasibility | Not established | WASM component exists; product feasibility untested | None | External API only |
| Android feasibility | Not established | Native Rust feasibility untested | Reference app exists, but not drop-in and AGPL | External API only |
| Resource evidence | No ZeroDeck measurements | No ZeroDeck measurements | Maintainer claims only | DB/download/API costs unmeasured |
| Cost evidence | No purchase fee; operating costs unknown | No purchase fee; curation/engineering costs unknown | Unknown | Commercial API prices/quotes not obtained |

## 6. Platform and product fit

### Web

The current Web application is Next.js/React. The existing local engine port is a TypeScript interface and does not provide a native malware scanner. ClamAV's official platform documentation does not list browser/WebAssembly as a supported target. YARA-X has an upstream JS/WASM component, but that does not prove a safe, memory-bounded, maintainable browser implementation or compatibility with the current Web file-access adapter. Browser sandboxing, worker isolation, bundle size, memory ceilings, cancellation, file-size policy and rule distribution remain to be experimentally established.

### Android

The current app is Expo SDK 58 / React Native 0.88 with Expo file-system selection adapters. Neither ClamAV nor YARA-X is currently integrated. Native Android build integration, ABI support, package size, lifecycle cancellation, app memory, battery impact, background restrictions and file URI streaming are unverified. Hypatia proves that an Android-specific signature scanner is possible in a separate native Kotlin app, but its broad storage/app permissions and AGPL license make direct reuse unsuitable without redesign and legal review.

### Shared semantics

Any adapter must map only evidence-backed engine outcomes into the existing four canonical outcomes. A hash/IOC match should not automatically be mapped to confirmed threat unless a separately approved detection policy defines corroboration and confidence. No match in an incomplete database/rule set must not be mapped to a clean result. Stale, unavailable, corrupt or unverifiable databases/rules must produce could-not-decide, not a successful no-known-threat result.

## 7. Empirical evaluation still required

The public evidence above is sufficient to shortlist proof-of-concept candidates, but not to choose a production engine or claim ZeroDeck detection quality.

### 7.1 Detection-quality protocol

Run only in an owner-approved isolated evaluation environment with a lawful, provenance-tracked corpus. Do not use users' files or upload samples to third parties.

- Use a licensed/authorized, labelled benign and malicious corpus with source, acquisition date, family/category, platform/file format and ground-truth confidence recorded.
- Separate rule/signature training inputs from held-out evaluation samples to prevent leakage.
- Include representative benign software and documents to measure false positives, plus confirmed malware samples across only formats later approved for MVP-01.
- Record per-format coverage, true positives, false positives, false negatives, inconclusive/unsupported results, detection latency and engine/database/rule version.
- Report precision, recall, false-positive rate and false-negative rate with denominators and corpus provenance. Do not collapse suspicious into confirmed threat.
- Include aged samples and time-sliced samples to assess freshness/coverage drift. Repeat after rule/database updates.
- Include malformed, packed, encrypted and oversized samples only after the input boundary and safe parser/resource limits are approved. Never execute samples as part of this evaluation.
- Have an independent reviewer verify corpus handling, labels, result adjudication and report reproducibility.

No target threshold is set here. Product Owner/security must approve the corpus, coverage goals, acceptable false-positive/false-negative trade-offs and result policy before a release decision.

### 7.2 Resource/platform protocol

After target browsers, Android OS versions/devices, supported formats and resource budgets are approved, run the same benign fixture set and authorized test corpus on each target:

- Cold/warm startup, scan duration (p50/p95), CPU time, peak resident memory, battery/energy impact on Android, app/worker responsiveness and cancellation latency.
- Engine binary/native module/WASM bundle size; rule/signature database size; initial download and incremental update bytes; update time and storage headroom.
- Test large and malformed inputs only within an approved isolated harness and budget. Verify timeout/resource exhaustion produces could-not-decide and does not corrupt the original.
- Record device/browser/OS/build identifiers, engine commit/version, rules/database digest, configuration and raw measurement artifacts.
- Repeat measurements across representative low-, mid- and high-capability devices selected by the owner; do not infer a minimum device spec from one test phone.

No measurements are claimed in this report.

### 7.3 Update and supply-chain protocol

For each candidate source:
- Pin the upstream release/commit, signing keys and trust-root fingerprints through an owner-approved change process.
- Verify signature and digest before activating an update; reject unsigned, invalid, expired, replayed or downgraded content.
- Preserve last-known-good data if an update fails; expose stale/unavailable state rather than silently scanning with unknown coverage.
- Record source identity, license, version, publication time, retrieval time, digest, signature-verification result and source health.
- Establish a security-reviewed emergency revocation and key-rotation process.
- Review every bundled rule/feed's license, redistribution conditions, attribution, commercial-use restrictions and removal process.
- Test update tampering, mirror compromise, partial download, rollback, corrupted database and network outage using synthetic fixtures only.

No update interval or freshness TTL is selected.

### 7.4 Cost model

No paid quote was obtained. Before approval, estimate and obtain quotes for:
- Engine licensing/support, if any; legal review and compliance.
- Rule/feed commercial subscriptions and redistribution rights.
- Hosting/CDN/bandwidth for rule/database distribution, signing infrastructure and mirrors.
- CI build/sign/release and vulnerability-response maintenance.
- Engineering effort for Web WASM, Android native integration, platform support and corpus upkeep.
- Ongoing analyst review, false-positive handling, feed outages and incident response.

A zero software-license price is not a zero operating cost. No spend ceiling or per-user cost target is invented.

## 8. Recommendation and decision gates

**Recommended next engineering investigation (not a production selection):**

1. Run a constrained, isolated feasibility prototype for **YARA-X** because of its BSD 3-Clause license and available Rust/API/WASM surfaces. First establish whether a separately licensed, maintained rule set with credible coverage can be governed.
2. Run a parallel **ClamAV/libclamav** proof of concept only after legal review determines whether its GPLv2 obligations are compatible with the intended distribution model. Do not assume process separation resolves licensing.
3. Use **Hypatia** as Android prior-art/reference only. Do not reuse its app, broad permission model, aggregate feed pipeline or databases without independent design, license and update-trust review.
4. Keep **MalwareBazaar/ThreatFox** as optional supplementary intelligence candidates; obtain commercial-use terms and verify current feed/API health before any integration.
5. Exclude VirusTotal Public API from commercial-product integration. Do not make cloud file submission part of MVP-01.

### Owner approval required before production selection

The Product Owner/security reviewer must explicitly decide:
- Candidate engine and exact version/commit.
- Whether a single engine is sufficient or multiple independently governed components are permitted.
- Approved rule/signature/threat-intelligence sources and per-source redistribution rights.
- Commercial license posture and legal review result.
- Supported Web/Android versions, architectures, formats and input limits.
- Detection criteria, corroboration, false-positive/false-negative trade-offs and four-outcome mapping.
- Update trust roots, freshness expectations, rollback and emergency revocation policy.
- Resource budgets, device/browser test matrix and operational cost/spend ceiling.
- Whether any external hash/IOC query is permitted and what disclosure/consent is required.

Until these decisions and empirical tests are complete, the production engine remains unconfigured and the product must continue to disclose that no scan was performed / no supported engine is available. The deterministic fake engine remains test-only.

## 9. Evidence register

| ID | Evidence | What it supports | What it does not prove |
|---|---|---|---|
| EV-43-01 | ClamAV official introduction, license, platform and format documentation: https://docs.clamav.net/Introduction.html | GPLv2, engine scope, documented formats, signed DB claim, desktop platform list | Android/Web support, ZeroDeck detection quality or resource performance |
| EV-43-02 | ClamAV libclamav documentation: https://docs.clamav.net/manual/Development/libclamav.html | GPLv2 linking/redistribution warning | Legal conclusion for ZeroDeck's exact distribution architecture |
| EV-43-03 | ClamAV signature/update documentation: https://docs.clamav.net/manual/Signatures.html and https://docs.clamav.net/manual/Usage/SignatureManagement.html | CVD signature format and FreshClam update path | ZeroDeck trust-root, rollback or freshness policy |
| EV-43-04 | RHUL technical report, 10 March 2021: https://rhul.ac.uk/media/16565/techreport-giusepperaffa.pdf | Historical ClamAV Linux detection result under the study's corpus/setup | Current or transferable detection rate |
| EV-43-05 | YARA-X upstream docs: https://virustotal.github.io/yara-x/docs/ and installation: https://virustotal.github.io/yara-x/docs/intro/installation/ | Rule engine/API surface and documented desktop binary availability | ZeroDeck Web/Android production readiness or rule corpus quality |
| EV-43-06 | YARA-X upstream repository/license: https://github.com/VirusTotal/yara-x and https://raw.githubusercontent.com/VirusTotal/yara-x/main/LICENSE | BSD 3-Clause redistribution conditions | License of third-party rules/data |
| EV-43-07 | YARA-X scanner API: https://docs.rs/yara-x/latest/yara_x/struct.Scanner.html | Timeout, max scan size, memory-map and scan API constraints | Empirical ZeroDeck resource bounds |
| EV-43-08 | MalwareBazaar API and FAQ: https://bazaar.abuse.ch/api/ and https://bazaar.abuse.ch/faq/ | Hash/sample API operations, API key, fair-use/commercial subscription caveat | Contracted price, SLA or permission for ZeroDeck's exact use |
| EV-43-09 | ThreatFox API: https://threatfox.abuse.ch/api/ | IOC API, API key, six-month expiry, fair-use/commercial subscription caveat | Feed completeness, SLA or ZeroDeck production availability |
| EV-43-10 | VirusTotal API terms: https://docs.virustotal.com/reference/getting-started and https://docs.virustotal.com/docs/difference-public-private | Public API commercial-use prohibition; private API commercial agreement/quote distinction | Approval or price for ZeroDeck |
| EV-43-11 | Google Play Protect / Play Integrity: https://developers.google.com/android/play-protect/ and https://developer.android.com/google/play/integrity/setup | Device/app integrity and Play Protect verdict scope | Arbitrary selected-file scanning |
| EV-43-12 | Hypatia project README/repository: https://github.com/MaintainTeam/Hypatia | Android reference, AGPL-3.0, database design and maintainer-published resource claims | Independent detection/performance results |
| EV-43-13 | HypatiaDatabases README/license: https://github.com/MaintainTeam/HypatiaDatabases | Multi-source feed composition, AGPL-3.0 generator and separate signing workflow | Verified signing pipeline, per-feed legal approval or current feed reliability |
| EV-43-14 | ZeroDeck Phase 7 runtime evidence: re/zerodek-product-re/2026-11-27/PHASE-7-AVAILABLE-RUNTIME-EVIDENCE.md and PHASE-7-CLOSEOUT-AUDIT.md | Pinned ClamAV upstream CI (17/17 Ubuntu CTest) and Hypatia/HypatiaDatabases evidence; ThreatFox HTTP 410 in checked current workflow | ZeroDeck runtime conformance or production engine suitability |
| EV-43-15 | ZeroDeck current code: packages/domain/src/index.ts, packages/domain/src/index.test.ts; full Core CI run 46225238669 | Engine port/canonical result semantics and current fake-engine regression tests | A real engine integration or malware detection capability |

## 10. Disposition

**Architect outcome 4.3: PARTIAL.**

Completed:
- Evidence-led candidate comparison recorded across all requested dimensions.
- Public source terms, licenses, platform claims, update mechanisms and known operational risks documented.
- Existing ZeroDeck prior-art CI/runtime evidence incorporated with provenance limits.
- No production engine, feed, provider, cloud path, sample upload or live API call introduced.
- Explicit proof-of-concept protocol and owner approval gates documented.

Outstanding:
- Owner-approved isolated lab and lawful labelled corpus for empirical detection-quality testing.
- Approved representative browser/Android devices and resource budgets for performance/resource testing.
- Current vendor/commercial terms, redistribution/legal review and any paid quotes.
- Owner approval of candidate engine/source and detection/update policies.

The production engine/source remains unselected and disabled. This report does not change the Architect-owned outcome document or any product contract.
