# Judgment — hybrid desktop release (signing, installers, notarization)

Use this before packaging, signing, notarizing or shipping an **Electron** or **Tauri** (or similar hybrid) desktop app for Windows, macOS or Linux. Unsigned or un-notarized builds are blocked or warned by the OS; auto-update only works when signatures verify.

**When this applies:** release pipelines for hybrid desktop products; choosing certificate types; CI secrets for signing; first public installer.

**Pairs with:** [`09-CI-CD.md`](../09-CI-CD.md) · [`ci-hardening.md`](ci-hardening.md) · [`technologies/electron/`](../technologies/electron/README.md) · [`technologies/tauri/`](../technologies/tauri/README.md) · Apple [Notarizing macOS software](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution).

**Do not duplicate** Electron/Tauri security checklists or IPC craft here — open those packs for runtime hardening. This guide is the **release rail**.

**Last checked:** 2026-12-05.

---

## 1. Rules that apply on every platform

1. **Sign every artifact users download** (installer and app binary). Treat unsigned distribution as a prototype only.
2. **Secrets stay in CI secret stores** — never in the repo, never in chat. Prefer cloud HSM / Azure Artifact Signing (formerly Trusted Signing; only organisations in the USA, Canada, the EU and the UK and individuals in the USA and Canada, elsewhere an OV certificate on a cloud HSM: [options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options)) / App Store Connect API keys over long-lived exported `.pfx` on disk when the org can.
3. **One publisher identity across releases** so SmartScreen / Gatekeeper reputation can accumulate; rotating certificates without a plan resets trust.
4. **Auto-update verifies signatures** — ship update feeds only after signed installers verify on a clean machine.
5. **Test the install path** on a machine that has never seen the cert (VM): warning dialogs, Gatekeeper, SmartScreen, uninstall.

---

## 2. Windows (Authenticode)

Official / tooling: [Electron — Code signing](https://www.electronjs.org/docs/latest/tutorial/code-signing) · [electron-builder Windows signing](https://www.electron.build/docs/features/code-signing/code-signing-win/) · [Tauri — Windows code signing](https://v2.tauri.app/distribute/sign/windows/).

- Obtain a code-signing certificate from a public CA (OV or EV). After mid-2023 industry changes, many CAs issue keys only on hardware tokens / cloud HSM — follow the **issuer’s** current guide; do not assume a software `.pfx` is still available. A certificate issued since 1 March 2026 lives at most 460 days ([CA/Browser Forum](https://cabforum.org/working-groups/code-signing/requirements/), checked 2026-12-24): plan its renewal, and keep the publisher name the same.
- Sign **every** produced `.exe` / installer (NSIS, MSI, AppX/MSIX as used). Dual SHA-1+SHA-256 is common for broader Windows coverage where the tool supports it; MSI/AppX often SHA-256-only.
- **SmartScreen:** a new publisher may show warnings until reputation builds; EV no longer guarantees an immediate clean reputation (Microsoft Trusted Root changes — re-check [SmartScreen guidance for developers](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation) / issuer notes). There is no review to apply for: reputation grows with downloads of files signed by the same publisher, so plan for warnings in the first weeks, or publish in the Microsoft Store.
- **Windows 11 Smart App Control** can block unknown unsigned apps even outside the browser download path — unsigned is not a viable production strategy.
- CI: configure electron-builder (`win.signtoolOptions` or `win.azureSignOptions` in version 26) / Tauri `bundle.windows` (thumbprint, digest, timestamp URL) or a custom `signCommand` for HSM; never skip timestamping.

---

## 3. macOS (Developer ID + notarization)

Official: [Electron — Code signing](https://www.electronjs.org/docs/latest/tutorial/code-signing) · [Apple — Notarizing macOS software](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution) · [Tauri — macOS code signing](https://v2.tauri.app/distribute/sign/macos/).

| Step | Purpose |
|------|---------|
| **Code sign** | Developer ID Application (outside Mac App Store) or Apple Distribution (App Store) |
| **Notarize** | Apple malware scan + ticket (required for Developer ID distribution on modern macOS) |
| **Staple** | Attach ticket for offline Gatekeeper checks |

- Apple Developer Program membership; signing on a Mac (or documented CI with imported identity).
- **Hardened Runtime** + required entitlements; secure timestamp on the signature.
- Notarization credentials: App Store Connect API key (Tauri: `APPLE_API_ISSUER`, `APPLE_API_KEY` = key ID, `APPLE_API_KEY_PATH` = `.p8` file; electron-builder: `APPLE_API_ISSUER`, `APPLE_API_KEY_ID` = key ID, `APPLE_API_KEY` = `.p8` file) or Apple ID + app-specific password — never a normal Apple password in CI.
- Mac App Store path: App Review covers equivalent checks; separate notarization is for **Developer ID** (outside the store).
- Fail the build if notarization is skipped when shipping outside the store (`notarize: true` / equivalent).

---

## 4. Linux

Official: [Tauri — Linux code signing](https://v2.tauri.app/distribute/sign/linux/) · Electron packaging docs for your chosen target (AppImage, deb, rpm, Snap/Flatpak store rules).

- Signing is **optional for running** but required for trust and for some stores.
- **AppImage:** GPG sign via documented env (`SIGN`, `SIGN_KEY`, passphrase); users must **manually** verify — publish the key fingerprint on an authenticated channel (HTTPS site).
- **RPM/deb:** follow distro or Tauri RPM signing docs; Snap/Flatpak follow each store’s review and confinement rules.
- Prefer the market’s expected channel (Flathub, Snap Store, distro package, or signed AppImage from your site) — do not invent a fourth unsigned zip as “the” release.

---

## 5. Installers and updates

- Prefer the stack’s maintained packager (Electron Forge / electron-builder; `tauri build` bundles) over hand-rolled zip drops.
- Auto-update: use the stack’s update mechanism with **signature verification** ([Electron updates](https://www.electronjs.org/docs/latest/tutorial/updates); Tauri updater). Never “download and replace” without crypto verify.
- Channel strategy: `stable` / `beta` with separate feeds; never point production clients at unsigned CI artifacts.

---

## 6. Pre-ship checklist

- [ ] Certificate / Apple identity valid and not expired; Team ID / publisher name correct.
- [ ] Windows: all ship binaries Authenticode-signed with timestamp.
- [ ] macOS (outside MAS): Developer ID signed, Hardened Runtime, notarized, stapled; notary log clean.
- [ ] Linux: chosen package format signed or store-reviewed as applicable; public key published if users must verify.
- [ ] Clean-VM install test (SmartScreen / Gatekeeper / uninstall).
- [ ] Auto-update path verified with a signed delta or full update.
- [ ] Crash symbols / dSYMs / breakpad symbols archived privately if the product uses them.
- [ ] No signing secrets in git or build logs.

---

## Common mistakes

| Mistake | Cost | Prevention |
|---------|------|------------|
| Shipping unsigned “for now” | Blocked installs, support hell | Sign from first public beta |
| Skipping macOS notarization | Gatekeeper blocks on Catalina+ | Fail CI without ticket |
| New cert every release | Reputation never builds | Stable publisher identity |
| EV assumed to silence SmartScreen forever | Still warned | Same publisher identity, time and downloads; or the Microsoft Store |
| AppImage signed but key never published | Users cannot verify | Publish fingerprint over HTTPS |
| Update feed without signature check | Supply-chain takeover | Verify before apply |

---

## Kit homes

- [`technologies/electron/`](../technologies/electron/README.md) · [`technologies/tauri/`](../technologies/tauri/README.md)
- [`mobile-release.md`](mobile-release.md) — store identity patterns (different stores; same “immutable id / signing discipline” mindset)
- [`09-CI-CD.md`](../09-CI-CD.md) · [`ci-hardening.md`](ci-hardening.md)
