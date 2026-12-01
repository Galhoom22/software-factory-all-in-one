# Tauri 2 — stop using these

Sources: [Migrate from Tauri 1](https://v2.tauri.app/start/migrate/from-tauri-1/), [Capabilities](https://v2.tauri.app/security/capabilities/), [CSP](https://v2.tauri.app/security/csp/), [Calling Rust](https://v2.tauri.app/develop/calling-rust/).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| Tauri 1's `tauri > allowlist` (removed in v2) | Capabilities and permissions |
| `allowlist > protocol > assetScope` | `app > security > assetProtocol > scope` |
| External binaries declared in the v1 allowlist | The v2 permissions system |
| Relying on every file in `capabilities/` being enabled implicitly | An explicit capability list in `tauri.conf.json` |
| One capability granting everything to every window | Per-window, least-privilege capabilities |
| No CSP in the configuration | A CSP, which Tauri then enforces with hashes and nonces |
| Scripts and styles loaded from a CDN | Bundled assets |
| Synchronous commands doing I/O or heavy work | `async` commands |
| Sharing or committing the updater's private key | The private key kept secret and backed up; only the public key in config |
