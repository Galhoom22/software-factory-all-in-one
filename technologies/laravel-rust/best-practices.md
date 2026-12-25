# Laravel for Rust — best practices (modern baseline)

Defaults for agents writing a **Laravel for Rust** application. Every rule cites the official page it came from (checked 2026-12-11). Rust language craft stays in [`rust/`](../rust/README.md); version notes live in [`laravel-rust-0.x/`](laravel-rust-0.x/README.md).

## 1. Install and project ([Installation](https://laravel.com/rust/docs/installation))

- Requirements: **Rust 1.99 or later** through rustup, the Node.js **LTS** release for the frontend, and Git. PostgreSQL is the default database; SQLite and MySQL are chosen by swapping the database feature on `laravel-rust` in `Cargo.toml`.
- Install the Laravel CLI with the official script, then `laravel new example-app` (pass `--rust` to skip the language prompt). If `laravel --version` does not start with `Laravel CLI`, an older `laravel` (Herd or the Composer installer) is earlier on `PATH`.
- The starter stack is Inertia, React, TypeScript, Tailwind and Vite Plus. The library is always named `app`, so imports start with `app::`.
- Day to day: `laravel migrate`, then `laravel dev` (app, queue worker and Vite together); `laravel route:list` shows routes.

## 2. Configuration ([Configuration](https://laravel.com/rust/docs/configuration))

- Never commit `.env`; keep `.env.example` current. Process and server variables win over `.env`.
- **`APP_ENV` defaults to `production` when unset**; tests always run as `testing`. Always set `APP_DEBUG=false` in production.
- Config sections live in `src/config/` as `#[config::section]` functions; a new file needs `mod <name>;` in `src/config/mod.rs`. Use `env.require("KEY")` for values the app cannot start without.
- Typed sections: `#[derive(Clone, Section)]` with `#[env("STRIPE_KEY", required)]`, taken in handlers as `Section<T>`.
- `APP_BASE_PATH` only works from the process manager's environment — **setting it in `.env` does nothing**.

## 3. Structure ([Directory structure](https://laravel.com/rust/docs/structure))

- Handlers live in `src/http/handlers/` (one module per resource), middleware in `src/http/middleware/`, models in `src/models/`.
- **A module file under `src/` without its `mod` line is silently skipped**, so nothing in it runs. Crate roots (`src/main.rs`, `src/lib.rs`) and the entry file of each binary in `src/bin/` are found by Cargo and take no `mod` line; a multi-file binary (`src/bin/worker/main.rs`) declares its other files in its own `main.rs` ([Cargo targets](https://doc.rust-lang.org/cargo/reference/cargo-targets.html)). Declare each module in its parent — a handler module in `src/http/handlers/mod.rs` ([Handlers](https://laravel.com/rust/docs/handlers)), a new top-level module in `src/lib.rs` — and make items `pub` only where tests need them. Top-level files in `tests/` are found by Cargo and need no `mod` line; a shared helper in a subfolder such as `tests/common/mod.rs` still needs `mod common;` in each test that uses it ([Cargo targets](https://doc.rust-lang.org/cargo/reference/cargo-targets.html)).
- Startup code goes in `with_services`, `booted` and the other hooks in `src/app.rs`; packages use providers ([Request lifecycle](https://laravel.com/rust/docs/lifecycle)).

## 4. Handlers, routing and validation

- Handlers are async functions returning `laravel::Result<…>`, so `?` renders errors as responses ([Handlers](https://laravel.com/rust/docs/handlers)).
- **`Valid<T>` and `Request` both read the body: use only one, as the last argument**, or the route fails to compile; `#[debug_handler]` locates the problem (same page).
- Do not use Axum's `Query` or `Form` extractors for user input — their errors skip Laravel's error handling; use `Query<T>` and `Valid<T>` (same page).
- Every validated input type declares `#[validate(anyone)]`, `#[validate(authenticated)]` or an `authorize` path, or a handler taking it will not compile ([Validation](https://laravel.com/rust/docs/validation)).
- Write request input to models through `#[laravel::input(fills = Post)]` structs: only declared fields are written ([Validation](https://laravel.com/rust/docs/validation), [Models](https://laravel.com/rust/docs/models)).
- Link to handlers, not URIs: `route!(users::show, 1)?` and `redirect!(…)` ([Routing](https://laravel.com/rust/docs/routing)).

## 5. The context ([The context](https://laravel.com/rust/docs/context))

- Every request, command, job, scheduled task and test runs in a context that `laravel::config()`, URL helpers and `laravel::resolve` read.
- **Plain `tokio::spawn` has no context**: use `laravel::task::spawn`.
- Memoise per request with `#[laravel::once]`; return `Arc<T>` for large or non-`Clone` values.

## 6. Middleware and HTTP security ([Middleware](https://laravel.com/rust/docs/middleware))

- Order: global, then the `web` or `api` group, then route groups (outer to inner), then route middleware. Global middleware runs before routing and cannot see the session or user ([Request lifecycle](https://laravel.com/rust/docs/lifecycle)).
- `without_middleware` never removes global middleware; use `middleware.replace(…)` or `.remove::<T>()`.
- In production only `APP_URL`'s host and its subdomains are answered; `middleware.trust_hosts([...])` replaces that list.
- Behind a load balancer, `middleware.trust_proxies([...])` with its network.
- Defaults to know: JSON and form bodies over 2 MB get `413`, multipart over 16 MB; routes time out after 30 s with `503`. Override them on the route that needs it (`LimitBody`, `LimitUploads`, `Timeout`).
- Never mark `CacheHeaders` as `public` on `web` routes — they set cookies.

## 7. Database, models and encryption

- `db::query!("… WHERE id = {id}")` binds variables, blocking SQL injection, but **does not check the SQL against the schema** — misspelled columns fail at runtime ([Database](https://laravel.com/rust/docs/database)).
- Since v0.5.0 a query outside a transaction, writes included, is run once more after a lost connection, so one write can land twice. Give every order, payment or similar row a unique reference with a unique index; when the second try hits that index, read the row with the reference, because the first try was saved. An index does not protect a change to an existing row, such as adding 10 to a balance: put it in a transaction, which the framework does not repeat, together with an insert of the operation's own unique reference and its result. Only when that insert fails on that unique index was the change already made: return the stored result, and pass on every other error. A cursor is not repeated: handle its error yourself. ([upgrade notes](https://github.com/laravel/rust-framework/blob/v0.5.0/docs/upgrade.md), checked 2026-12-25).
- An empty `{...list}` spread is an error: check for empty input first (same page).
- Changing `DB_TIME_PRECISION` after migrations needs a new migration with `.precision(n).change()` (same page).
- A column named like a generated model method (`query`, `find`, `create`, `update`, `delete`) needs `#[column("…")]` on a renamed field ([Models](https://laravel.com/rust/docs/models)).
- `Encrypted<T>` fields need `#[serde(skip)]` and a `text` column. Databases cannot filter by an encrypted value, so store a one-way hash in a separate indexed column and query that ([Encryption](https://laravel.com/rust/docs/encryption)) — for a guessable value (a phone number, an ID number), choose the hash scheme in the threat model — [`data-protection.md`](../../07-judgment/data-protection.md).
- Set `APP_CIPHER` before generating `APP_KEY`: changing it later makes existing ciphertext unreadable even with old keys. A key listed in `APP_PREVIOUS_KEYS` is still accepted, and changing `APP_KEY` without listing the old one logs everyone out (same page). A listed old key therefore keeps old cookies valid: use it for planned rotations only, never for a compromised key, and roll it out across instances in two phases — [`session-secret-rotation.md`](../../07-judgment/session-secret-rotation.md) rule 11.

## 8. Testing ([Testing](https://laravel.com/rust/docs/testing))

- Tests are `#[laravel::test] async fn name(app: Application)` in `tests/`, run with `cargo test`; requests run in process.
- Each test gets its own database copy; on PostgreSQL and MySQL the database user must be allowed to create databases.
- Bind fakes to a variable (`let mail = mail::fake();`), never `let _ = …`, which drops the guard at once.
- Read the time with `laravel::now()`, not `SystemTime::now()`, so tests can control it.

## 9. Deployment ([Deployment](https://laravel.com/rust/docs/deployment))

- Always deploy release builds: `cargo build --release`, then `npm run build` (with server-side rendering: `npm run build:ssr`, `INERTIA_SSR=true`, and `node bootstrap/ssr/app.js` running alongside the app — [Installation](https://laravel.com/rust/docs/installation)). Ship `public/` (with `public/build/`), `resources/views/`, `storage/` and, with SSR, `bootstrap/ssr/` next to the binary; start from that directory or set `APP_BASE_PATH` in the process environment.
- Minimum production environment: `APP_ENV=production`, `APP_DEBUG=false`, a **production-only** `APP_KEY`, `APP_URL`, `DATABASE_URL`.
- Run `migrate --force` on each deploy from one server only, before the new version starts serving requests ([Deployment](https://laravel.com/rust/docs/deployment)); restart queue workers on every deploy.
- Keep `SERVER_SHUTDOWN_TIMEOUT` below the kill grace period and `SERVER_IDLE_TIMEOUT` above the proxy's upstream timeout. The health route `/up` answers `200`.

## 10. Upgrading ([Upgrading](https://laravel.com/rust/docs/upgrading))

- Every published release ships version-matched documentation inside the crate, including `docs/upgrade.md`; new apps carry an `upgrading-laravel-rust` skill under `.agents/skills/`. Read the notes of the version you are moving to.
- Procedure: note the resolved `laravel-rust` version, check crates.io, set the new exact `=` version in `Cargo.toml` (keeping its Cargo features — [Specifying dependencies](https://doc.rust-lang.org/cargo/reference/specifying-dependencies.html)), run `cargo update -p laravel-rust`, then apply **every version section of `docs/upgrade.md` newer than the starting version, oldest first**.
- Finish with `cargo fmt`, `cargo clippy --all-targets`, `cargo test` and `cargo run -- route:list` before the upgrade is merged.
