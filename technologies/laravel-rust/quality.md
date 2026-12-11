# Laravel for Rust — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Framework defaults live in [`best-practices.md`](best-practices.md); Rust language craft lives in [`rust/quality.md`](../rust/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Laravel for Rust shape |
|------|------------------------|
| Names reveal intent | One handler module per resource (`posts::store`); middleware named by what it checks ([Directory structure](https://laravel.com/rust/docs/structure)) |
| Functions do one thing | A handler takes typed extractors, calls the domain code and returns `laravel::Result` ([Handlers](https://laravel.com/rust/docs/handlers)) |
| Errors are part of the design | `?` on `laravel::Result`; `abort!`, `abort_if` and `abort_unless` for HTTP failures ([Handlers](https://laravel.com/rust/docs/handlers), [Middleware](https://laravel.com/rust/docs/middleware)) |
| Explicit dependencies | `Inject<T>` and `Section<T>` extractors instead of hidden globals ([Handlers](https://laravel.com/rust/docs/handlers), [Configuration](https://laravel.com/rust/docs/configuration)) |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| `#[laravel::input(fills = …)]` structs between requests and models | Request input bound straight to a model ([Models](https://laravel.com/rust/docs/models)) |
| `Query<T>` and `Valid<T>` | Axum's `Query` / `Form` extractors for user input ([Handlers](https://laravel.com/rust/docs/handlers)) |
| `laravel::task::spawn` and queued jobs | Plain `tokio::spawn`, which loses the context ([The context](https://laravel.com/rust/docs/context)) |
| Tower layers added with `layer(…)` | Re-implementing middleware the ecosystem already ships ([Middleware](https://laravel.com/rust/docs/middleware)) |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The framework already supplies extractors, middleware, providers and queued jobs; add a pattern only when it removes real duplication.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — every new module file under `src/` (not crate roots or binary entry files in `src/bin/`) has its `mod` line in its parent module, every input type declares who may submit it, no plain `tokio::spawn`, release build with `APP_DEBUG=false`.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — the framework is pre-1.0, so re-read the docs pages the change touches this session.
