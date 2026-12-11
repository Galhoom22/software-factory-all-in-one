# Laravel for Rust 0.x — stop using these

Sources: the official pages cited per row (checked 2026-12-11).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| Axum's `Query` / `Form` extractors for user input | `Query<T>` / `Valid<T>` ([Handlers](https://laravel.com/rust/docs/handlers)) |
| `Valid<T>` and `Request` in the same handler | `ValidRequest<T>` and `into_parts()` when both are needed ([Validation](https://laravel.com/rust/docs/validation)) |
| Request input bound straight to a model | A `#[laravel::input(fills = …)]` struct ([Models](https://laravel.com/rust/docs/models)) |
| Plain `tokio::spawn` | `laravel::task::spawn` ([The context](https://laravel.com/rust/docs/context)) |
| `without_middleware` to drop global middleware | `middleware.replace(…)` or `.remove::<T>()` ([Middleware](https://laravel.com/rust/docs/middleware)) |
| `APP_BASE_PATH` in `.env` | The process manager's environment ([Configuration](https://laravel.com/rust/docs/configuration)) |
| `SystemTime::now()` in code tests must control | `laravel::now()` ([Testing](https://laravel.com/rust/docs/testing)) |
| `let _ = mail::fake();` | `let mail = mail::fake();` (same page) |
| Bumping `laravel-rust` in `Cargo.toml` and stopping there | The full [Upgrading](https://laravel.com/rust/docs/upgrading) procedure with the release's `docs/upgrade.md` |
| Debug builds in production | `cargo build --release` ([Deployment](https://laravel.com/rust/docs/deployment)) |
| Reusing the development `APP_KEY` in production | A separate key from `key:generate --show` (same page) |
| PHP Laravel habits (Eloquent, Artisan, Composer packages) | This edition's Rust APIs — see [`../README.md`](../README.md) § Product vs pack |
