# Laravel for Rust — technology pack

**Pinned slice for new work in this pack:** **Laravel for Rust 0.x**, built on Axum and Tokio — the vendor labels it "currently in beta" ([Installation](https://laravel.com/rust/docs/installation)). The docs header reads "Documentation version: 0.x", and the [installation page](https://laravel.com/rust/docs/installation) warns that releases before 1.0 may include breaking changes to APIs and configuration. It needs **Rust 1.99 or later**; the Cargo package is `laravel-rust` (imported as `laravel`). Upgrades follow the official [Upgrading](https://laravel.com/rust/docs/upgrading) procedure: every published release ships a version-matched `docs/upgrade.md` inside the crate. Latest release **v0.5.0** (2026-12-22); read the [changelog](https://github.com/laravel/rust-framework/blob/0.x/CHANGELOG.md) before each bump. Docs checked **2026-12-11**.  
**Official home:** [Installation](https://laravel.com/rust/docs/installation) · [Configuration](https://laravel.com/rust/docs/configuration) · [Directory structure](https://laravel.com/rust/docs/structure) · [Request lifecycle](https://laravel.com/rust/docs/lifecycle) · [The context](https://laravel.com/rust/docs/context) · [Deployment](https://laravel.com/rust/docs/deployment)

**Context7:** not verified in the session that created this pack; resolve "Laravel for Rust" on first use and record the ID upstream.

## When to open this pack

- Building or reviewing an application created with `laravel new --rust`, together with the [`rust/`](../rust/README.md) language pack.
- Preparing such an application for production: [`best-practices.md`](best-practices.md) § 9 is the release gate.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated laravel.com/rust/docs URLs (dated) |
| [`best-practices.md`](best-practices.md) | Install, configuration, context, requests, data, testing and deployment defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Laravel for Rust form |
| [`laravel-rust-0.x/`](laravel-rust-0.x/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **Beta risk is a product decision.** A product that picks a pre-1.0 framework records it in the ADR with the risk named, pins the exact version with Cargo's `=` requirement (`laravel-rust = "=0.Y.Z"`; a plain `"0.4"` would accept any later 0.4.x — [Specifying dependencies](https://doc.rust-lang.org/cargo/reference/specifying-dependencies.html)), commits `Cargo.lock`, and changes that pin only through the official procedure in [`best-practices.md`](best-practices.md) § 10.
- **Not the PHP framework.** The [`laravel/`](../laravel/README.md) pack (Eloquent, Artisan, Composer) does not apply. Familiar ideas such as routes, middleware, validation and migrations have their own Rust APIs here; read this pack, not the PHP one.
- **Stack choice** stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR. The sibling edition for Go is [`laravel-go/`](../laravel-go/README.md).

## Graduation to stable

Follow [`technologies/README.md` § Beta packs and graduation](../README.md#beta-packs-and-graduation-hard-trigger--no-ask). For this pack:

- **Stable signal:** the **Documentation version** header on any laravel.com/rust/docs page (0.x today), the beta notice on the [installation page](https://laravel.com/rust/docs/installation), and the `laravel-rust` version in a new app's `Cargo.toml`.
- **Re-check at stable:** the minimum Rust version (1.99 today), the `laravel-rust` crate version and its database feature names, whether the docs then publish a changelog and a support policy, and whether the [Upgrading](https://laravel.com/rust/docs/upgrading) procedure changes.
- **Topics not yet distilled** (open each from the official docs navigation): authentication, authorization, CSRF, sessions and cookies, rate limiting, hashing, migrations and schema, queries and relationships, pagination, queues, scheduling and console commands, events, errors and logging, caching, mail and notifications, file storage, WebSockets and broadcasting, views, Inertia.
- **Kept on purpose:** Rust language craft stays in the [`rust/`](../rust/README.md) pack; graduation never duplicates it.

## Related

- Language: [`rust/`](../rust/README.md)
- Default frontend: [`inertiajs/`](../inertiajs/README.md), [`react/`](../react/README.md), [`typescript/`](../typescript/README.md), [`tailwindcss/`](../tailwindcss/README.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
