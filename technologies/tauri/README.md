# Tauri — technology pack

**Pinned slice for new work in this pack:** **Tauri 2** (crate `tauri` **2.13.0** on [crates.io](https://crates.io/crates/tauri), `@tauri-apps/api` **2.13.0** on [npm](https://www.npmjs.com/package/@tauri-apps/api)). Docs checked **2026-12-01**.  
**Official home:** [Tauri v2 docs](https://v2.tauri.app/) · [Security](https://v2.tauri.app/security/) · [Capabilities](https://v2.tauri.app/security/capabilities/) · [Inter-process communication](https://v2.tauri.app/concept/inter-process-communication/) · [Calling Rust from the frontend](https://v2.tauri.app/develop/calling-rust/)

**Context7:** not connected in the session that created this pack; resolve "Tauri" on first use and record the ID upstream. If v2.tauri.app does not load for an agent, the same documentation is published in its official source repository, [`tauri-apps/tauri-docs`](https://github.com/tauri-apps/tauri-docs) (branch `v2`, `src/content/docs/`).

## When to open this pack

- Building or reviewing a **Tauri 2** app (desktop, and mobile where the product uses it): a Rust core with a web frontend in the system WebView, together with the [`rust/`](../rust/README.md) pack and the frontend's packs.
- Designing the trust boundary between the frontend and the Rust core: capabilities, permissions and IPC.
- Shipping signed updates — follow [`07-judgment/desktop-release.md`](../../07-judgment/desktop-release.md).

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated v2.tauri.app URLs (dated) |
| [`best-practices.md`](best-practices.md) | Security model, commands, CSP and update defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Tauri form |
| [`tauri-2/`](tauri-2/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Tauri uses the **system WebView** rather than bundling one, and the Tauri team cannot give a hardening guide for every frontend stack, so frontend hardening stays the product's job ([Security](https://v2.tauri.app/security/)).
- Choosing Tauri or [`electron/`](../electron/README.md) belongs in [`stack-selection.md`](../../07-judgment/stack-selection.md) and an ADR.

## Related

- Core language: [`rust/`](../rust/README.md)
- Frontend craft: [`typescript/`](../typescript/README.md) and the framework the product pins
- Release rail: [`07-judgment/desktop-release.md`](../../07-judgment/desktop-release.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
