# Laravel for Rust 0.x — version slice

**Release:** **0.x** beta, as the docs header reads; releases before 1.0 may break APIs and configuration ([Installation](https://laravel.com/rust/docs/installation)). Requires **Rust 1.99 or later** — pair with [`rust/rust-1.101/`](../../rust/rust-1.101/README.md).  
**Checked:** 2026-12-11. Upgrade notes ship inside each release as `docs/upgrade.md` ([Upgrading](https://laravel.com/rust/docs/upgrading)). Latest release **v0.5.0** (2026-12-22); read the [changelog](https://github.com/laravel/rust-framework/blob/0.x/CHANGELOG.md) before each bump.

**When the vendor declares a stable line** (1.0, or a 0.x release no longer marked beta): graduate the pack the same session, following [`../README.md` § Graduation to stable](../README.md#graduation-to-stable). This slice then becomes the historical upgrade guide for products still on a beta release; if the stable line is itself 0.x, it is renamed to the beta releases before it (catalog step 6).

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on 0.x |
| [`stop-using.md`](stop-using.md) | Habits from plain Axum, Tokio or PHP Laravel to ban here |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing Laravel for Rust code: open this slice **and** re-read the official pages the change touches — on a pre-1.0 line, last month's API may have moved.
