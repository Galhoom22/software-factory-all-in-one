# Tauri 2 — use these

Prefer on Tauri **2.x** unless the product ADR pins older.

| Prefer | Why / source |
|--------|--------------|
| Capabilities listed explicitly in `tauri.conf.json`, one per window or role | Only listed capabilities are used, and each window gets the minimum ([Capabilities](https://v2.tauri.app/security/capabilities/)) |
| Permissions with deny scopes for files and resources | Commands and scopes enabled or fenced precisely ([Permissions](https://v2.tauri.app/security/permissions/)) |
| The isolation pattern | Intercepts every frontend message before Tauri Core; can always be used ([Isolation pattern](https://v2.tauri.app/concept/inter-process-communication/isolation/)) |
| `async` commands returning `Result`, with owned argument types | No UI freezes; the frontend promise rejects on error ([Calling Rust](https://v2.tauri.app/develop/calling-rust/)) |
| A CSP set in the Tauri configuration | CSP protection is enabled only when it is set ([CSP](https://v2.tauri.app/security/csp/)) |
| Bundled frontend assets | Remote content such as CDN scripts adds attack vectors (same page) |
| The updater plugin with a signing key pair, the private key backed up offline | Signatures are required; a lost key ends updates for existing installs ([Updater](https://v2.tauri.app/plugin/updater/)) |
| Reproducible builds and evaluated dependencies | Supply-chain defence ([Lifecycle threats](https://v2.tauri.app/security/lifecycle/)) |
