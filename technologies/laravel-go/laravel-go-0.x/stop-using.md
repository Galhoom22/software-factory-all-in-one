# Laravel for Go 0.x — stop using these

Sources: the official pages cited per row (checked 2026-12-11).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| `r.FormValue` or decoding `r.Body` by hand | `r.Validate[T]()` ([Handlers](https://laravel.com/go/docs/handlers)); for a top-level JSON array or single value, `r.JSON[T]()`, then each value checked through a struct with a `Rules` method and `validation.Validate` ([Requests](https://laravel.com/go/docs/requests), [Validation](https://laravel.com/go/docs/validation)) |
| Bumping `go.laravel.com` in `go.mod` and stopping there | The full [Upgrading](https://laravel.com/go/docs/upgrading) procedure with the release's `docs/upgrade.md` |
| Validating request input straight into a model struct | A form struct, then copy allowed fields ([Validation](https://laravel.com/go/docs/validation)) |
| `*web.Request` as a parameter of business functions | `ctx context.Context` ([The context](https://laravel.com/go/docs/context)) |
| `context.Background()` or `t.Context()` passed to Laravel functions | The request, job, command or `client.Context()` context; `app.Context(ctx)` elsewhere (same page) |
| `go func() { … r … }()` after the response | `r.Background` or a queued job (same page) |
| A `middleware` (or `util`) package in the app | Middleware in its feature package ([Directory structure](https://laravel.com/go/docs/structure)) |
| `route.Post` for a standard `http.Handler` | `route.Handle("POST /path", h)` ([Handlers](https://laravel.com/go/docs/handlers)) |
| User input interpolated into `db.Unprepared` | `?` placeholders with `db.Select` / `db.Exec` ([Database](https://laravel.com/go/docs/database)) |
| `time.Now()` in code that tests must move through time | `date.Now(ctx)` ([Testing](https://laravel.com/go/docs/testing)) |
| Reusing the development `APP_KEY` in production | A separate key from `./app key:generate --show` ([Deployment](https://laravel.com/go/docs/deployment)) |
| PHP Laravel habits (Eloquent, Artisan, Composer packages) | This edition's Go APIs — see [`../README.md`](../README.md) § Product vs pack |
