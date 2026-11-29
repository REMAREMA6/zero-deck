# Preserved original interface source snapshot

- Source repository: https://github.com/lordwhitefire/Zerodek
- Immutable source revision: `86908bff1aa1bbf85a231ba0d47b8fe9fff148c6`
- Owner clarification (2026-11-29): this is the owner's original account/repository containing the existing mock screens and UI boilerplate; it is not treated as a third-party design source.
- Purpose: preserve the existing UI code as the starting implementation/reference. Do not rebuild these screens from scratch.
- Capture method: read pinned GitHub files and preserve their text without edits; no clone was performed and the source repository was not modified.
- This is an archival copy in the Developer evidence workspace, not the production application source.
- The preserved screen components contain demo/sample data, placeholder progress and callback/demo actions. Reuse the visual structure and screen code, but replace demo behaviour with truthful ZeroDeck domain/service behaviour. The archive does not prove scanning, quarantine or provider services work.

## Preserved source

### Expo / React Native screen source

- Destination: `developer-workspace/reference-interface/lordwhitefire-Zerodek/download/security-scanner-expo/`
- Contains the MVP-facing screens: dashboard, file selection, scan progress, file result, website/link input, link result, quarantine list and quarantine details; welcome screen is retained as an entry reference; original Expo bootstrap and README are retained.

### Next.js web-preview source

- Destination: `developer-workspace/reference-interface/lordwhitefire-Zerodek/nextjs-preview/`
- Contains the nine preview wrappers (eight MVP screen flows plus welcome), Next.js route shells, CSS/layout, React Native web bridge, required toast components, configuration and logo asset.

## Integrity check

- Preserved text files: 51
- Exact source/target Git blob SHA matches: 51/51
- Every copied text file has the same Git blob SHA as the source revision.
- Binary font assets are not copied into this text snapshot; their original paths and blob IDs remain available from the immutable source revision.

## File provenance

- `download/security-scanner-expo/.gitignore` — blob `e680502eeb0dc9da81a8eb505d8fbb69b991fa29`, 224 bytes
- `download/security-scanner-expo/App.tsx` — blob `23a2244def7650ddc36941d93d4feff8fd7a85a0`, 178 bytes
- `download/security-scanner-expo/LinkScanResultScreen.tsx` — blob `9d696f5fc3cd42a6af939bfca0637cd0aef2e4e0`, 15978 bytes
- `download/security-scanner-expo/QuarantineDetailsScreen.tsx` — blob `2c3e400fea07a5e388e991b2e8e67abb155015e4`, 22340 bytes
- `download/security-scanner-expo/QuarantineScreen.tsx` — blob `f9f6a91b7d4769c6bc781a982d3794acd6098fb4`, 17787 bytes
- `download/security-scanner-expo/README.md` — blob `530502d638171944847c10f23312b95e78ead771`, 54278 bytes
- `download/security-scanner-expo/SecurityScannerDashboard.tsx` — blob `77d2ce4f842da6ed5d8fb3f0f3ee0f697c00d230`, 34668 bytes
- `download/security-scanner-expo/SecurityScannerFileSelectionScreen.tsx` — blob `e30879049dd89b057e462602f18e6c647cb195a6`, 14420 bytes
- `download/security-scanner-expo/SecurityScannerResultScreen.tsx` — blob `86cf885ef870938beaf9c3072b2b3f9c3928c85b`, 16603 bytes
- `download/security-scanner-expo/SecurityScannerScanProgressScreen.tsx` — blob `9844d660cd398e3e1a2233017b0cc162fc01c01a`, 9867 bytes
- `download/security-scanner-expo/SecurityScannerWelcomeScreen.tsx` — blob `ea0082f378841ae944bf5b2f1f0d858c69a53c22`, 53065 bytes
- `download/security-scanner-expo/WebsiteLinkScreen.tsx` — blob `af48f69e4fb731151324c7cc8fb3c014b882fda9`, 11620 bytes
- `download/security-scanner-expo/app.json` — blob `fbd5a972cdafa8a308ae9cc3b0471a7bbd2fecb6`, 173 bytes
- `download/security-scanner-expo/glyphPatches.ts` — blob `d87e31b0ec377eb1cb59b6eba09bfc955e5c659c`, 2537 bytes
- `download/security-scanner-expo/index.ts` — blob `633258fe66af571b6d1dc0c51aa2315baf7aea00`, 157 bytes
- `download/security-scanner-expo/package.json` — blob `416d2130ac3284614d5637fa3b57c35473e71bae`, 662 bytes
- `download/security-scanner-expo/tsconfig.json` — blob `3599be417414b85bbce2899392f921b7038b275a`, 163 bytes
- `components.json` — blob `ffe928f5b6dfe484f57a5fd47d0487f21e164fa3`, 430 bytes
- `next.config.ts` — blob `f24d010d39f2f70dac5dbde256fa5506e1dd7ee6`, 2501 bytes
- `package.json` — blob `23208506a368202c45ce57e39323c2b9a3d7f4fd`, 3626 bytes
- `postcss.config.mjs` — blob `c7bcb4b1ee14cd5e25078c2c934529afdd2a7df9`, 81 bytes
- `public/logo.svg` — blob `d93ac8f66e41897acac0185396d5b91c32856c9a`, 1065 bytes
- `src/app/dashboard/page.tsx` — blob `6f36c478d8be90699b5ae734865fbfbfc38f01c7`, 326 bytes
- `src/app/file-selection/page.tsx` — blob `87ffb793dfc44f534d330c8ffaeaa2ac09d87cc9`, 385 bytes
- `src/app/globals.css` — blob `cffa2a6bb7a80a545441f47494a285f778cbeb73`, 5766 bytes
- `src/app/layout.tsx` — blob `45998285eff7d169850de65d35b321ed97e5ed03`, 1432 bytes
- `src/app/link-scan-result/page.tsx` — blob `fb50acb1787769b14aa82a94cc7425af8ca369ef`, 399 bytes
- `src/app/page.tsx` — blob `f9ab529a98c254408562accfcf043b9162d19af4`, 131 bytes
- `src/app/quarantine-details/page.tsx` — blob `ee3bfaaef2341a79376aa24aa6dec2c4b8463511`, 449 bytes
- `src/app/quarantine/page.tsx` — blob `59613d54d0b998197d7369fc653677580687f61b`, 404 bytes
- `src/app/scan-progress/page.tsx` — blob `d048146e7fce054a3a6ade117e020f97d747c0e2`, 364 bytes
- `src/app/scan-result/page.tsx` — blob `11d47ac9c1cea062d8ac9b8f259acd72b2a74daf`, 391 bytes
- `src/app/website-link/page.tsx` — blob `840697088a9f971defa551c936d9a3e457c746eb`, 406 bytes
- `src/components/dashboard/DashboardPreview.tsx` — blob `aa310bdcfdb12a142b9fa858c108f77c0f0d167e`, 5066 bytes
- `src/components/fileselection/FileSelectionPreview.tsx` — blob `a5df4fe497e3e57eb325b532c7b65ffe039c631a`, 3689 bytes
- `src/components/linkscanresult/LinkResultPreview.tsx` — blob `a10eafdd32d9066e47e760917df6cc148006ec27`, 2559 bytes
- `src/components/quarantine/QuarantinePreview.tsx` — blob `7ea6e836c1c2304cf1fd3d1c1792fb5db8f7a0ea`, 3977 bytes
- `src/components/quarantinedetails/QuarantineDetailsPreview.tsx` — blob `fa529de68c2b99d4d1091038594c64e597f20dd3`, 3894 bytes
- `src/components/scanprogress/ScanProgressPreview.tsx` — blob `2aebc28971066fea61d7ed567738a0e392d3336e`, 3826 bytes
- `src/components/scanresult/ResultPreview.tsx` — blob `3f926ca11775344fdc77743fd8a45c99f575c884`, 3370 bytes
- `src/components/ui/sonner.tsx` — blob `957524edbd237ae3dce705e8f916f4d6ee2dbdd0`, 564 bytes
- `src/components/ui/toast.tsx` — blob `2d96b40eb11bd1eb26b659404f69e73a02fcfe78`, 4829 bytes
- `src/components/ui/toaster.tsx` — blob `3f3c878962026b2912d1e3df67c3859fccaa6ad7`, 785 bytes
- `src/components/websitelink/WebsiteLinkPreview.tsx` — blob `00fca866f9717b34cc67b81ab0065f22539a5587`, 2860 bytes
- `src/components/welcome/WelcomePreview.tsx` — blob `dc7bc36a7ebe4feeeb357f035070ad49c349a257`, 2657 bytes
- `src/rn-web/ScreenLoader.tsx` — blob `26b6cb4d5aece75ec35050f259d6f60ae2c7bd83`, 5998 bytes
- `src/rn-web/expo-font-stub.ts` — blob `4804f15ca0fa59604c8659e7b3bc5ee7c6467209`, 730 bytes
- `src/rn-web/native-globals.ts` — blob `47cb6ffe767abae11ad70a027ab3aeabe108a2c7`, 4082 bytes
- `src/rn-web/react-native-shim.ts` — blob `89ab87fc5a40e1d328561ec365b9e0871217499d`, 1236 bytes
- `src/rn-web/webSafeAreaMetrics.ts` — blob `755d3f8068407bbc0485e7b42a900e98612fa8d5`, 768 bytes
- `tsconfig.json` — blob `5ccd0eca6e4d3ca0085e57c9f657a025124f5c94`, 801 bytes

## MVP scope boundary

Use SCR-02–SCR-09 for the three approved capabilities: dashboard, file selection, scan progress, file result, website/link checker, link result, quarantine list and quarantine details. SCR-01 Welcome/Onboarding is an entry-screen reference; its inclusion in the exact MVP reproduction boundary is not established. Do not promote scan history, admin portal, help CMS, device privacy audit, real-time protection, system health or other non-MVP screens solely because they exist in the source repository.