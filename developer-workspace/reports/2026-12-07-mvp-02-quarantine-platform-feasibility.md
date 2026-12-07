# MVP-02 — Web and Android Quarantine Platform Feasibility

**Task:** 5.1 — Web/Android quarantine platform feasibility  
**Date:** 2026-12-07  
**Status:** Partial — documentation-backed feasibility established; target-matrix runtime experiments remain outstanding.  
**Scope:** Storage options, permissions/capabilities, persistence, uninstall/data-clear behaviour, backup implications and restore destinations.  
**Method:** Repository source inspection plus current official platform/library documentation. No product code or platform configuration was changed.

## 1. Executive finding

Both platforms can hold a local quarantine artifact, but the guarantees are materially different.

- **Android:** App-specific internal storage provides a platform-supported, app-private persistent location without a storage permission. It survives ordinary process/app restarts, but app-specific files are removed on uninstall and all app data is removed when the user clears app storage. Android Auto Backup can include ordinary internal files by default, so quarantine backup treatment must be explicitly resolved. SAF provides a user-mediated restore/export destination.
- **Web:** IndexedDB/OPFS can hold origin-private data across normal browser sessions, but browser quota and eviction rules apply. Persistent storage can be requested, not assumed. Clearing site data deletes OPFS. User-visible file access is separately permission-gated, and the Save File Picker is not available in all major browsers; a normal download is the fallback.
- Neither platform provides a basis for claiming device-wide isolation or secure/forensic erasure. Those claims are outside this feasibility finding.

This report does not select a cryptographic design, key lifecycle, retention duration, capacity limit, backup policy or deletion guarantee. Those remain for 5.2 and the required Owner/security review.

## 2. Repository baseline inspected

- Web client: Next.js 16.4 / React 19.3; the browser support matrix is not declared in `apps/web/package.json`.
- Android client: Expo SDK ~58.0.6 / React Native 0.88.0; `apps/android/app.json` configures the `expo-secure-store` plugin with `configureAndroidBackup: true`.
- Current Android file selection uses `expo-document-picker` with `copyToCacheDirectory: false`, wraps the returned URI in Expo File, and reads bytes only through the explicit adapter read method. There is no quarantine storage adapter or app-level persisted URI-grant, destination-write, move or delete workflow in the inspected app code.
- Current Web selection exposes a browser-selected File object and an explicit read method. It does not retain a File System Access API handle or implement durable browser-local storage.
- The current quarantine UI is a truthful unavailable/placeholder surface; no real quarantine service is configured.

Repository evidence:
- `apps/web/package.json`
- `apps/android/package.json`
- `apps/android/app.json`
- `apps/android/App.tsx`
- `apps/android/src/file-selection.ts`
- `apps/web/lib/file-selection.ts`
- `packages/ui-screens/src/QuarantineScreen.tsx`
- `developer-workspace/tasks/implementation-tracker.md`
- `software-rules/OPEN-PROPERTIES.md`
- `product-management/product-rules/contracts/QUARANTINE-FILE-DISPOSITION.md`

The quarantine product contract remains a PM-proposed draft, not an Owner-approved platform design. Its declared boundary explicitly leaves storage mechanism, source removal, encryption/key lifecycle, backup/uninstall policy and web parity unresolved.

## 3. Web feasibility

### 3.1 Candidate storage surfaces

| Surface | What it provides | Feasibility for quarantine |
|---|---|---|
| IndexedDB | Origin-scoped browser storage for structured data and Blob/file data. | Viable for artifact bytes and metadata, subject to origin quota/eviction and site-data clearing. |
| Origin Private File System (OPFS) | Origin-private file/directory storage; not visible as ordinary user files. | Viable as a browser-local artifact store where supported. It is not a user-visible folder and does not grant access to arbitrary device files. |
| File System Access API | User-mediated handles for user-visible files/directories. | Useful for explicit source/destination operations where supported and permitted; not a cross-browser baseline and not an automatic quarantine boundary. |

Official sources:
- MDN, Storage quotas and eviction criteria: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- MDN, Origin Private File System: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
- Chrome for Developers, File System Access API: https://developer.chrome.com/docs/capabilities/web-apis/file-system-access

### 3.2 Permissions and access

- OPFS is private to the page origin and does not require a separate user file-picker permission. It is not visible to the user as a normal filesystem location.
- Access to user-visible files is different: the user selects the file/directory and grants the browser capability. A web app cannot silently read/write arbitrary paths.
- File/directory handles can be stored in IndexedDB, but permissions are not guaranteed to persist between sessions. The app must query permission and request it again where necessary. Chrome's documented implementation may require renewed permission after all tabs for the origin are closed; that behaviour must not be generalized to every browser.
- File System Access APIs require secure contexts and user interaction for picker operations. The Save File Picker is not Baseline and does not work in some widely used browsers.

### 3.3 Persistence and clearing

- Browser storage is best-effort by default. Quota and eviction behaviour differ by browser and can be affected by storage pressure, origin usage and browser policy.
- `navigator.storage.persist()` requests persistent storage. The browser may grant or deny it; a successful grant reduces automatic eviction risk but does not prevent the user from clearing site data.
- Private-browsing storage is usually deleted when the private-browsing session ends.
- Clearing the site's storage deletes OPFS. Origin storage is managed by the browser; there is no product-controlled promise that data survives a user clearing browser/site data.
- PWA/browser uninstall behaviour is not established for a supported ZeroDeck browser matrix. Do not promise a uniform result until tested on the selected browsers and install modes.

Official sources:
- MDN, storage quotas/eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- MDN, StorageManager.persist(): https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
- MDN, OPFS clearing and visibility: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system

### 3.4 Restore destination

- Preferred cross-browser fallback: generate a file for the browser's normal download flow. The browser/user controls the download destination.
- Where supported, `showSaveFilePicker()` lets the user select a destination and returns a file handle. It requires a secure context and user activation, and is not available in all major browsers.
- Chrome documents a download-element fallback for browsers without the Save File Picker; that fallback triggers a download rather than a user-selected overwrite operation.
- A user-visible destination therefore cannot be assumed to be a fixed path or a persistent writable folder.

Official sources:
- MDN, showSaveFilePicker(): https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker
- Chrome for Developers, File System Access API and download fallback: https://developer.chrome.com/docs/capabilities/web-apis/file-system-access

### 3.5 Web feasibility conclusion

Web quarantine is technically feasible only as **origin-private browser storage**, with an explicit fallback/export workflow. It is not equivalent to an Android app-private directory or device-wide isolation. The product must treat storage availability, quota errors, persistence denial, private browsing, site-data clearing and unsupported save-picker operations as real capability states. Browser/version support and PWA uninstall effects remain unverified until the Owner confirms the target matrix and runtime experiments are performed.

## 4. Android feasibility

### 4.1 Candidate storage surfaces

| Surface | What it provides | Feasibility for quarantine |
|---|---|---|
| App-specific internal persistent storage (`filesDir`) | Private to the app; no storage permission required; platform-encrypted on Android 10/API 29 and higher. | The platform-supported candidate for app-managed local quarantine content. |
| App-specific internal cache (`cacheDir`) | Temporary storage; Android may remove it under storage pressure. | Not suitable for durable quarantine artifacts. |
| App-specific external storage | App-scoped storage; can be unavailable if a removable volume is removed; removed on uninstall. | Weaker availability; not a default candidate for irreplaceable quarantine data. |
| Storage Access Framework (SAF) | User selects documents/providers and grants access to selected URIs. Providers can be local, removable or cloud-backed. | Suitable for explicit user-selected restore/export destinations and source-document access; not an app-private quarantine store. |

Official sources:
- Android Developers, app-specific files: https://developer.android.com/training/data-storage/app-specific
- Android Developers, shared documents and SAF: https://developer.android.com/training/data-storage/shared/documents-files

### 4.2 Permissions and provider capabilities

- App-specific internal storage requires no runtime storage permission and is not accessible to other apps through ordinary storage access.
- SAF uses a system picker and user-selected URI grants rather than broad storage permission.
- Persistable SAF URI grants can survive device reboot only when the offered persistable grant is explicitly taken. The current app code does not show an app-level persisted-URI permission lifecycle for quarantine.
- SAF providers differ. Android exposes document flags for supported operations such as write, delete, copy and move. The application must check the actual document/provider capability and handle later provider failures; it must not assume every provider supports all operations.
- A SAF destination may be a cloud-backed provider. A user choosing it does not prove that the restore remains on-device.

Official sources:
- Android Developers, SAF: https://developer.android.com/training/data-storage/shared/documents-files
- Android Intent / persistable URI permission reference: https://developer.android.com/reference/android/content/Intent#ACTION_OPEN_DOCUMENT
- Android DocumentsContract.Document flags: https://developer.android.com/reference/android/provider/DocumentsContract.Document

### 4.3 Persistence, uninstall and data clearing

- App-specific internal files persist across ordinary process death and app restarts as normal app data; cache files do not have the same durability and may be removed under storage pressure.
- Android removes files in app-specific storage when the app is uninstalled.
- Android Settings' Clear storage action permanently deletes all app data. A quarantine stored only in app-private data would therefore not survive that user action.
- Files written through SAF to a location outside app-specific storage remain on the device after the app is uninstalled. This does not make them part of the app-private quarantine boundary or guarantee the app can still access them.
- None of these platform behaviours establishes secure/forensic erasure.

Official sources:
- Android Developers, app-specific storage/uninstall/cache: https://developer.android.com/training/data-storage/app-specific
- Android Help, clear app storage: https://support.google.com/android/answer/15728899
- Android Developers, SAF files survive uninstall: https://developer.android.com/training/data-storage/shared/documents-files

### 4.4 Backup and restore implications

- Android Auto Backup includes files in most app internal-storage directories (including filesDir) by default for participating apps; cache, code-cache and no-backup directories are excluded. Backup can be restored when the app is installed.
- The repository currently sets Expo SecureStore's `configureAndroidBackup: true`. Expo documents this as configuring Auto Backup to exclude SecureStore's encrypted SharedPreferences entries, because Android Keystore entries are removed on uninstall and the restored SecureStore ciphertext cannot be decrypted.
- This configuration is not evidence that a future quarantine artifact directory is excluded from backup. The generated native backup rules have not been inspected in this task. Whether quarantine content or metadata should be backed up is a separate unresolved policy/Owner decision; do not infer it from the SecureStore plugin setting.
- Android Auto Backup has a documented 25 MB per-app-user limit, so it is not a general-purpose large-file quarantine backup mechanism.

Official sources:
- Android Developers, Auto Backup inclusion/exclusion and restore: https://developer.android.com/identity/data/autobackup
- Expo SDK 58 SecureStore: https://docs.expo.dev/versions/v58.0.0/sdk/securestore/

### 4.5 Restore destination

- SAF `ACTION_CREATE_DOCUMENT` launches the system picker and lets the user choose a destination. The destination may be local, removable or cloud-backed depending on the selected provider.
- `ACTION_CREATE_DOCUMENT` does not overwrite an existing file. Android appends a numeric suffix to a duplicate filename. A restore flow must therefore handle destination naming/conflict semantics explicitly.
- Provider flags and actual write/open outcomes must be checked. A provider's capability declaration is not a substitute for handling I/O failure.
- App-private restore is also technically possible inside the app's own private storage, but that would not make the restored file independently user-accessible outside the app.

Official sources:
- Android Developers, create a document with SAF: https://developer.android.com/training/data-storage/shared/documents-files
- Android DocumentsContract.Document: https://developer.android.com/reference/android/provider/DocumentsContract.Document

### 4.6 Android feasibility conclusion

Android has a clearer app-managed private-storage boundary than Web. App-specific internal persistent storage is feasible for a local quarantine store, with no broad storage permission. The trade-off is explicit: uninstall and Clear storage remove that app-private data. SAF supports user-selected restore destinations, but provider capabilities and local-versus-cloud destination vary. Auto Backup behaviour needs an explicit, tested exclusion/inclusion policy before any quarantine adapter is built.

## 5. Cross-platform capability comparison

| Capability | Web | Android |
|---|---|---|
| Private app-managed local storage | Origin-private OPFS/IndexedDB; browser-managed | App-specific internal storage; OS app sandbox |
| Ordinary restart persistence | Yes, subject to browser storage policy | Yes for internal persistent app files |
| Persistence guarantee | Best-effort by default; persistent bucket request may be denied | App data persists until user/system lifecycle actions remove it |
| Storage quota/capacity | Browser- and device-dependent origin quota | Device free-space constraints; internal app storage may be limited |
| Permission for private store | No separate file-picker permission for OPFS | No storage permission for internal app-specific storage |
| User-visible restore | Download fallback; Save File Picker only where supported | SAF Create Document picker |
| Source/user-file permissions | File picker/handle permissions; can need re-request | SAF URI grants; persistable grant must be explicitly taken |
| Provider operation variability | Browser API and browser support variability | SAF provider-specific read/write/delete/copy/move support |
| Clear data | User clearing site data deletes OPFS/IndexedDB origin data | Clear storage permanently deletes app data |
| Uninstall | PWA/browser profile effects not established across a declared target matrix | App-specific files removed; SAF-exported shared files remain |
| Backup/restore | Browser profile/browser backup is browser-managed; no product guarantee established | Auto Backup may include internal files by default; explicit rules required |
| Secure deletion guarantee | Not established | Not established |

## 6. Capability gates required before implementation

These are feasibility consequences, not a new product policy or implementation plan.

1. **Web:** do not enable a browser-local quarantine action when origin storage is unavailable, quota/write fails, persistence state is unknown where the product depends on it, or the selected browser lacks the required storage API. Keep restore export available only through a supported save-picker path or the download fallback.
2. **Android:** do not enable an app-private quarantine action when internal storage cannot be written/read or capacity is insufficient. Do not offer source delete/move unless the selected SAF provider explicitly supports the operation and the operation succeeds.
3. **Both:** a failed or unsupported capability must remain unavailable/inconclusive; it must not be represented as successful quarantine or successful source removal.
4. Do not promise that quarantine survives site-data clearing, Android Clear storage, uninstall, device migration or provider removal.
5. Do not claim device-wide isolation, secure erasure, fixed retention, or cross-platform parity from these platform APIs.

The existing screens currently show quarantine as unavailable; this report does not claim that a complete capability-driven disabled-state implementation has been tested.

## 7. Outstanding experiments and unknowns

The following are still needed to close 5.1:

- Owner-confirmed supported Web browser/version matrix and Android API/device matrix. The repository currently does not declare a supported browser matrix or Android minimum/target API baseline.
- Web runtime checks for OPFS/IndexedDB write-read across reload/browser restart, quota failure, persistence grant/denial, private browsing, clear-site-data, Save File Picker support, download fallback, and permission re-prompt behaviour.
- Android runtime checks for app-private file persistence across process death/restart, low-storage/write failure, Clear storage, uninstall/reinstall, SAF permission persistence/revocation, local and cloud provider restore destinations, duplicate names and provider capability/failure handling.
- Inspect generated Android manifest and backup-rule XML to confirm actual SecureStore exclusions and determine which future quarantine paths would be included by default.
- Verify that unsupported capability states remain disabled in the shipped Web and Android UI. No quarantine implementation or real platform lifecycle test was performed in this task.

## 7A. Owner-confirmed runtime test matrix (2026-12-07)

The Owner approved the following target matrix for the outstanding Task 5.1 runtime experiments:

| Platform | Approved target |
|---|---|
| Desktop Web | Latest stable Google Chrome |
| Desktop Web | Latest stable Microsoft Edge |
| Desktop Web | Latest stable Mozilla Firefox |
| Desktop Web | Latest stable Apple Safari, where macOS runtime access is available |
| Android | Android 10 (API 29) |
| Android | Android 12 (API 31) |
| Android | Android 14 (API 34) |
| Android | Latest stable Android version available when the experiment runs |

Implementation/test caveats established from official documentation and repository inspection:

- The repository uses Expo SDK ~58.0.6, and `apps/android/app.json` does not explicitly declare `minSdkVersion` or `targetSdkVersion`. Expo's SDK 58 reference lists Android 7+ as its supported Android OS range, with compile SDK 37 and target SDK 36. The generated native Gradle configuration must be inspected before stating ZeroDeck's effective minimum; Android 10 remains the Owner-approved baseline in this matrix, not a claim that it is the app's actual minimum. Source: https://docs.expo.dev/versions/v58.0.0/
- The Web suite already uses Playwright. Playwright can exercise Chromium, Firefox and WebKit, and can target branded Chrome and Edge channels. Its WebKit build is not Apple's branded Safari; actual Safari verification must be recorded separately on macOS. Source: https://playwright.dev/docs/browsers
- A WebKit pass must not be reported as an Apple Safari pass. If actual Safari execution is unavailable, record Safari as not tested rather than inferred.
- The approved matrix is a test scope, not a new public product-support promise. It does not change the app's declared minimum OS/browser support policy.

The matrix approval closes the Owner-input dependency. It does not close Task 5.1: lifecycle/provider experiments, generated Android backup-rule inspection and unsupported-state verification are still outstanding.


## 7B. Follow-up repository inspection (2026-12-07)

The approved experiment setup was inspected against the committed Android and Web projects.

- `apps/android/android/app/build.gradle` does not hard-code the effective minimum or target SDK. It reads `rootProject.ext.minSdkVersion` and `rootProject.ext.targetSdkVersion`; the committed module file alone therefore does not establish the resolved values. The actual generated/merged manifest from a successful Gradle build is required.
- The committed `apps/android/android/app/src/main/AndroidManifest.xml` sets `android:allowBackup="true"` and references `@xml/secure_store_backup_rules` and `@xml/secure_store_data_extraction_rules`. Those XML resources are not present in the committed `app/src/main/res/xml` tree. The existing Android E2E workflow runs Expo prebuild with `--clean` before building, so the generated XML must be captured from that build rather than inferred from the checked-in manifest.
- The existing Android emulator workflow builds and runs on API 35 only. It does not currently execute the approved API 29, 31, 34 and latest-stable matrix, and its Maestro flows are UI smoke tests rather than quarantine-storage lifecycle tests.
- The existing Playwright config has no browser project matrix. Its current E2E suite is not evidence of Chrome, Edge, Firefox or Safari storage behaviour. A Playwright WebKit result would still not count as branded Safari.
- Android API 36 (Android 16) is the latest stable Android platform identified in the current Android Developers platform documentation; Android 17 remains a preview in the current release information. The approved "latest stable" slot should therefore use API 36 for this experiment, alongside API 29, 31 and 34. Sources: https://developer.android.com/latest-updates/ and https://developer.android.com/guide/topics/manifest/uses-sdk-element.html

**Evidence boundary:** this is source/configuration inspection only. No emulator lifecycle test or browser storage probe has been run yet. It establishes the concrete gaps the next isolated test harness must cover; it does not change the product configuration or claim a runtime result.

## 8. Explicit exclusions

- No encryption algorithm, cipher/mode, key hierarchy, key protection level, key rotation, recovery or key-loss decision.
- No retention duration, retention start point, expiry behaviour, capacity number or backup policy approval.
- No secure/forensic deletion promise.
- No code, storage adapter, UI change, native configuration change or production experiment.
- No change to the Architect-owned OpenSpec outcome or PM-proposed quarantine contract.

## 9. Official source register

1. MDN — Storage quotas and eviction criteria: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
2. MDN — Origin Private File System: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
3. MDN — StorageManager.persist(): https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
4. MDN — Window.showSaveFilePicker(): https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker
5. Chrome for Developers — File System Access API: https://developer.chrome.com/docs/capabilities/web-apis/file-system-access
6. Android Developers — Access app-specific files: https://developer.android.com/training/data-storage/app-specific
7. Android Developers — Access documents and other files / SAF: https://developer.android.com/training/data-storage/shared/documents-files
8. Android Developers — Auto Backup: https://developer.android.com/identity/data/autobackup
9. Android Developers — DocumentsContract.Document: https://developer.android.com/reference/android/provider/DocumentsContract.Document
10. Android Help — Clear app storage: https://support.google.com/android/answer/15728899
11. Expo SDK 58 — SecureStore: https://docs.expo.dev/versions/v58.0.0/sdk/securestore/

All platform capability statements above are limited to the cited documentation and inspected repository revision. Browser/device-specific behaviour remains unverified until the outstanding runtime matrix is selected and executed.
