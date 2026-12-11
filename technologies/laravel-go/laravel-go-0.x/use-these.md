# Laravel for Go 0.x — use these

Prefer on the 0.x beta. Each row cites the official page (checked 2026-12-11).

| Prefer | Why / source |
|--------|--------------|
| `laravel new <app> --go`, then `laravel dev` | One command runs the app, queue worker and Vite ([Installation](https://laravel.com/go/docs/installation)) |
| `r.Validate[T]()` with a `Rules` method built from `validation.For` and `rule.Field(&f.X, …)` | Field pointers make typos fail to compile; type checks are automatic ([Validation](https://laravel.com/go/docs/validation)) |
| `validation.Sometimes[T]` for PATCH and partial forms | Absent fields skip their rules; passed directly into `db.Values`, only the fields the request sent are written (same page) |
| `env.Require` and the typed `env.*` readers in `configure` | Every bad or missing value is reported at startup ([Configuration](https://laravel.com/go/docs/configuration)) |
| `services.From(ctx)` for integrations | One goroutine-safe set of services built once at startup (same page, [Request lifecycle](https://laravel.com/go/docs/lifecycle)) |
| `ctx context.Context` as the first parameter below handlers | The same function runs in requests, jobs, commands and tests ([The context](https://laravel.com/go/docs/context)) |
| `r.Background(…)` for short after-response work; a queued job for work that must happen | Background work is never retried (same page) |
| `laravel.Once` / `laravel.OnceFor` for per-request memoisation | Runs once per request; errors are remembered (same page) |
| `model.FromRoute[T](r, "post")` and `model.Find` | A missing row becomes a 404 ([Handlers](https://laravel.com/go/docs/handlers), [Models](https://laravel.com/go/docs/models)) |
| Named routes with `urls.Route` / `web.RedirectRoute` and `.Where` constraints | Links follow route changes; bad parameters 404 before middleware ([Routing](https://laravel.com/go/docs/routing)) |
| `crypt.Encrypted[T]` fields tagged `json:"-"` for secrets at rest | Encrypted with `APP_KEY`; printing redacts the value ([Encryption](https://laravel.com/go/docs/encryption)) |
| `tests.New(t)` with chained `Assert*` calls; `go test -race ./...` in CI | Each test gets its own config and database ([Testing](https://laravel.com/go/docs/testing)) |
| The release's own `docs/upgrade.md` and the `upgrading-laravel-go` skill | Version-matched upgrade notes, applied oldest first ([Upgrading](https://laravel.com/go/docs/upgrading)) |
| `./app migrate --force` before serving and `./app queue:restart` after a binary swap | A database lock keeps each migration to one run across servers ([Deployment](https://laravel.com/go/docs/deployment)) |
