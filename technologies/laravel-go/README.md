# Laravel for Go — technology pack

**Pinned slice for new work in this pack:** **Laravel for Go 0.x** — the vendor labels it "currently in beta" ([Upgrading](https://laravel.com/go/docs/upgrading)). The docs header reads "Documentation version: 0.x", and the [installation page](https://laravel.com/go/docs/installation) warns that releases before 1.0 may include breaking changes to APIs and configuration. It needs **Go 1.27 or later**. Upgrades follow the official [Upgrading](https://laravel.com/go/docs/upgrading) procedure: every release ships a version-matched `docs/upgrade.md` inside the module. Latest release **v0.5.0** (2026-12-22); read the [changelog](https://github.com/laravel/go-framework/blob/0.x/CHANGELOG.md) before each bump. Docs checked **2026-12-11**.  
**Official home:** [Installation](https://laravel.com/go/docs/installation) · [Configuration](https://laravel.com/go/docs/configuration) · [Directory structure](https://laravel.com/go/docs/structure) · [Request lifecycle](https://laravel.com/go/docs/lifecycle) · [The context](https://laravel.com/go/docs/context) · [Deployment](https://laravel.com/go/docs/deployment)

**Context7:** not verified in the session that created this pack; resolve "Laravel for Go" on first use and record the ID upstream.

## When to open this pack

- Building or reviewing an application created with `laravel new --go`, together with the [`go/`](../go/README.md) language pack.
- Preparing such an application for production: [`best-practices.md`](best-practices.md) § 9 is the release gate.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated laravel.com/go/docs URLs (dated) |
| [`best-practices.md`](best-practices.md) | Install, configuration, context, requests, data, testing and deployment defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Laravel for Go form |
| [`laravel-go-0.x/`](laravel-go-0.x/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **Beta risk is a product decision.** A product that picks a pre-1.0 framework records it in the ADR with the risk named, sets the exact `go.laravel.com` version in `go.mod` (committing `go.mod` and `go.sum`), and upgrades only through the official procedure in [`best-practices.md`](best-practices.md) § 10.
- **Not the PHP framework.** The [`laravel/`](../laravel/README.md) pack (Eloquent, Artisan, Composer) does not apply. Familiar ideas such as routes, middleware, validation and migrations have their own Go APIs here; read this pack, not the PHP one.
- **Stack choice** stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR. The sibling edition for Rust is [`laravel-rust/`](../laravel-rust/README.md).

## Graduation to stable

Follow [`technologies/README.md` § Beta packs and graduation](../README.md#beta-packs-and-graduation-hard-trigger--no-ask). For this pack:

- **Stable signal:** the **Documentation version** header on any laravel.com/go/docs page (0.x today) and the beta notice on the [installation page](https://laravel.com/go/docs/installation).
- **Re-check at stable:** the minimum Go version (1.27 today) and the module path (`go.laravel.com`), whether the docs then publish a changelog and a support policy, and whether the [Upgrading](https://laravel.com/go/docs/upgrading) procedure changes.
- **Topics not yet distilled** (open each from the official docs navigation): authentication, authorization, CSRF, sessions and cookies, rate limiting, hashing, migrations and schema, queries and relationships, pagination, queues, scheduling and console commands, events, errors and logging, caching and Redis, mail and notifications, file storage, the HTTP client, views and templates, Inertia, broadcasting, feature flags.
- **Kept on purpose:** Go language craft stays in the [`go/`](../go/README.md) pack; graduation never duplicates it.

## Related

- Language: [`go/`](../go/README.md)
- Default frontend: [`inertiajs/`](../inertiajs/README.md), [`react/`](../react/README.md), [`typescript/`](../typescript/README.md), [`tailwindcss/`](../tailwindcss/README.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
