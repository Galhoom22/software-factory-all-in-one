# Laravel for Go — best practices (modern baseline)

Defaults for agents writing a **Laravel for Go** application. Every rule cites the official page it came from (checked 2026-12-11). Go language craft stays in [`go/`](../go/README.md); version notes live in [`laravel-go-0.x/`](laravel-go-0.x/README.md).

## 1. Install and project

- Requirements: **Go 1.27 or later**, the Node.js **LTS** release for the frontend, and Git; PostgreSQL is the default database, with SQLite, MySQL and MariaDB supported ([Installation](https://laravel.com/go/docs/installation)).
- Install the Laravel CLI with the official script, then create the app with `laravel new example-app` (pass `--go` to skip the language prompt). The CLI lives in `~/.laravel/bin`; if `laravel --version` does not start with `Laravel CLI`, an older `laravel` (Herd or the Composer installer) is earlier on `PATH` — find it with `which -a laravel` or `Get-Command laravel -All` (same page).
- The starter stack is Inertia, React, TypeScript, Tailwind and Vite Plus. The Go module is named `app`, so own packages import as `app/models` (same page).
- Day to day: `laravel migrate`, then `laravel dev` (app, queue worker and Vite together); `laravel route:list` shows routes (same page).

## 2. Configuration ([Configuration](https://laravel.com/go/docs/configuration))

- Never commit `.env`; keep `.env.example` current with placeholders. Server or process variables win over `.env`.
- **`APP_ENV` defaults to `production` when unset**, and `APP_DEBUG` must always be `false` in production.
- Read settings with the typed readers in `configure(cfg *config.Config, env *config.Env)` (`env.String`, `env.Int`, `env.Bool`, `env.List`, `env.Value`); use `env.Require` for values the app cannot run without — every missing or invalid value is reported together at startup.
- Treat `config.Config` as **read-only**: every request shares the same one.
- Keep your own integrations in `services/services.go`, read with `services.From(ctx)`. Do not make `services.New` fail on a missing secret — fall back to empty and fail where the value is used, because `key:generate` must run on a fresh clone.

## 3. Structure ([Directory structure](https://laravel.com/go/docs/structure))

- Handlers go in one package per resource under `handlers/` (`posts.Index`, `posts.Store`).
- There is **no `middleware` package** in the app: put each middleware in its feature package (`billing.Subscribed`); a package named `middleware` would clash with Laravel's.
- Name packages for what they provide (`billing.Charge`, not `util`), at the module root.
- Register every listener in `listeners.All` and every job in `jobs.All`: **an unlisted listener is never called and nothing warns you**; dispatching an unlisted job returns an error.
- Services are shared across goroutines, so they must be safe for concurrent use; pass per-request values as method arguments.

## 4. Handlers, routing and validation

- A handler is `func(r *web.Request) *web.Response`; return `web.Fail(err)` for errors ([Handlers](https://laravel.com/go/docs/handlers)).
- **Read input only with `r.Validate[T]()`** (a struct with a `Rules` method), never `r.FormValue` or hand-decoded `r.Body` (same page). The one exception is a JSON body whose top level is an array or a single value, which `r.Validate` cannot read: decode it with `r.JSON[T]()`, which answers `400` to empty or malformed JSON ([Requests](https://laravel.com/go/docs/requests)). Decode an array of objects into a slice of structs that have a `Rules` method; decode a single value or an array of scalars into its plain Go type, then copy each value into such a struct. Run `failed, err := validation.Validate(ctx, &item)` on each struct: a non-nil `err` means a rule could not complete (return it), and a non-empty `failed` lists the invalid fields, which this call does not answer for you (return `web.InvalidErrors(failed)`). Use the item only when both are empty ([Validation](https://laravel.com/go/docs/validation) § Validating data without a request). Copy the allowed fields into the model yourself — **never validate input into the model struct** ([Validation](https://laravel.com/go/docs/validation)).
- Validation failures redirect back with errors on `web` routes and return `422` on JSON and `api` routes (same page).
- Mount a standard `http.Handler` with `route.Handle`, not `route.Post`, which reads the form body first ([Handlers](https://laravel.com/go/docs/handlers)).
- Name routes (`.Name("users.show")`) and link with `urls.Route`; constrain parameters with `.Where("user", routing.Number)` so bad values 404 before middleware runs ([Routing](https://laravel.com/go/docs/routing)).
- Webhooks that must skip session and CSRF go in the `Bare` route file ([Routing](https://laravel.com/go/docs/routing)).

## 5. The context ([The context](https://laravel.com/go/docs/context))

- Functions below handlers take `ctx context.Context` first, not `*web.Request` — a function that takes the request can only run during a request.
- Never pass `context.Background()` or `t.Context()` to Laravel functions; they panic. Outside requests, jobs, commands and tests, use `app.Context(ctx)`.
- A goroutine given `r` fails once the response is sent, and **a panic in a goroutine ends the whole application**. Use `r.Background(func(ctx context.Context) error { … })` and pass its `ctx`; for work that must happen, dispatch a queued job — background work is never retried.
- CPU-only loops check `r.Err()` each pass: cancelling the context does not stop the handler.
- `laravel.Once` results are shared within the request: never mutate a pointer, slice or map it returns.

## 6. Middleware and HTTP security ([Middleware](https://laravel.com/go/docs/middleware))

- Order: global, then the `web` or `api` group, then route groups (outer to inner), then route middleware. Global middleware runs before routing, so it cannot read the route, session or user.
- In production only `APP_URL`'s host and its subdomains are answered; `middleware.TrustHosts{Hosts: …}` **replaces** that list, so include `APP_URL`'s host.
- Behind a load balancer, list its network in `m.Proxies` (v0.5.0; the unreleased 0.x branch names it `m.TrustedProxies`) so forwarded headers are trusted only from it.
- Never put `CacheHeaders{Public: true}` on web routes that set cookies.
- Rate-limit a route with `middleware.ThrottlePerMinute(n)`; over the limit it answers `429`.

## 7. Database, models and encryption

- Bind values with `?` placeholders; **never interpolate user input into `db.Unprepared`** ([Database](https://laravel.com/go/docs/database)).
- Since v0.5.0 a query outside a transaction, writes included, is run once more after a lost connection, so one write can land twice. Give every order, payment or similar row a unique reference with a unique index; when the second try hits that index, read the row with the reference, because the first try was saved. An index does not protect a change to an existing row, such as adding 10 to a balance: put it in a transaction, which the framework does not repeat, together with an insert of the operation's own unique reference and its result. Only when that insert fails on that unique index was the change already made: return the stored result, and pass on every other error. ([upgrade notes](https://github.com/laravel/go-framework/blob/v0.5.0/docs/upgrade.md), checked 2026-12-25).
- `db.In` with an empty slice returns an error without running — check first (same page).
- Nullable columns are pointer fields; map unusual names with `db:"…"` tags (same page).
- Unknown column names in the model builder panic; validate user-chosen sort columns against an allow-list, since `WhereRaw` skips that check ([Models](https://laravel.com/go/docs/models)).
- Sensitive model fields carry `json:"-"`; a `crypt.Encrypted[T]` field fails JSON encoding without it ([Encryption](https://laravel.com/go/docs/encryption)).
- Encrypted columns cannot be matched by equality; store a hash in a separate indexed column for lookups (same page) — for a guessable value (a phone number, an ID number), choose the hash scheme in the threat model — [`data-protection.md`](../../07-judgment/data-protection.md).
- Set `APP_CIPHER` before generating `APP_KEY`: changing it later makes existing ciphertext unreadable even with previous keys. Decryption tries the current key, then each key in `APP_PREVIOUS_KEYS`, and changing `APP_KEY` without listing the old one logs every user out and leaves `crypt.Encrypted` columns written with it unreadable — loading one fails with an error naming the column (same page). A listed old key therefore keeps old cookies valid: use it for planned rotations only, never for a compromised key, and roll it out across instances in two phases — [`session-secret-rotation.md`](../../07-judgment/session-secret-rotation.md) rule 11.

## 8. Testing ([Testing](https://laravel.com/go/docs/testing))

- Feature tests live in `tests/feature` and start with `client := tests.New(t)`; run `go test ./...`, with `-race` in CI.
- Tests read `.env.testing` when present and need PostgreSQL by default; the database user must be allowed to create databases.
- The test client sends `Sec-Fetch-Site: same-origin`, so CSRF passes without a token; CSRF exemptions are never needed for tests.
- Pass `client.Context()` to code under test, never `t.Context()` ([The context](https://laravel.com/go/docs/context)).

## 9. Deployment ([Deployment](https://laravel.com/go/docs/deployment))

- Build with `npm run build` (with server-side rendering: `npm run build:ssr`, `INERTIA_SSR=true`, and `node bootstrap/ssr/app.js` running alongside the app — [Installation](https://laravel.com/go/docs/installation)), then `go build -o app .` (cross-compile with `GOOS`/`GOARCH`). Ship `public/`, `storage/` and, with SSR, `bootstrap/ssr/` next to the binary; start from that directory or set `APP_BASE_PATH`.
- Local `storage/` may be wiped on deploy: keep uploads on object storage.
- Minimum production environment: `APP_ENV=production`, `APP_DEBUG=false`, a **production-only** `APP_KEY`, `APP_URL`, `DATABASE_URL`. With queue workers, also set a shared `CACHE_STORE` such as `database` or `redis`: `queue:restart` signals workers through the default cache store ([Queues](https://laravel.com/go/docs/queues)), and the unset default `memory` lives inside each process ([Cache](https://laravel.com/go/docs/cache)).
- Run `./app migrate --force` before the new version serves; run `./app queue:restart` after replacing the binary.
- Set `SERVER_SHUTDOWN_TIMEOUT` a little below the process manager's kill timeout. The health route `/up` answers `200` once started.

## 10. Upgrading ([Upgrading](https://laravel.com/go/docs/upgrading))

- Every release ships version-matched documentation inside the Go module, including `docs/upgrade.md`; new apps carry an `upgrading-laravel-go` skill under `.agents/skills/`. Read the notes of the version you are moving to.
- Procedure: note the installed `go.laravel.com` version, set the new one in `go.mod`, run `go mod tidy`, then apply **every version section of `docs/upgrade.md` newer than the starting version, oldest first**.
- A dependency can raise the framework version too: when transitive requirements differ, the higher version is used ([Go modules reference](https://go.dev/ref/mod)). Treat any change of the `go.laravel.com` version after a dependency update as an upgrade and run this procedure.
- Finish with `gofmt -l .`, which must print nothing (bare `gofmt` reads standard input — [gofmt](https://pkg.go.dev/cmd/gofmt)), `go vet ./...`, `go test ./...` and `go run . route:list` before the upgrade is merged.
