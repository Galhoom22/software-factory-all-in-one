# Laravel for Rust 0.x — common mistakes

An unset `APP_ENV` and an upgrade across several releases go wrong as in the [Go edition](../../laravel-go/laravel-go-0.x/common-mistakes.md).

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| A new module file under `src/` (not a crate root or a binary entry file in `src/bin/`) without its `mod` line | Rust skips it silently; nothing in it runs | Add the `mod` line in its parent module in the same change ([Directory structure](https://laravel.com/rust/docs/structure)) |
| `Valid<T>` not last, or next to `Request` | The route fails to compile with "this function can't handle requests" | One body extractor, last; find it with `#[debug_handler]` ([Handlers](https://laravel.com/rust/docs/handlers)) |
| An input type with no `#[validate(anyone)]`, `#[validate(authenticated)]` or `authorize` | Handlers taking it do not compile | Declare who may submit it ([Validation](https://laravel.com/rust/docs/validation)) |
| Trusting `db::query!` to catch a misspelled column | It fails at runtime, not compile time | Cover the query with a test ([Database](https://laravel.com/rust/docs/database)) |
| An empty `{...list}` spread | The query errors | Check for empty input first (same page) |
| A column named `query`, `find`, `create`, `update` or `delete` | Clashes with generated model methods | Rename the field and add `#[column("…")]` ([Models](https://laravel.com/rust/docs/models)) |
| Changing `DB_TIME_PRECISION` after migrations | Existing columns keep the old precision | Add a migration with `.precision(n).change()` ([Database](https://laravel.com/rust/docs/database)) |
| Querying an encrypted column by value | It cannot match | Store and query a one-way hash in a separate indexed column ([Encryption](https://laravel.com/rust/docs/encryption)); pick the scheme for guessable values with [`data-protection.md`](../../../07-judgment/data-protection.md) |
| Changing `APP_CIPHER` after data exists | Existing ciphertext becomes unreadable, even with old keys in `APP_PREVIOUS_KEYS` | Choose the cipher before generating `APP_KEY`; a later change needs a plan to re-encrypt existing data (same page) |
| Changing `APP_KEY` without listing the old key in `APP_PREVIOUS_KEYS` | Everyone is logged out and encrypted values break | For a planned rotation on one instance, list the old key in `APP_PREVIOUS_KEYS`, then `laravel key:generate --force` (same page). With several instances, generate one new key once and give every instance that same value in two phases: first in `APP_PREVIOUS_KEYS` while the old key still encrypts, then as `APP_KEY` with the old key listed as previous ([`session-secret-rotation.md`](../../../07-judgment/session-secret-rotation.md) rule 11). Restart the server and queue workers after each change: settings are read when the application starts ([Configuration](https://laravel.com/rust/docs/configuration)). Never list a compromised key. Where `APP_KEY` comes from the process environment, which wins over `.env` ([Configuration](https://laravel.com/rust/docs/configuration)), generate with `key:generate --show`, update the secret source and restart the processes ([Deployment](https://laravel.com/rust/docs/deployment)) |
| `CacheHeaders` marked `public` on a `web` route | Those routes set cookies | Keep `public` off `web` routes ([Middleware](https://laravel.com/rust/docs/middleware)) |
| `SERVER_IDLE_TIMEOUT` below the proxy's upstream timeout | The app closes idle connections the proxy still reuses | Keep it above the proxy's timeout ([Deployment](https://laravel.com/rust/docs/deployment)) |
| Running migrations from every server | Concurrent migration runs | Run `migrate --force` from one server (same page) |
