# Laravel for Go 0.x — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Forgetting to add a listener to `listeners.All` | Laravel never calls it and nothing warns you | Register it in the same change and cover it with a test ([Directory structure](https://laravel.com/go/docs/structure)) |
| Leaving `APP_ENV` unset locally | The app runs as `production` | Set `APP_ENV=local` in `.env` ([Configuration](https://laravel.com/go/docs/configuration)) |
| Making `services.New` fail on a missing secret | `key:generate` cannot run on a fresh clone | Fall back to empty; fail where the value is used — [`best-practices.md`](../best-practices.md) § 2 |
| Mutating shared config | Every request shares one `config.Config` | Treat it as read-only — [`best-practices.md`](../best-practices.md) § 2 |
| A goroutine that keeps `r` after the response | Its queries fail; a panic there ends the whole app | `r.Background` with its own `ctx`, or a queued job ([The context](https://laravel.com/go/docs/context)) |
| Mutating a `laravel.Once` result | Other callers in the request see the change | Treat pointer, slice and map results as read-only (same page) |
| `TrustHosts` list without `APP_URL`'s host | Production answers `400` to its own domain | Include it; `*.example.com` excludes the apex ([Middleware](https://laravel.com/go/docs/middleware)) |
| `CacheHeaders{Public: true}` on a route that sets cookies | Shared caches may store a user's response | Keep `Public` off web routes that set cookies (same page) |
| Passing an empty slice to `db.In` | The query errors without running | Check for empty input first ([Database](https://laravel.com/go/docs/database)) |
| Sorting by a user-supplied column name | Unknown columns panic; `WhereRaw` skips the check | Validate against an allow-list ([Models](https://laravel.com/go/docs/models)) |
| Querying an encrypted column by equality | It never matches | Store and query a hash in a separate indexed column ([Encryption](https://laravel.com/go/docs/encryption)); pick the scheme for guessable values with [`data-protection.md`](../../../07-judgment/data-protection.md) |
| Upgrading across several releases with only the newest notes | Breaking changes from the releases in between are missed | Apply every `docs/upgrade.md` section newer than the starting version, oldest first ([Upgrading](https://laravel.com/go/docs/upgrading)) |
| Changing `APP_CIPHER` after data exists | All encrypted data becomes unreadable, even with previous keys | Choose the cipher before generating `APP_KEY` ([Encryption](https://laravel.com/go/docs/encryption)) |
| Shipping only the binary | Assets, stored files or SSR files are missing | Ship `public/`, `storage/` and `bootstrap/ssr/` beside it ([Deployment](https://laravel.com/go/docs/deployment)); views are embedded in the binary ([Directory structure](https://laravel.com/go/docs/structure)) |
| Uploads on local `storage/` in production | Files vanish on the next deploy | Object storage or an S3-compatible disk (same page) |
