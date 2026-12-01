# Tauri 2 — version slice

**Release line:** Tauri **2** (crate `tauri` **2.13.0**, `@tauri-apps/api` **2.13.0**) — [crates.io](https://crates.io/crates/tauri)  
**Docs:** [v2.tauri.app](https://v2.tauri.app/) (source: [`tauri-apps/tauri-docs`](https://github.com/tauri-apps/tauri-docs), branch `v2`)  
**Checked:** 2026-12-01

**Also note:** Tauri 2 replaced Tauri 1's allowlist with capabilities and permissions; code written against Tauri 1 needs migrating, not copying. When a new major ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on Tauri 2 |
| [`stop-using.md`](stop-using.md) | Legacy or unsafe — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Tauri code: open this slice **and** re-check the crate version and the security pages. The product SRS/ADR owns the Tauri, Rust and frontend pins.
