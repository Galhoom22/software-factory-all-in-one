# Tauri — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`tauri-2/`](tauri-2/README.md); Rust craft lives in [`rust/quality.md`](../rust/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Tauri shape |
|------|-------------|
| Names reveal intent | Commands named for the action (`export_orders`), capability files named for the window or role |
| Functions do one thing | One command per action; validation first, then the work |
| Trust boundaries are explicit | Frontend input is untrusted; capabilities grant the minimum ([Security](https://v2.tauri.app/security/)) |
| Errors are part of the design | Commands return `Result` with an error type the frontend can show |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Domain logic in plain Rust modules; commands as thin adapters | Business logic inside command functions |
| One capability per window or role, listed explicitly | One broad capability for every window |
| Async commands for I/O and heavy work | Blocking work on the main thread |
| Bundled frontend assets with a CSP | Remote scripts and styles |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The isolation pattern is the one Tauri itself recommends; add others only when a real problem needs them.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — new commands checked against their capabilities and argument validation.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-check the crate version and the security pages this session.
