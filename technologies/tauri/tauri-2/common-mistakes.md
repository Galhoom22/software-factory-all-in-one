# Tauri 2 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Commands that trust frontend input | A compromised frontend escalates privileges through the core | Validate every argument; least-privilege capabilities ([Security](https://v2.tauri.app/security/)) |
| A window listed in several broad capabilities | Their permissions merge, giving the window more than intended | Keep each window's capabilities deliberate ([Capabilities](https://v2.tauri.app/security/capabilities/)) |
| Forgetting that unlisted capability files are all enabled | A capability meant for testing ships in the build | List capabilities explicitly (same page) |
| Heavy work in a non-async command | The UI freezes, because the command runs on the main thread | Make it `async` ([Calling Rust](https://v2.tauri.app/develop/calling-rust/)) |
| Borrowed arguments (`&str`) in async commands | Compile errors | Owned types such as `String` (same page) |
| Commands that panic or return plain values on failure | The frontend cannot tell success from failure | Return `Result` so the promise rejects (same page) |
| No CSP set | Tauri's CSP protection is off | Set it in the configuration ([CSP](https://v2.tauri.app/security/csp/)) |
| Running the development server on an untrusted network | The usually unencrypted, unauthenticated dev server exposes the frontend and lets an attacker on the network push their own frontend code to the device | Develop only on trusted networks; harden development machines ([Lifecycle threats](https://v2.tauri.app/security/lifecycle/)) |
| Losing the updater's private key | Existing installs can never receive another update | Back the key up securely before the first release ([Updater](https://v2.tauri.app/plugin/updater/)) |
| Copying Tauri 1 configuration into a v2 app | The allowlist no longer exists | Follow the [migration guide](https://v2.tauri.app/start/migrate/from-tauri-1/) |
| Assuming per-window capabilities restrict your own commands | Every command registered with `invoke_handler` is allowed in all windows and webviews by default, so a less-trusted window can call a privileged command | Declare application commands with `AppManifest::commands` and grant them per window ([Capabilities](https://v2.tauri.app/security/capabilities/)) |
| A custom command that ignores its scope | The deny scope in the capability fences nothing; requests reach denied paths | Read and enforce the scope inside the command, and audit that check ([Command scopes](https://v2.tauri.app/security/scope/)) |
