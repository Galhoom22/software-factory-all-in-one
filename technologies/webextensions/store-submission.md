# Browser extensions — store submission checklists

Pre-submit gates for **Chrome Web Store**, **Firefox AMO**, **Microsoft Edge Add-ons**, and **Safari (App Store / Developer ID)**. Re-verify each linked official page in the same session before a real upload — policies move. Architecture and security defaults stay in [`best-practices.md`](best-practices.md).

**Checked:** 2026-12-05.

## Shared (every store)

- [ ] Feature set matches the listing: single clear purpose; no hidden behaviour.
- [ ] Manifest V3; package loads and works when sideloaded / unpacked before upload.
- [ ] Permissions and host permissions are the **minimum** needed; optional grants requested at use time.
- [ ] No remotely executed extension logic (except APIs a store explicitly allows); code in the package is reviewable.
- [ ] Privacy policy URL accurate if any data leaves the device; listing privacy fields match the policy and the code.
- [ ] No secrets, API keys or production tokens in the zip.
- [ ] Version in the manifest (or App Store build) **increments** for every new upload.

## Chrome Web Store

Official: [Prepare your extension](https://developer.chrome.com/docs/webstore/prepare) · [Program policies](https://developer.chrome.com/docs/webstore/program-policies) · [MV3 code requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements) · [Listing requirements](https://developer.chrome.com/docs/webstore/program-policies/listing-requirements) · [Review process](https://developer.chrome.com/docs/webstore/review-process) · [2026 policy updates](https://developer.chrome.com/blog/cws-policy-updates-2026) (enforcement from **2026-08-01** for the July 2026 updates).

- [ ] Developer account ready; 2FA on the publishing account ([Stay secure](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure)).
- [ ] Manifest: `name`, `version`, `icons`, `description` (≤132 characters) checked — dashboard cannot edit uploaded manifest metadata; typos need a new version ([Prepare](https://developer.chrome.com/docs/webstore/prepare)).
- [ ] ZIP has `manifest.json` at the **root** (not nested in a folder).
- [ ] Listing: accurate title, description, screenshots; no keyword spam or misleading metadata ([Listing requirements](https://developer.chrome.com/docs/webstore/program-policies/listing-requirements)).
- [ ] Single purpose disclosed; Limited Use and disclosure rules for any collected data; re-read the July 2026 updates (predictive markets, AI-guardrail circumvention bans, disclosure on data-practice changes).
- [ ] Full functionality discernible from submitted code; no remote logic except permitted APIs (Debugger / User Scripts) as documented ([MV3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)).
- [ ] Broad host permissions and sensitive permissions justified — expect longer review ([Review process](https://developer.chrome.com/docs/webstore/review-process)).

## Firefox (addons.mozilla.org)

Official: [Submitting an add-on](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/) · [Add-on policies](https://extensionworkshop.com/documentation/publish/add-on-policies/) · [Source code submission](https://extensionworkshop.com/documentation/publish/source-code-submission/) · MDN [`browser_specific_settings`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings).

- [ ] `browser_specific_settings.gecko.id` set for signing; `data_collection_permissions` declared when required for new AMO submissions.
- [ ] Works as described; **testing notes** (and test credentials if login is required) in reviewer notes ([Policies § Submission](https://extensionworkshop.com/documentation/publish/add-on-policies/)).
- [ ] If minified, bundled or generated: upload **source package** + reproducible **build instructions**; no obfuscation; dependencies via official package managers or included ([Source code submission](https://extensionworkshop.com/documentation/publish/source-code-submission/)).
- [ ] Privacy policy checked when data is transmitted off-device ([Submitting](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/)).
- [ ] Resubmissions after corrections do **not** mix unrelated changes.
- [ ] Package under AMO size limits (200 MB at check date); validator warnings treated seriously before continue.

## Microsoft Edge Add-ons

Official: [Publish an extension](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension) · [Developer policies](https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies) · [Curation / review](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/add-ons-curation).

- [ ] Working prototype zipped; Partner Center listing complete.
- [ ] Single purpose; accurate metadata; no obfuscated code (in-package or fetched) ([Developer policies](https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies)).
- [ ] Minimal permissions; `declarativeNetRequest` rules declared in-package (not imported remotely unless necessary and allowed).
- [ ] Browser setting changes (NTP, search, homepage) only with clear, reversible user consent and disclosure in the listing.
- [ ] Test account / credentials for reviewers when the extension needs sign-in.
- [ ] Privacy policy and sensitive-data handling match the policies (consent, encrypted transport).

## Safari (Apple)

Official: [Distributing your Safari web extension](https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension) · [Packaging with App Store Connect](https://developer.apple.com/documentation/safariservices/packaging-and-distributing-safari-web-extensions-with-app-store-connect) · [Notarizing macOS software](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution) · Safari extension guidelines on [developer.apple.com/safari/extensions](https://developer.apple.com/safari/extensions/).

- [ ] Apple Developer Program membership; extension ships **inside** a signed app (macOS / iOS / visionOS as applicable).
- [ ] **App Store path:** archive → App Store Connect → App Review; Mac App Store distribution does **not** need separate notarization (store process covers equivalent checks).
- [ ] **Outside Mac App Store (macOS):** Developer ID signature + **notarization** + staple; Hardened Runtime and secure timestamp as required by the notary service.
- [ ] Unsigned copies only for documented beta testing with instructions to enable unsigned extensions — not for general users.
- [ ] Product page / metadata ready; Universal Purchase considered if the same extension spans platforms.

## Automated checks

- Load and exercise the build with [`test-harness.md`](test-harness.md) before you start a checklist. That harness drives Chromium and Firefox only: for Safari, [load the build in Safari](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension) and walk the critical path by hand, with the containing app when the extension talks to it.
