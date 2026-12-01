# Tauri — best practices (modern baseline)

Defaults for agents writing **Tauri 2** apps under this pack, with the [`rust/`](../rust/README.md) pack. Version notes live in [`tauri-2/`](tauri-2/README.md).

## 1. Trust boundary

- Tauri separates the application's **Rust core** from **frontend code in the WebView**; the IPC layer is the bridge between the two trust groups. Inspect and strictly define all data passed across it: data that crosses without access control lets attackers escalate privileges ([Security](https://v2.tauri.app/security/)).
- Use the **isolation pattern**, which intercepts every message from the frontend before it reaches Tauri Core; the Tauri team highly recommends it wherever it can be used, and it can always be used ([Isolation pattern](https://v2.tauri.app/concept/inter-process-communication/isolation/)).

## 2. Capabilities and permissions

- **Capabilities** grant or deny **permissions** to specific windows and webviews ([Capabilities](https://v2.tauri.app/security/capabilities/)). Grant each window only what it needs. Capabilities alone do **not** restrict your own commands: every command registered with `invoke_handler` is allowed in all windows and webviews by default, so declare application commands with `AppManifest::commands` in the build script and grant them per window through permissions.
- A window or webview in more than one capability merges the permissions of all of them; keep the mapping deliberate.
- Every capability file in the `capabilities` directory is enabled by default; once you list capabilities explicitly in `tauri.conf.json`, only those are used. Prefer the explicit list.
- Permissions enable or deny commands and define scopes; use deny scopes to fence off paths and resources ([Permissions](https://v2.tauri.app/security/permissions/)). A scope does not enforce itself in your own commands: the command reads its scope and enforces it, and that check is audited so it cannot be bypassed ([Command scopes](https://v2.tauri.app/security/scope/)).

## 3. Commands

- Commands take arguments that implement `serde::Deserialize` and return values that implement `serde::Serialize`; return a `Result` so the frontend's promise rejects on failure ([Calling Rust](https://v2.tauri.app/develop/calling-rust/)).
- Prefer **async commands** for heavy work: commands without `async` run on the main thread and can freeze the UI. Async commands cannot take borrowed arguments unless they return a `Result`; otherwise take owned types such as `String` ([Calling Rust](https://v2.tauri.app/develop/calling-rust/)). Inside an async command, run blocking I/O or CPU work with `tauri::async_runtime::spawn_blocking` so it does not hold the async executor ([spawn_blocking](https://docs.rs/tauri/latest/tauri/async_runtime/fn.spawn_blocking.html)).
- Validate every argument in the command; the frontend is the less trusted side.

## 4. Content Security Policy

- Set a CSP in the Tauri configuration; protection is only enabled when it is set. Tauri hashes local scripts and uses nonces for styles and external scripts ([CSP](https://v2.tauri.app/security/csp/)).
- Avoid loading remote content such as scripts from a CDN; any untrusted file adds attack vectors.

## 5. Lifecycle and delivery

- Keep Tauri and its dependencies up to date, evaluate dependencies, protect the development server (it exposes the frontend on an open port), harden development machines and source-control access, and aim for reproducible builds ([Lifecycle threats](https://v2.tauri.app/security/lifecycle/)).
- The **updater requires a signature**, which cannot be disabled: the public key goes in `tauri.conf.json`, the private key signs the artifacts and must never be shared. Losing the private key means existing installs can no longer receive updates, so back it up securely ([Updater](https://v2.tauri.app/plugin/updater/)).
