# Laravel for Rust 0.x — use these

Prefer on the 0.x beta. Each row cites the official page (checked 2026-12-11).

| Prefer | Why / source |
|--------|--------------|
| `laravel new <app> --rust`, then `laravel dev` | One command runs the app, queue worker and Vite ([Installation](https://laravel.com/rust/docs/installation)) |
| `#[config::section]` files and `#[derive(Section)]` with `#[env(…, required)]` | Missing or invalid values stop startup ([Configuration](https://laravel.com/rust/docs/configuration)) |
| `Valid<T>` (last argument) and `Query<T>` | Validation and query errors go through Laravel's error handling ([Handlers](https://laravel.com/rust/docs/handlers)) |
| `#[laravel::input(fills = Post)]` with `#[validate(…)]` fields | Only declared fields reach the model ([Validation](https://laravel.com/rust/docs/validation)) |
| `Sometimes<T>` for PATCH and partial forms | Missing fields skip their rules (same page) |
| Model extractors (`async fn show(post: Post)`) and `find_or_fail` | A missing row becomes a 404 ([Routing](https://laravel.com/rust/docs/routing), [Models](https://laravel.com/rust/docs/models)) |
| Typed columns (`Post::votes.gt(100)`) | Mismatched types fail at compile time ([Models](https://laravel.com/rust/docs/models)) |
| `route!` / `redirect!` to handlers | Links follow route changes ([Routing](https://laravel.com/rust/docs/routing)) |
| `laravel::task::spawn` and `#[laravel::once]` | Keep the request context ([The context](https://laravel.com/rust/docs/context)) |
| `Option<Encrypted<String>>` with `#[serde(skip)]` for secrets at rest | Encrypted with `APP_KEY`; `Debug` redacts ([Encryption](https://laravel.com/rust/docs/encryption)) |
| `#[laravel::test]` with `cargo test`; `laravel::now()` for time | In-process requests; tests control time ([Testing](https://laravel.com/rust/docs/testing)) |
| The release's own `docs/upgrade.md` and the `upgrading-laravel-rust` skill | Version-matched upgrade notes, applied oldest first ([Upgrading](https://laravel.com/rust/docs/upgrading)) |
| `cargo build --release` and `migrate --force` from one server per deploy | Release builds only; one migration run ([Deployment](https://laravel.com/rust/docs/deployment)) |
