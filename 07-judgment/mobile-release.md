# Judgment — mobile release engineering (iOS, Android and cross-platform)

Use this before planning, automating, signing, submitting or troubleshooting any mobile application release to the Apple App Store (including TestFlight) or Google Play. Mobile releases differ fundamentally from web deploys: published app identifiers (Apple Bundle Identifiers and Android `applicationId` values) are immutable once released, signing credentials follow strict platform-specific rotation, revocation, reset and upgrade procedures, store processing and review run asynchronously outside your CI runner, and neither store can remotely downgrade a binary already installed on user devices.

**When this applies:** any native iOS, native Android, Flutter or React Native / Expo product preparing store identities, CI/CD release pipelines, testing tracks, production rollouts or mobile release incident recovery.

**Pairs with:** [`09-CI-CD.md`](../09-CI-CD.md) (progressive phases, verified delivery) · [`ci-hardening.md`](ci-hardening.md) (GitHub Actions trigger trust, least privilege, secrets) · [`incident-response.md`](incident-response.md) (mitigate-first recovery and postmortems) · [`data-protection.md`](data-protection.md) (secret and user-data governance) · [`technologies/swiftui/`](../technologies/swiftui/README.md) (Xcode/SDK pins, `PrivacyInfo.xcprivacy`, App Review content rules) · [`technologies/android/`](../technologies/android/README.md) (target API 36, R8, Baseline Profiles, Android security) · [`technologies/flutter/`](../technologies/flutter/README.md) · [`technologies/react-native/`](../technologies/react-native/README.md).

**Do not duplicate stack craft here:** platform UI, privacy manifests, App Review product rules (2.1, 3.1.1, 4.8, 5.1.1), Android target-API behaviour changes and R8 setup live in [`technologies/swiftui/best-practices.md`](../technologies/swiftui/best-practices.md) § 5 and [`technologies/android/best-practices.md`](../technologies/android/best-practices.md) § 4–5. Open them alongside this guide.

---

## 1. iOS release pipeline

### 1.1 Identity and signing architecture

- **Bundle Identifier (`CFBundleIdentifier`) and App ID:** uniquely identify the app in Apple Developer and App Store Connect. Treat the production Bundle Identifier as permanent once the app record is created for distribution. Register separate Bundle Identifiers for non-production environments (for example `com.example.app.staging` vs `com.example.app`) so test builds install side-by-side.
- **Shared Apple resource boundaries (environment isolation):** separate Bundle Identifiers alone do **not** isolate apps from the same development team that share entitlements. Where a project actually uses these capabilities (do not add capabilities the app does not need), configure distinct non-production and production values for:
  - **App Group identifiers** (`com.apple.security.application-groups`): apps sharing an App Group share its container, shared keychain access groups and IPC ([App Groups entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.application-groups)).
  - **Associated Domains** (`com.apple.developer.associated-domains`): `<service>:<domain>` entries bind universal links, shared web credentials and App Clips to the domain's `apple-app-site-association` file ([Associated Domains entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.associated-domains)).
  - **Keychain Access Groups** (`keychain-access-groups`): apps sharing a keychain access group can read and write the same shared keychain items ([Keychain Access Groups entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/keychain-access-groups)).
- **Certificates and roles:** Apple Development certificates belong to individual developers for device testing; Apple Distribution certificates belong to the team for App Store Connect upload and distribution, and only one of each distribution certificate type (except Developer ID) is allowed per team ([Certificates overview](https://developer.apple.com/help/account/certificates/certificates-overview/)). Only the **Account Holder** or **Admin** can create or revoke distribution certificates ([Revoke a certificate](https://developer.apple.com/help/account/certificates/revoke-a-certificate/)).
- **Provisioning profiles:** bind the App ID, enabled capabilities/entitlements and signing certificate (plus registered test devices for development/ad-hoc distribution). Revoking a certificate invalidates every provisioning profile that contains it; regenerate and repair affected profiles before the next build ([Revoke a certificate](https://developer.apple.com/help/account/certificates/revoke-a-certificate/)).
- **Automatic vs manual CI signing:** Xcode's cloud-managed automatic signing works cleanly for Xcode Cloud and local development; headless third-party CI runners generally require explicit certificate + provisioning profile management (or App Store Connect API–backed signing automation) with deterministic failure when a profile or entitlement drifts.

### 1.2 Build, archive, export and upload lifecycle

- Build with the Release configuration, archive to an `.xcarchive` (`xcodebuild archive` or Xcode Organizer), export a signed `.ipa` using an explicit export options configuration, and preserve **dSYM** symbol files for crash symbolication (upload privately to the product's crash tracker per product `docs/DEPLOYMENT.md`).
- Upload binaries to App Store Connect using Xcode, `altool`, Transporter (GUI or CLI authenticated with App Store Connect API JWTs) or Xcode Cloud ([Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)).
- **Check current SDK and Xcode minimums before every release:** App Store Connect enforces minimum Xcode and SDK versions (at last check: Xcode 26 or later for iOS, iPadOS, watchOS, tvOS and visionOS uploads, and iOS 13+ deployment target for iOS/iPadOS; from April 2027 the 27 SDKs and an iOS/iPadOS 15+ deployment target ([Submitting](https://developer.apple.com/app-store/submitting/), checked 2026-12-24) — [Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/), [Upcoming requirements](https://developer.apple.com/support/upcoming-requirements/)). Re-read the official requirements page before cutting a release.

### 1.3 Version and build numbers

- **`CFBundleShortVersionString`** (marketing version): user-visible string of three period-separated integers (`[Major].[Minor].[Patch]`, numeric `0-9` and `.`) ([CFBundleShortVersionString](https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleshortversionstring)).
- **`CFBundleVersion`** (build string): machine-readable string of one to three period-separated integers (`0-9` and `.`) that uniquely identifies each uploaded build in App Store Connect ([CFBundleVersion](https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleversion), [Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)).
- **Rule:** generate monotonically increasing build numbers (for example tied to a monotonic CI counter or release tag sequence) and never reuse a build number already uploaded to the same version train.

### 1.4 TestFlight internal and external testing

Source: [TestFlight overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/), [Invite external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/).

- **Internal testing:** up to **100** App Store Connect users with access to the app. Builds uploaded as *TestFlight Internal Only* from Xcode or Xcode Cloud can only be distributed to internal groups.
- **External testing:** up to **10,000** external testers per app via email or public link (with optional device/OS criteria). You must create an internal group before creating an external group.
- **TestFlight App Review rule:** **App Review is required for the first build of each version submitted for external testing** to verify compliance with the App Review Guidelines; **subsequent builds of the same version may not require a full review.** Testing starts only after the build is approved.
- **Build lifetime:** each TestFlight build remains available for testing for up to **90 days**. Complete export compliance information before distributing builds.

### 1.5 App Store Connect submission and phased release

- Wait for App Store Connect binary processing to finish before attaching the build to a release version. Confirm metadata, screenshots, age rating, export compliance, App Privacy disclosures aligned with `PrivacyInfo.xcprivacy` and App Review checklist items ([`technologies/swiftui/best-practices.md`](../technologies/swiftui/best-practices.md) § 5).
- **Phased release (updates):** releases an approved update gradually over **7 days** to a random sample of users with automatic updates enabled — **Day 1: 1%, Day 2: 2%, Day 3: 5%, Day 4: 10%, Day 5: 20%, Day 6: 50%, Day 7: 100%** ([Release a version update in phases](https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/)).
  - Any user can still manually download the update from the App Store at any time during phased release.
  - You can **pause** a phased release as often as you need, for **30 days in total** across all pauses, while investigating regressions.
  - Removing the app from sale (including a lapsed Apple Developer Program membership) permanently stops phased release for that version.
- Choose **manual release after approval** (rather than immediate automatic release) for high-risk or backend-coordinated launches so backend migrations and feature flags are live before users receive the binary.

---

## 2. Android release pipeline

### 2.1 Application identity and release build configuration

- **`applicationId` vs `namespace`:** `applicationId` uniquely identifies the app on Android devices and Google Play and **must never change once published** — Google Play treats a different `applicationId` as a brand-new app ([Configure the app module](https://developer.android.com/build/configure-app-module?hl=en)). Keep `namespace` decoupled from `applicationId`, and use `applicationIdSuffix` on debug/staging build types so test builds install side-by-side with production.
- **Release build hardening:** configure the Gradle `release` buildType with code shrinking/obfuscation enabled (R8 full mode — [`technologies/android/best-practices.md`](../technologies/android/best-practices.md) § 4), `debuggable = false`, and verify `targetSdk` against Google Play's current target API deadline. Archive and upload the R8 `mapping.txt` and native debug symbols to Play Console for readable crash/ANR stack traces.

### 2.2 Android signing architecture and Play App Signing

Source: [Sign your app](https://developer.android.com/studio/publish/app-signing?hl=en), [Use Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en).

- **Two-key architecture:** Google Play requires new apps to publish as Android App Bundles (`.aab`) enrolled in **Play App Signing** (admin permission required to configure):
  1. **App signing key** (three keys under quantum-ready hybrid signing: the classical one for devices before Android 17, a new classical one and a post-quantum one): generated or stored by Google inside Google Cloud KMS; used by Google Play to sign the optimized APKs delivered to user devices.
  2. **Upload Key:** generated and held by the team (keystore protected outside source control); used to sign every `.aab` uploaded to Play Console so Google verifies upload authenticity before re-signing with the App Signing Key.
- **Upload key reset and app signing key upgrade:**
  - *Upload key lost or compromised:* you are **not** locked out of the app — generate a new upload keystore, export its public certificate to PEM (`keytool -export -rfc …`), and submit **Request upload key reset** in Play Console under Play App Signing ([Use Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)).
  - *App signing key compromised or needs strengthening:* under Play App Signing, you can request an annual **Upgrade key** in Play Console (`Play App Signing` → `Upgrade key`); Android 17 (API 37+) enforces the upgraded quantum-ready hybrid key (APK Signature Scheme v3.2), Android 13–16 (API 33–36) enforce the latest classical key (v3.1), and Android 7–12 (API 24–32) validate updates via Google Play Protect while older versions (API 32 and lower) still recognize only the legacy key for shared-key features such as custom permission sharing. Afterwards register the fingerprints of the new keys with every API provider and in `assetlinks.json`, and keep the old one ([Use Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)).
  - *Legacy non-enrolled apps:* losing a self-managed app signing key outside Play App Signing permanently prevents shipping updates under that `applicationId`.

### 2.3 AAB generation, local validation (`bundletool`) and Play distribution testing

- Build release bundles with Gradle (`./gradlew bundleRelease`), which is mandatory for new Google Play apps since August 2021 (and TV apps since June 2023); the maximum compressed download size for a base module generated from an AAB is **500 MB**, and the maximum cumulative compressed download any individual device receives is **4 GB**; apps and games that need more than the 500 MB base-module limit use Play Feature Delivery or Play Asset Delivery ([Android App Bundle FAQ](https://developer.android.com/guide/app-bundle/faq), checked 2026-12-05).
- **Local AAB and split validation (`bundletool`):** devices cannot install `.aab` files directly. Use `bundletool build-apks` (passing `--ks`, `--ks-pass`, `--ks-key-alias`, `--key-pass` so the generated APK set is signed with your local/upload key rather than a debug key) and `bundletool install-apks` on a connected device or emulator to validate split APKs, dynamic features, resource shrinking and R8 rules locally ([bundletool](https://developer.android.com/tools/bundletool?hl=en)). **Do not treat local `bundletool` validation as proof of production Play signing identity:** when Play App Signing uses a separate Upload Key, locally generated APKs carry the local/upload signature rather than Google Play's App Signing Key signature, cannot test an in-place upgrade over a Play-installed app, and can behave differently with certificate-bound APIs.
- **Play distribution verification (internal testing track):** before promoting to closed/open/production tracks, validate the actual Play-signed artifact through Google Play:
  1. Upload the signed `.aab` to an **internal testing track** so Google Play generates and re-signs the delivered APKs with the **App Signing Key** (distinct from the **Upload Key**).
  2. Verify that **every app signing key fingerprint** on Play Console's Play App Signing page (three under hybrid signing; never the Upload Key) is registered with each certificate-bound API and listed in `assetlinks.json` for Android App Links; with one missing, sign-in, maps or links fail only on some Android versions ([Use Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)).
  3. Install and test the Play-delivered APK on a physical device.
  4. Test an **in-place upgrade** over a previously Play-distributed version to confirm data migration, signing continuity and `versionCode` progression.

### 2.4 Versioning (`versionCode` and `versionName`)

Source: [Version your app](https://developer.android.com/studio/publish/versioning?hl=en).

- **`versionCode`:** positive integer used internally by Android and Google Play to determine upgrade order and **prevent downgrades** (Android refuses to install an APK with a lower `versionCode` than the installed version). Each successive release must use a greater value; you cannot reuse an already-uploaded `versionCode`, and Google Play's maximum allowed value is **`2100000000`**.
- **`versionName`:** user-visible version string (for example Semantic Versioning). Keep it aligned with product release notes and crash-reporting release tags.

### 2.5 Google Play testing tracks and production rollout

Source: [Set up an open, closed, or internal test](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en), [App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en), [Release app updates with staged rollouts](https://support.google.com/googleplay/android-developer/answer/6346149?hl=en), [Android vitals](https://developer.android.com/google/play/vitals?hl=en).

- **Testing tracks:**
  - **Internal testing:** up to **100** testers for fast QA smoke checks; can run before full store setup and concurrently with closed/open tracks.
  - **Closed testing:** controlled tester groups (email lists or Google Groups) for pre-release validation.
  - **New personal account prerequisite:** developers with **personal Google Play Console accounts created after November 13, 2023** must run a **closed test with a minimum of 12 testers opted in continuously for at least 14 days**, then apply for production access on the Play Console Dashboard (answering app design, testing and production-readiness questions). Account for this 14-day window in launch schedules — internal testing does not satisfy it.
  - **Open testing:** public opt-in beta track.
  - **Production:** public release track.
- **Verified developer:** since 30 September 2026 an app of a developer who has not proved their identity and registered the app cannot be installed from the participating stores, Google Play among them, in Brazil, Indonesia, Singapore and Thailand; in 2027 this extends to all apps on certified Android devices worldwide, those from your own site included ([Android developer verification](https://developer.android.com/developer-verification), checked 2026-12-24). Register every `applicationId` with its signing key before launch; an organisation needs a D-U-N-S number first, which can take 28 days.
- **Staged rollout and monitoring:**
  - Staged rollouts apply to **app updates only** — never to an app's first production publish (including pre-registration launches).
  - Start at a small percentage (for example 1–5% → 10–20% → 50% → 100%). **Google Play never increases a staged rollout percentage automatically**; an authorized human must monitor **Android vitals** core vitals (user-perceived crash rate, user-perceived ANR rate, excessive partial wake locks, memory usage, bitmap memory usage — all of which affect Play visibility) and crash telemetry before advancing the rollout.
  - Country-targeted staged rollouts are supported on production updates, but once a staged rollout starts, countries cannot be removed from it.
- **CI publishing:** use the [Google Play Developer API](https://developers.google.com/android-publisher/getting_started?hl=en) with a dedicated Google Cloud **service account** (recommended for server-to-server CI) granted least-privilege app release permissions in Play Console — prefer uploading to an internal track or as a draft release, requiring human review before production rollout.

---

## 3. Cross-platform release boundaries (Flutter, Kotlin Multiplatform and React Native / Expo)

Before committing to a framework, use the [cross-platform mobile comparison](https://kotlinlang.org/docs/multiplatform/cross-platform-mobile-development.html) (checked 2026-12-19). For each required capability, record the supported target, native dependency, team owner, failure behavior and proof on a release build. Evaluate existing native code, accessibility, performance on representative hardware and upkeep of platform integrations. Treat vendor case studies as examples. Measure the product's own critical path.

| Common mistake | Decision test |
|---|---|
| Choosing by percentage of shared code | Prototype the hardest native interaction, including denial and recovery. Reject options that miss a required target |
| Equating screen parity with identical controls | Keep the outcome consistent and test back navigation, permissions and assistive input per OS |
| Counting one green build as mobile readiness | Require signed install, upgrade and smoke results for each store and test a rollback path |

For [Kotlin Multiplatform](../technologies/kotlin-multiplatform/best-practices.md#5-starting-or-migrating), decide how much to share before selecting UI tooling. For [Flutter](../technologies/flutter/best-practices.md#6-flutterfire), confirm plugin support independently of SDK targets.

Cross-platform frameworks streamline building shared UI/business logic and orchestrating artifacts, but **neither Flutter nor React Native / Expo eliminates native iOS and Android release responsibilities**. Never design a release plan as if one generic CI job works identically across both stores.

| Responsibility | Cross-platform layer (Flutter / React Native / Expo) | Native responsibility that always stays platform-specific |
|----------------|------------------------------------------------------|-----------------------------------------------------------|
| **App identity** | Single config entry point (`pubspec.yaml` / `app.json` / `app.config.*`) | Separate immutable Apple Bundle ID (`ios/`) and Google `applicationId` (`android/`); separate store records |
| **Artifact build** | `flutter build appbundle` / `flutter build ipa`; RN Gradle & Xcode builds; Expo `eas build` | Native Xcode + iOS SDK minimum (macOS build host or cloud runner) and Gradle/AGP + `targetSdk` minimum |
| **Code signing** | Optional orchestration (Fastlane Match, EAS managed or local credentials) | Apple Distribution cert + Provisioning Profiles + ASC API key; Google Play App Signing + Upload Keystore + Play Service Account |
| **Versioning** | Shared version string mapped to both platforms (`--build-name` / `--build-number` or `app.json`) | Separate monotonic rules: Apple `CFBundleVersion` (1–3 ints) vs Android `versionCode` (int ≤ `2100000000`) |
| **Store compliance & privacy** | Cross-platform libraries still bundle native SDKs | Apple `PrivacyInfo.xcprivacy`, App Privacy labels & App Review; Google Play Data Safety, target API & personal-account closed testing |
| **Testing & rollout** | Shared QA scripts & crash-tracker tagging | TestFlight (internal/external + first-build-of-version review) & Apple 7-day phased release vs Play tracks & manual staged rollouts |

### Framework-specific release rules

- **Flutter** ([Android deployment](https://docs.flutter.dev/deployment/android), [iOS deployment](https://docs.flutter.dev/deployment/ios), [Continuous delivery](https://docs.flutter.dev/deployment/cd)):
  - Never commit `android/key.properties` or the `.jks` upload keystore to version control; inject them in CI from encrypted secrets.
  - Pair `flutter build appbundle` and `flutter build ipa` with explicit `--build-name` and `--build-number` values sourced from the release pipeline rather than manual edits.
  - Follow native Xcode signing and Play App Signing rules when wiring Fastlane or GitHub Actions.
- **React Native & Expo** ([RN Android publishing](https://reactnative.dev/docs/signed-apk-android), [RN iOS publishing](https://reactnative.dev/docs/publishing-to-app-store), [EAS Build](https://docs.expo.dev/build/introduction/), [EAS Submit](https://docs.expo.dev/deploy/submit-to-app-stores/), [App Credentials](https://docs.expo.dev/app-signing/app-credentials/), [EAS Update](https://docs.expo.dev/eas-update/introduction/)):
  - Bare React Native projects follow the native Xcode release scheme and Gradle Play App Signing workflows directly.
  - Expo projects using **EAS Build / EAS Submit** may use EAS-managed remote credentials or local credentials, but the underlying Apple Developer account, ASC API key, Google Play Upload Key and Google Service Account security boundaries still apply.
  - **Over-the-air (OTA) JS updates (for example EAS Update):** only update non-native assets (JavaScript, styling, images) compatible with the installed native runtime. OTA updates **cannot** change native code, SDKs, permissions or entitlements, and must stay strictly inside Apple [App Review Guidelines § 2.5.2](https://developer.apple.com/app-store/review/guidelines/) (no downloading/executing code that introduces or changes app features or functionality) and Google Play's [Device and Network Abuse policy](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) (no self-updates outside Google Play or unauthorized executable code). Never treat OTA updates as a substitute for a native store release pipeline.

---

## 4. Signing and credential security

Pairs with [`ci-hardening.md`](ci-hardening.md) and [`data-protection.md`](data-protection.md).

1. **Zero signing material in source control:** never commit `.p12`, `.cer`, `.mobileprovision`, `.p8`, `.jks`, `.keystore`, `key.properties`, Google service-account JSON keys or key passphrases. Add explicit `.gitignore` entries and verify secret scanning runs on every PR (`09-CI-CD.md`).
2. **CI secret vaults and runner hygiene:**
   - Store signing credentials and store API keys only in protected CI environments (such as GitHub Actions `production` environment with required human reviewers) or a cloud secret manager.
   - Never run release-signing workflows on `pull_request_target` or fork pull requests; PR checks run unsigned or debug builds without production signing secrets ([`ci-hardening.md`](ci-hardening.md)).
   - On macOS runners, create a temporary ephemeral Keychain for the build, import the `.p12` certificate into it, and delete both the temporary Keychain and all decoded credential files in an `if: always()` cleanup step. Never enable shell trace (`set -x`) around secret decoding or signing commands.
3. **Separate development/staging and production credentials:** use distinct Bundle IDs / `applicationId` suffixes, separate backend API environments, separate push notification keys, and separate signing/upload credentials where supported so a test compromise never touches production distribution.
4. **Enforce least-privilege access boundaries:**
   - **Apple:** require 2FA on all accounts; reserve Account Holder / Admin for certificate governance. Use **App Store Connect API keys** rather than personal Apple IDs in CI. Remember that **Team API keys** grant their assigned role across **all apps** in the team (not isolated to one app), while **Individual API keys** follow the user's app-scoped permissions (but cannot access Provisioning endpoints or `notaryTool`); private `.p8` keys are downloadable **once only** and Apple keeps no copy — store immediately in the encrypted vault and revoke on suspected compromise ([Creating API keys](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api)).
   - **Google Play:** enforce 2-Step Verification for all Play Console users ([Use Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)); scope CI Google Cloud service accounts strictly to the target app(s) and required release permissions (avoid granting account-wide admin rights to CI).
5. **Backup, rotation and recovery readiness:**
   - Maintain an encrypted, access-controlled backup of the Android Upload Keystore (and its alias/passwords) plus certificate/key inventory (owner, creation date, expiry date, rotation runbook) in the organization's secret vault — never on a single developer's laptop.
   - Distinguish immutable app identifiers (`CFBundleIdentifier` / `applicationId`) from replaceable signing credentials: track expiration dates on Apple Distribution certificates and provisioning profiles (Account Holder/Admin revokes, re-issues and repairs affected profiles), rotate ASC API keys and Google service-account keys on personnel changes or scheduled cadence, and document Play Upload Key Reset and Play App Signing key upgrade procedures before launch.
   - **Post-rotation / post-reset recovery verification (required before considering recovery complete):** update all affected CI secret-vault entries, remove stale credentials from active CI configurations, rebuild signing assets and provisioning profiles where required, verify ephemeral macOS Keychain creation and `if: always()` cleanup without exposing any secret in logs, and complete a controlled release verification through a **non-production distribution path of the affected production app identity** (for example that app's TestFlight Internal group or Google Play internal testing track), using the **rotated production credentials** — a successful staging distribution does not prove production credentials when staging and production use separate signing material.

---

## 5. Release quality gates (pre-release and post-release)

Extend [`09-CI-CD.md`](../09-CI-CD.md) Principle 8 to mobile stores: **an upload command exiting `0` is never proof that a release is live or safe.** Classify every release step into one of four distinct categories and never blur them:

| Category | Pre-release checks | Post-release checks |
|----------|--------------------|---------------------|
| **Automated CI checks** | Lint, static analysis, unit/widget/UI tests, secret scan, dependency audit; clean Release build for **each platform the product ships**; monotonic build number / `versionCode` check. **iOS-only when shipping iOS:** `.ipa` build, dSYM artifact capture, `PrivacyInfo.xcprivacy` sanity. **Android-only when shipping Android:** `.aab` build, R8 `mapping.txt` capture, `bundletool` local APK-set check, manifest sanity | Automated upload of symbolication artifacts that exist for shipped platforms (dSYM and/or R8 mapping) to the crash tracker; synthetic backend health checks for endpoints called by the new app version |
| **Human approval gates** | Verify release notes, screenshots, metadata, App Privacy / Play Data Safety disclosures match actual behaviour; QA sign-off on TestFlight / Play Closed track; explicit approval on protected CI `production` environment (`workflow_dispatch`); verify backend contract deployed first when required (`09-CI-CD.md`) | Explicit owner/release-manager decision to trigger manual store release (if held after approval); explicit manual progression of Google Play staged rollout percentages; decision to pause Apple phased release or halt Play rollout if vitals degrade |
| **Store-controlled processes** | App Store Connect asynchronous binary processing; TestFlight first-build-of-version App Review; full App Store Review; Google Play pre-launch report & Play review; new personal-account 14-day / 12-tester closed-test verification | App Store 7-day phased-release distribution timing; Google Play staged-rollout propagation to eligible devices; CDN caching of store listings |
| **Cannot safely be assumed successful** | Upload CLI returning success ≠ App Store Connect processing passed; submission accepted ≠ review approved; passing debug/emulator tests ≠ passing R8-shrunk / Release-signed physical device tests | Release approved ≠ 100% of users on the new binary; pausing phased release ≠ blocking manual App Store downloads; halting a rollout ≠ uninstalling or downgrading already-installed devices |

**Hard rule:** never configure a CI workflow to automatically push a freshly merged commit straight to public 100% production release on Apple App Store or Google Play without an explicit human approval gate and verified testing-track proof ([SF-07](../DECISIONS.md#sf-07-candor)).

---

## 6. Failure handling, diagnostics and rollback constraints

### Hard mobile rollback constraint

Neither the Apple App Store nor Google Play can remotely downgrade or uninstall an app binary already installed on user devices (Android enforces `versionCode` monotonicity at install time, and halting a Play staged rollout leaves already-updated users on that version; pausing an Apple phased release leaves updated users on that version and still permits manual downloads). **Mobile recovery is always forward-only:** stop new exposure, mitigate server-side where possible, and ship a fixed build with a higher `CFBundleVersion` / `versionCode`.

### Failure scenarios and recovery decisions

| Scenario | Diagnostics | Recovery and prevention |
|----------|-------------|-------------------------|
| **CI signing, certificate or keystore failure** | Inspect signing logs (never printing secret values): check expired/revoked Apple Distribution certificate, missing entitlement in provisioning profile, wrong Bundle ID / `applicationId`, corrupted base64 keystore or wrong key alias/password | Regenerate invalid provisioning profiles after certificate renewal; verify keystore integrity locally; keep ephemeral Keychain setup and cleanup deterministic |
| **Asynchronous store processing / validation rejection** | Check App Store Connect build status & notification email or Play Console release warnings: outdated Xcode/SDK or `targetSdk`, missing `PrivacyInfo.xcprivacy` required-reason API declarations, invalid icon/entitlement, reused build number / `versionCode`, or oversized bundle | Fix root cause, increment build number / `versionCode` (never reuse), re-run local release validation (`bundletool` / Archive validation), and upload a new build |
| **App Review or Play Policy rejection** | Read the exact guideline or policy citation in App Store Connect Resolution Center or Play Console Policy Status; check whether reviewers lacked a working demo account/demo mode, hit a broken URL, or flagged permissions/monetization/privacy disclosures | Fix the underlying defect (or supply missing review credentials/explanation); submit a new build with incremented version/build number if code changed, or reply cleanly with reproducible evidence before appealing |
| **Lost or compromised signing credential** | Identify blast radius immediately: Apple Distribution cert, ASC API `.p8` key, Google Play Upload Key, Play App Signing key or Play Service Account JSON | **ASC API key / Play Service Account:** revoke/delete immediately in console and issue a replacement.<br>**Apple Distribution cert:** Account Holder/Admin revokes and issues a new cert, then repairs invalidated provisioning profiles.<br>**Google Play Upload Key:** generate a new upload keystore and submit **Request upload key reset** in Play Console.<br>**Play-managed App Signing Key:** request an annual **Upgrade key** in Play Console (note API-level enforcement limits on Android 12 and lower), then register the new fingerprints with every API provider and in `assetlinks.json`.<br>**Recovery closeout:** update CI secret-vault entries, remove stale credentials from active CI configs, rebuild affected signing assets/profiles, verify ephemeral Keychain setup/cleanup with no secret logging, and verify a controlled non-production distribution run before closing.<br>Record the incident per [`data-protection.md`](data-protection.md) and [`incident-response.md`](incident-response.md). |
| **Post-release crash, ANR or functional regression** | Monitor crash tracker (with symbolicated dSYM / deobfuscated R8 traces), Android vitals core vitals, support reports and backend error rates immediately after rollout | **1. Stop new exposure:** pause Apple phased release (up to 30 days in total) and/or **Halt rollout** on Google Play. Remember pausing an Apple phased release stops automatic rollout only — anyone can still manually download the update from the App Store.<br>**2. Emergency iOS availability decision (only for severe regressions where manual storefront downloads are unacceptable):** with explicit **human authorization** (Account Holder, Admin or App Manager), removing the app from sale stops new App Store storefront downloads across all regions within 24 hours; it is **not** a normal or reversible rollback — existing users keep the installed version (and continue to receive updates and can redownload from purchase history while contracts remain active), phased release stops permanently for that version, and reinstating the app exposes that version to **all users immediately** regardless of prior rollout percentage; resuming a controlled rollout requires submitting a new version with phased release enabled ([Manage availability](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-for-your-app-on-the-app-store/), [Phased release](https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/)).<br>**3. Mitigate fast:** disable offending server-side feature flags or kill switches; keep backend backward-compatible with both the broken and previous binaries.<br>**4. Ship forward fix:** test fix on physical release build; for iOS increment **both** `CFBundleShortVersionString` and `CFBundleVersion` and create the matching new App Store Connect version (a build-number-only bump cannot open a new store version when that marketing version is already live — [Create a new version](https://developer.apple.com/help/app-store-connect/update-your-app/create-a-new-version/)); for Android increment `versionCode` (and `versionName` when the user-visible release changes); verify on TestFlight / Play Internal track; submit hotfix (check Apple App Store Connect support for expedited review eligibility only for critical issues).<br>**5. Learn:** run a blameless postmortem ([`incident-response.md`](incident-response.md)) and add a regression test or pre-release gate. |

---

## 7. Sources (checked 2026-12-04)

All facts in this guide were verified directly against primary Tier-1 official documentation on **2026-12-04**, or on the later date written beside them ([SF-37](../DECISIONS.md#sf-37-nothing-enters-the-kit-without-a-trusted-relevant-and-current-source)). Re-verify store deadlines, review rules and SDK minimums on these official pages before every release.

| Platform | Topic | Official URL | Checked |
|----------|-------|--------------|---------|
| Apple / iOS | Distributing your app for beta testing and releases | https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases | 2026-12-04 |
| Apple / iOS | Certificates overview | https://developer.apple.com/help/account/certificates/certificates-overview/ | 2026-12-04 |
| Apple / iOS | Revoke a certificate | https://developer.apple.com/help/account/certificates/revoke-a-certificate/ | 2026-12-04 |
| Apple / iOS | Creating API keys for App Store Connect API | https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api | 2026-12-04 |
| Apple / iOS | Upload builds (Xcode, altool, Transporter, minimums) | https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/ | 2026-12-04 |
| Apple / iOS | Upcoming App Store requirements | https://developer.apple.com/support/upcoming-requirements/ | 2026-12-04 |
| Apple / iOS | `CFBundleShortVersionString` | https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleshortversionstring | 2026-12-04 |
| Apple / iOS | `CFBundleVersion` | https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleversion | 2026-12-04 |
| Apple / iOS | TestFlight overview | https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/ | 2026-12-04 |
| Apple / iOS | Invite external testers (TestFlight) | https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/ | 2026-12-04 |
| Apple / iOS | Release a version update in phases | https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/ | 2026-12-04 |
| Apple / iOS | Manage availability for your app on the App Store (remove from sale) | https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-for-your-app-on-the-app-store/ | 2026-12-04 |
| Apple / iOS | App Groups entitlement (`com.apple.security.application-groups`) | https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.application-groups | 2026-12-04 |
| Apple / iOS | Associated Domains entitlement (`com.apple.developer.associated-domains`) | https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.associated-domains | 2026-12-04 |
| Apple / iOS | Keychain Access Groups entitlement (`keychain-access-groups`) | https://developer.apple.com/documentation/bundleresources/entitlements/keychain-access-groups | 2026-12-04 |
| Apple / iOS | App Review Guidelines (§ 2.5.2 and store compliance) | https://developer.apple.com/app-store/review/guidelines/ | 2026-12-04 |
| Android / Play | Configure the app module (`applicationId` vs `namespace`) | https://developer.android.com/build/configure-app-module?hl=en | 2026-12-04 |
| Android / Play | Sign your app | https://developer.android.com/studio/publish/app-signing?hl=en | 2026-12-04 |
| Android / Play | Use Play App Signing (and upload key reset) | https://support.google.com/googleplay/android-developer/answer/9842756?hl=en | 2026-12-04 |
| Android / Play | About Android App Bundles (AAB) | https://developer.android.com/guide/app-bundle?hl=en | 2026-12-04 |
| Android / Play | `bundletool` reference | https://developer.android.com/tools/bundletool?hl=en | 2026-12-04 |
| Android / Play | Version your app (`versionCode` and `versionName`) | https://developer.android.com/studio/publish/versioning?hl=en | 2026-12-04 |
| Android / Play | Set up an open, closed, or internal test | https://support.google.com/googleplay/android-developer/answer/9845334?hl=en | 2026-12-04 |
| Android / Play | App testing requirements for new personal developer accounts | https://support.google.com/googleplay/android-developer/answer/14151465?hl=en | 2026-12-04 |
| Android / Play | Release app updates with staged rollouts (and halt rollout) | https://support.google.com/googleplay/android-developer/answer/6346149?hl=en | 2026-12-04 |
| Android / Play | Android vitals | https://developer.android.com/google/play/vitals?hl=en | 2026-12-04 |
| Android / Play | Google Play Developer API — Getting started | https://developers.google.com/android-publisher/getting_started?hl=en | 2026-12-04 |
| Android / Play | Google Play Device and Network Abuse policy | https://support.google.com/googleplay/android-developer/answer/16559646?hl=en | 2026-12-04 |
| Flutter | Build and release an Android app | https://docs.flutter.dev/deployment/android | 2026-12-04 |
| Flutter | Build and release an iOS app | https://docs.flutter.dev/deployment/ios | 2026-12-04 |
| Flutter | Continuous delivery with Flutter | https://docs.flutter.dev/deployment/cd | 2026-12-04 |
| React Native | Publishing to Google Play Store (official docs source) | https://reactnative.dev/docs/signed-apk-android | 2026-12-04 |
| React Native | Publishing to Apple App Store (official docs source) | https://reactnative.dev/docs/publishing-to-app-store | 2026-12-04 |
| Expo | EAS Build introduction | https://docs.expo.dev/build/introduction/ | 2026-12-04 |
| Expo | Submit to app stores (EAS Submit) | https://docs.expo.dev/deploy/submit-to-app-stores/ | 2026-12-04 |
| Expo | App signing credentials | https://docs.expo.dev/app-signing/app-credentials/ | 2026-12-04 |
| Expo | EAS Update introduction | https://docs.expo.dev/eas-update/introduction/ | 2026-12-04 |
