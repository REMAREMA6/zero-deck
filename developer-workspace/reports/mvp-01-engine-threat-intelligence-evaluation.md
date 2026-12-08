# MVP-01 — Engine and Threat-Intelligence Evidence and Rule Extraction (Architect Outcome 4.3)

**Evaluation date:** 2026-11-29  
**Branch:** main  
**Status:** Complete as reference-derived capability/rule extraction and current official-source evidence review. Empirical ZeroDeck detection/resource benchmarks and production engine/source decisions remain separate owner-gated follow-up; no production engine, rule pack, feed or external service is selected or enabled.  
**Decision:** No production engine, rule pack, threat-intelligence source or external service is selected or enabled. Existing products and projects are evidence references, not presumed ZeroDeck dependencies.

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

1. **ClamAV is a useful desktop/local scanning reference.** Its engine, format, CVD and update properties are evidence for understanding a conventional signature-scanning capability; this is not a recommendation to adopt it. It has a signature-driven engine, broad documented file/container parsing, signed official CVD databases and an updater. Its GPLv2 licensing creates a material redistribution/linking review: ClamAV's own libclamav documentation says closed-source commercial software may not link against it. Its official tested-platform list does not establish Android or browser support.
2. **YARA-X is a useful pattern-matching rule-engine reference, not a complete antivirus engine or threat feed.** Its API and licensing facts are contextual evidence, not a recommendation to adopt it. Its BSD 3-Clause license is comparatively simple for redistribution. It requires a separately governed, licensed and maintained rule corpus. Official binary support is documented for Linux/macOS/Windows; Android and browser-WASM production readiness for ZeroDeck is not established.
3. **Hypatia is useful Android prior art, not a drop-in ZeroDeck engine.** Its design uses ClamAV-style hash/signature databases and Bloom filters. Maintainer-published resource claims are not independent benchmarks. The app is AGPL-3.0-or-later and its reference workflow has broader device-wide permissions than ZeroDeck's user-selected-file boundary. The separate database pipeline has feed licensing and signing dependencies; ZeroDeck's Phase 7 evidence recorded an HTTP 410 failure at ThreatFox in a November 27, 2026 run.
4. **MalwareBazaar and ThreatFox illustrate external threat-intelligence source constraints.** Their terms and API behaviours are reference evidence only; no ZeroDeck feed source is selected. Their community APIs are described as fair-use/free, while commercial or for-profit use may require the enhanced paid API. Both require API keys. ThreatFox expires IOCs older than six months. No price quote or SLA has been established.
5. **VirusTotal's public API is unsuitable for integration into a commercial product.** Its official terms prohibit public API use in commercial products/services. Commercial/private API access requires a separate premium agreement and quote. File upload would also introduce cloud disclosure incompatible with the default local-only path unless separately approved.
6. **No source currently has ZeroDeck-specific detection-quality or resource evidence.** An older academic Linux study reported a 97.9% ClamAV detection rate in its particular test setup, but that result is dated and not transferable to ZeroDeck's current file types, platform or threat mix. The reference ClamAV CI run proves upstream build/tests, not detection effectiveness.
7. **Outcome 4.3 is Complete for its defined evidence-extraction scope.** The reference-derived capability/rule families, source provenance, current official documentation, licensing/platform/update/privacy/resource/cost constraints and evidence gaps are recorded. Production selection is intentionally withheld. A safe, reproducible corpus/device benchmark and owner decision remain separate gates before selecting or shipping an engine/source.


## Owner clarification — purpose of outcome 4.3

**Recorded 2026-11-29.** The Reverse Engineering Agent's purpose is to investigate existing software and extract the rules, workflows, data handling, detection semantics, update behaviour, failure paths and other capabilities needed to understand how a capability can be reproduced. It is not primarily to select third-party products for ZeroDeck to adopt.

Accordingly, this outcome treats ClamAV, YARA-X, Hypatia, HypatiaDatabases, threat feeds and platform services as reference evidence. A comparison may describe their capabilities, licensing and limitations because those facts affect what the evidence can support. It must not turn into a dependency recommendation or imply that ZeroDeck will use those products. ZeroDeck is being built as its own software.

The primary deliverable is therefore an evidence-backed account of the capability and rule families that an implementation must deliberately address, with a clear separation between:
- rules extracted from the source code or runtime of named reference software;
- constraints documented by platforms/providers;
- Product Manager Agent inference and proposed product requirements;
- Product Owner decisions; and
- ZeroDeck's own rules, which can only be captured from its source/runtime after implementation.

This clarification is now reflected in Architect outcome 4.3 in `openspec/changes/core-product-architecture/tasks.md` (updated 2026-11-29). It governs how the Developer completes the evaluation and interprets reference evidence. Empirical detection/resource testing and owner approval remain necessary before any production choice, but this report does not recommend a vendor or dependency.

## 2.1 Reference-derived capability and rule families

The following findings are extracted from the existing Reverse Engineering reports and are recorded as reference-software knowledge. They identify capability areas that ZeroDeck must make explicit in its own design; they do **not** require copying the reference implementation or selecting its dependencies.

| Capability / rule family | Existing reference evidence | What the reference evidence establishes | What ZeroDeck must decide or verify independently |
|---|---|---|---|
| Input enumeration and byte acquisition | Hypatia `HYP-FILE-001`; current ZeroDeck local file adapter/domain port | Hypatia recursively expands an input into a de-duplicated ordered file set. The current ZeroDeck domain port accepts bytes or a local byte source; it does not define supported formats. | Whether MVP-01 scans only the selected file or any nested/container content; supported types, sizes, streaming strategy, permission lifetime and unreadable-file handling. Do not inherit Hypatia's recursion rule without product adoption. |
| File fingerprinting | Hypatia `HYP-FILE-003..006` | Hypatia computes MD5, SHA-1 and SHA-256 in one streaming pass, formats hashes, catches hashing exceptions and excludes empty-file digest constants from matching. | Which identifiers ZeroDeck needs, approved algorithms and exact encoding; whether hashing is needed for detection, integrity, caching or all three; typed failure semantics. The reference algorithms are observations, not ZeroDeck decisions. |
| Detection lookup and verdict semantics | Hypatia `HYP-FILE-007..010` | Bloom-filter membership can yield a potential match; no match means only no match in the loaded data; missing required databases prevent signature checks. | Evidence/corroboration required for each of ZeroDeck's four outcomes; false-positive handling; what happens with stale, incomplete or unavailable intelligence; no-match must never be described as proof of safety. |
| Scan lifecycle and cancellation | Hypatia `HYP-FILE-002`, `HYP-FILE-011`; ZeroDeck domain port | The reference scanner bounds a database-load attempt and checks cancellation while iterating files. The current ZeroDeck domain port exposes lifecycle/progress/cancellation abstractions and maps cancellation to could-not-decide. | Actual progress semantics, cancellation guarantees, partial-result policy, retry and interruption behaviour for a real engine. Do not copy the reference timeout values without evidence and approval. |
| Signature database readiness and trust | Hypatia `HYP-DB-001..010`; ClamAV CVD documentation in EV-43-01/03 | Hypatia uses multiple database artifacts, temporary downloads and detached-signature verification before loading; a core readiness check requires primary filters. ClamAV documents signed CVD databases and an update path. | ZeroDeck's trust root, signature format, key custody/rotation, rollback prevention, freshness, last-known-good behaviour, atomic activation and recovery. No update interval or cryptographic design is selected here. |
| Threat-data ingestion and normalization | HypatiaDatabases `HYP-GEN-001..010` | The reference pipeline combines multiple feeds, parses several formats, normalizes and validates indicators, applies exclusions, configures Bloom filters, reports generation statistics and emits artifacts. | Whether ZeroDeck needs a feed pipeline at all, allowed sources, provenance per indicator, source-specific licensing, quality/confidence, duplicate handling, exclusions, reproducibility and release approval. The reference's source list is not an approved ZeroDeck feed list. |
| Intelligence freshness and source availability | Phase 7 `RT-HDB-001..005`; EV-43-09/13/14 | A pinned reference pipeline had successful and failed runs; one recorded ThreatFox endpoint returned HTTP 410. Successful generation/build evidence does not prove source completeness, detection quality or continued availability. | Health monitoring, source disablement, freshness/staleness policy, degraded mode, update failure semantics and whether stale data can be used. No feed SLA is established. |
| Resource and safe processing | Hypatia source; ClamAV/YARA-X documentation and comparison evidence; no ZeroDeck benchmark | References expose timeouts, capacity estimates and parser/scan controls, but these are not measurements of ZeroDeck or proof of safe bounds on its target platforms. Current YARA-X 1.25.0 API documentation states that `max_scan_size` truncates the input to the configured size (and structured modules may fail on truncated files); block scanning cannot match across block boundaries and does not support modules/hash functions. Its timeout is best-effort and may overrun in some cases. These are important reference constraints: a future ZeroDeck adapter must never silently treat a truncated or partial scan as a complete clean result. | Approved format/size budgets, archive limits, parser isolation, memory/CPU/battery budgets, worker/process boundaries and measured target-device/browser results. |
| Platform fit and capability boundary | Phase 3/4 source register; Play Protect/Play Integrity evaluation | Play Protect/Play Integrity does not establish an arbitrary user-selected document/file scanning API. Hypatia is Android prior art; ClamAV/YARA-X published platform information does not prove production Web/Android compatibility for ZeroDeck. | Separate Web and Android feasibility, actual supported browser/OS versions, native/WASM integration, permissions, bundle/database size and platform-specific unsupported outcomes. |
| Privacy and external intelligence | Owner-approved local-by-default boundary; MalwareBazaar/ThreatFox/VirusTotal evidence | File uploads and hash/IOC lookups have different disclosure implications. A hash query still discloses a file-derived identifier; cloud sample upload is not equivalent to local analysis. | Whether any external hash/IOC query is allowed, user disclosure/consent, data minimization, provider terms, retention and logging. The MVP's local-by-default rule remains in force. |

### Rule-source inventory relevant to MVP-01

- **Reference source-code rules:** `HYP-FILE-001..011`, `HYP-DB-001..010`, and `HYP-GEN-001..010` in [Phase 4 source-rule extraction](../../re/zerodek-product-re/2026-11-27/PHASE-4-SOURCE-RULE-EXTRACTION.md).
- **Reference runtime/build/test evidence:** `RT-HYP-001..002`, `RT-HDB-001..005`, and `RT-CLAM-001..003` in [Phase 7 runtime observation map](../../re/zerodek-product-re/2026-11-27/PHASE-7-RUNTIME-OBSERVATION-MAP.md).
- **Current ZeroDeck implementation evidence:** `packages/domain/src/index.ts` and its tests demonstrate a local engine port, canonical outcome mapping and deterministic fake-engine behaviour. They do not demonstrate a production engine, signature corpus or malware detection.
- **Product requirements/authority:** [Manual file analysis contract](../../product-management/product-rules/contracts/MANUAL-FILE-ANALYSIS.md), [Product Manager material](../../software-rules/PRODUCT-MATERIAL-RULES.md), and [Owner rules](../../software-rules/OWNER-RULES.md) must retain their distinct authority and maturity.

No source-derived rule from Hypatia, HypatiaDatabases or ClamAV is transferred automatically into ZeroDeck. Each ZeroDeck implementation rule must be justified by an owner-approved product requirement, a deliberate architecture decision, or evidence from ZeroDeck itself.

## 3. Engine comparison

| Candidate | Detection model and evidence | License / redistribution | Update trust | Web / Android fit | Resource and cost evidence | Evaluation |
|---|---|---|---|---|---|---|
| **ClamAV / libclamav** | Signature-based antivirus engine with archive/container and executable/document parsing. Official docs caution that not every evolving/packed variant can be unpacked. RHUL 2021 technical report measured 97.9% average detection in its own Linux sample/test configuration; it did not reach 100%. ZeroDeck has no corpus benchmark. | GPLv2. libclamav docs explicitly state closed-source commercial software may not link against the library. Redistribution, process-boundary options and obligations require qualified legal review before integration. | Official CVD databases are digitally signed; FreshClam retrieves and updates them. This is a positive documented property, but ZeroDeck still needs trust-root pinning, rollback/freshness policy, update failure handling and reproducible update tests. | Official regularly tested platform list covers desktop Linux, Windows and macOS. No official Android or browser/Web support is established by that list. Android NDK/ABI integration and browser WASM feasibility are unverified. | No ZeroDeck measurements for cold start, scan latency, CPU, peak memory, battery, database size/download or update cost. Software license has no purchase fee; integration, legal review, distribution, maintenance and support costs are unknown. | **Reference evidence only.** No dependency recommendation; GPLv2 and platform gaps remain material facts if this reference is ever reconsidered. |
| **YARA-X** | Rust rewrite of YARA: compiles analyst-authored text/hex/regex/format rules and scans bytes/files. It is a pattern/rule engine, not a turnkey antivirus product, verdict-calibrated malware engine or threat-intelligence feed. No independent ZeroDeck detection benchmark exists. | BSD 3-Clause; source/binary redistribution is permitted subject to preserving notices/disclaimer and non-endorsement clause. Review bundled rules separately: engine license does not license rule content. | No vendor-maintained universal malware signature set is established by the engine itself. ZeroDeck would own rule-source selection, provenance, review, signing, versioning, rollback, freshness and emergency revocation. | Official prebuilt CLI binaries are documented for Linux/macOS/Windows. Rust/C/C++/Go/Python APIs exist. The upstream repository contains a JS/WASM component, but production browser support, memory constraints and Expo/Android native integration are unverified. | Scanner API exposes timeout and maximum scan-size controls; some timeout overruns are possible and memory mapping can be unsafe if another process truncates a file. No ZeroDeck measurements for latency, memory, CPU, battery, WASM bundle size or rule-set size. No license purchase fee; rule authoring, curation, review, build and distribution costs are unmeasured. | **Reference evidence only.** No dependency recommendation; a pattern engine would still require a separately governed rule corpus and cannot be represented as a complete AV engine by itself. |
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
| **ClamAV official CVD** | Signed ClamAV signature databases used by the engine; FreshClam performs downloads/updates. | Engine and signature redistribution obligations must be reviewed under GPLv2 and applicable database terms. No ZeroDeck distribution/support price is established. | CVD is a digitally signed container. This is the clearest documented update-authenticity mechanism in the candidate set; ZeroDeck still needs trust-root pinning, rollback handling, freshness policy and update-failure tests. | Can be consumed locally after download; selected file bytes need not leave device. Database downloads still create network traffic and need a controlled update policy. | **Reference update mechanism only.** It demonstrates a documented signing/update pattern, not a ZeroDeck selection. |
| **MalwareBazaar** | Hash lookups, metadata, sample retrieval and sample submission; also bulk exports. | Community API is fair-use/free; commercial/for-profit usage may require paid enhanced abuse.ch API. API key required. No quote/contract reviewed. | Fresh malware sample submissions are expected; API exposes recent detections and sample metadata. Source vetting, confidence, feed completeness and freshness SLA need evaluation. | Use hash-query/read-only endpoints only if separately approved; never upload selected files. A hash query still discloses a file-derived identifier to an external service. | **Reference source only; not selected.** Commercial terms, privacy and empirical coverage remain unverified. |
| **ThreatFox** | IOC database/API including file-hash, domain, URL and IP-related indicators. API key required. | Community API fair-use/free; commercial/for-profit usage may require paid enhanced abuse.ch API. No quote/contract reviewed. | IOCs older than six months are expired from API/export to reduce false positives. The Phase 7 upstream HypatiaDatabases workflow returned HTTP 410 for a ThreatFox feed endpoint on 2026-11-27; this is a concrete dependency/reliability concern, not proof all ThreatFox API operations are unavailable. | A hash query discloses a file-derived identifier. Avoid file submission and do not send selected-file bytes. IOC matches need context and cannot alone establish file malware verdicts. | **Reference source only; not selected.** Feed availability, commercial terms, freshness and confidence remain unverified. |
| **VirusTotal** | Multi-engine file/URL analysis, hash reports and extensive metadata. File upload is a cloud analysis path. | Official public API terms prohibit use in commercial products/services. Premium/private API supports commercial/government use under a separate paid agreement; pricing is quote-based. | Aggregates many vendor detections, but ZeroDeck would depend on its terms, API availability, quotas and provider semantics. | Uploading file content directly conflicts with local-by-default MVP-01. Hash lookup still discloses an identifier and requires privacy/legal review and product approval. | **Do not use the public API. Premium is not evaluated or approved; no calls made.** |
| **HypatiaDatabases aggregate** | Aggregates ClamAV, ESET, ThreatFox, MalwareBazaar, ThreatView, SaneSecurity, Signature Base and other sources into hash/Bloom-filter databases. | Feed licenses differ (examples include GPLv2, BSD-2-Clause, CC BY-SA 4.0, CC BY 2.0, CC BY 4.0 and CC0). A per-feed redistribution inventory and legal review are required; generator itself is AGPL-3.0-or-later. | Generator/publish workflow has an unsigned generation stage and a separate signing stage. Phase 7 confirmed an older successful generation pipeline but did not verify signing; a recent run failed at ThreatFox HTTP 410. | Local lookup can avoid file-content upload, but downloaded aggregate DBs still need provenance, integrity, freshness and privacy-safe update handling. | **Reference pipeline only; not selected.** Its source-specific licensing, signed release verification, source health and reproducibility limitations remain evidence gaps. |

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

The existing evidence is sufficient to describe reference capabilities and limitations, but not to select a production engine or claim ZeroDeck detection quality.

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

## 8. Evidence use and owner decision gates

**No engine, rule pack, threat-intelligence feed, provider or third-party software dependency is recommended or selected by this report.** The products and projects above are references used to understand capability patterns, trade-offs and evidence limitations.

The immediate output of this evaluation is a set of implementation questions and capability families, not a vendor shortlist. ZeroDeck must implement its own capability boundary and should only use a third-party component if a later, explicit architecture/product decision approves it.

### Owner decisions required before a production design is frozen

The Product Owner/security reviewer must explicitly decide or approve:
- What detection evidence is sufficient for each of the four canonical outcomes.
- Whether file analysis uses local signatures, pattern rules, another method, or a combination.
- Whether any third-party engine/library is permitted at all; if so, exact component, version/commit, distribution model and legal review.
- Which rule/signature/intelligence sources are permitted, including per-source commercial use and redistribution rights.
- Whether any external hash/IOC lookup is allowed and what disclosure/consent is required.
- Trust roots, signing, key custody/rotation, freshness, rollback, emergency revocation and last-known-good policy.
- Supported Web/Android platforms, file formats, size limits and parser boundaries.
- Detection-quality acceptance goals and false-positive/false-negative trade-offs.
- Resource budgets, representative browser/device matrix and operating-cost/spend limits.

Until those decisions and empirical tests are complete, no production engine or intelligence source is configured. The deterministic fake engine remains test-only. An unavailable or unconfigured real engine must not produce a successful clean verdict.

## 8.1 Current official documentation verification (2026-11-29)

The official documentation was rechecked after the initial comparison. These checks confirm the existing disposition; they do not create a new candidate recommendation or a ZeroDeck dependency decision.

- **ClamAV:** current official documentation still identifies GPLv2 licensing and lists regularly tested desktop Linux, Windows, macOS and FreeBSD platforms. Its signature documentation describes CVD as a digitally signed container and FreshClam as the updater. The tested-platform list does not establish browser or Android support.
- **YARA-X:** the current upstream repository identifies BSD-3-Clause licensing. Official installation documentation provides prebuilt binaries for Linux, macOS and Windows. Current Rust API documentation (YARA-X 1.25.0) says `max_scan_size` truncates the input; parser modules may fail on truncated files. Block scanning cannot match across block boundaries and does not support modules/hash functions. The timeout is best-effort and may overrun in some cases. These are source/API behaviours, not ZeroDeck limits or proof of Android/Web readiness.
- **MalwareBazaar:** the current Community API documentation says it is free under fair-use principles; company, network, commercial or for-profit use may require the enhanced commercial subscription. The API requires an Auth-Key. The FAQ also documents a 2,000 file-download-per-IP-per-day limit.
- **ThreatFox:** the current Community API requires an Auth-Key and says IOCs older than six months are no longer exposed through its API/exports (since 2025-05-01). Commercial/for-profit use may require the enhanced abuse.ch commercial subscription.
- **VirusTotal:** current API documentation says the Public API is limited to 500 requests/day and 4 requests/minute and must not be used in commercial products/services. The Private/Premium API permits commercial/government use under a paid premium services agreement, with usage-dependent pricing/quote. No quote or approval exists for ZeroDeck.

No samples were uploaded, no live provider/feed API was called, no malware was executed, and no external hash/IOC query was made during this documentation check.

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
| EV-43-16 | Current ClamAV official introduction/platform/license docs: https://docs.clamav.net/Introduction.html and signed CVD docs: https://docs.clamav.net/manual/Signatures.html | Current GPLv2 status, tested desktop platforms, signed CVD container and FreshClam update path | Browser/Android support, ZeroDeck detection quality or resource performance |
| EV-43-17 | Current YARA-X upstream repository/license: https://github.com/VirusTotal/yara-x and https://github.com/VirusTotal/yara-x/blob/main/LICENSE; installation: https://virustotal.github.io/yara-x/docs/intro/installation/; Scanner API: https://docs.rs/yara-x/latest/yara_x/struct.Scanner.html; block scanner: https://docs.rs/yara-x/latest/yara_x/blocks/struct.Scanner.html | BSD-3-Clause, documented desktop binaries, current scanner timeout/truncation/memory-map and block-boundary/module limitations | ZeroDeck Web/Android readiness, complete-scan guarantee or empirical resource bounds |
| EV-43-18 | Current MalwareBazaar Community API and FAQ: https://bazaar.abuse.ch/api/ and https://bazaar.abuse.ch/faq/ | Auth-Key requirement, fair-use/commercial subscription caveat and documented file-download rate limit | Commercial entitlement, contracted price, SLA or permission for ZeroDeck's exact use |
| EV-43-19 | Current ThreatFox Community API and FAQ: https://threatfox.abuse.ch/api/ and https://threatfox.abuse.ch/faq/ | Auth-Key requirement, six-month IOC expiry from API/exports and commercial subscription caveat | Feed completeness, SLA, freshness guarantees or ZeroDeck production availability |
| EV-43-20 | Current VirusTotal Public/Premium API docs: https://docs.virustotal.com/reference/public-vs-premium-api and https://docs.virustotal.com/docs/difference-public-private | Public API limits (500/day, 4/min) and commercial-use prohibition; paid private/premium commercial access under agreement/quote | ZeroDeck approval, price quote, data-disclosure consent or SLA |

## 10. Disposition

**Architect outcome 4.3: COMPLETE — reference capability/rule extraction and evidence review only.**

Completed:
- Evidence-led reference comparison and capability/rule extraction recorded across the relevant dimensions; no candidate shortlist or dependency recommendation was made.
- Public source terms, licenses, platform claims, update mechanisms and known operational risks documented.
- Existing ZeroDeck prior-art CI/runtime evidence incorporated with provenance limits.
- No production engine, feed, provider, cloud path, sample upload or live API call introduced.
- Explicit proof-of-concept protocol and owner approval gates documented.

Separate owner-gated follow-up (not blockers to outcome 4.3):
- Approve an isolated lab and lawful labelled corpus before empirical detection-quality testing.
- Approve representative browser/Android devices and resource budgets before performance/resource benchmarking.
- Complete qualified redistribution/legal review and obtain commercial terms/quotes if a third-party component is later proposed.
- Approve any future engine/source choice and detection/update policies before production selection.

The production engine/source remains unselected and disabled. This report does not change the Architect-owned outcome document or any product contract.
