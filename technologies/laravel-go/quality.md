# Laravel for Go — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Framework defaults live in [`best-practices.md`](best-practices.md); Go language craft lives in [`go/quality.md`](../go/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Laravel for Go shape |
|------|----------------------|
| Names reveal intent | Packages named for what they provide (`billing.Charge`), handlers named by action (`posts.Store`) ([Directory structure](https://laravel.com/go/docs/structure)) |
| Functions do one thing | A handler validates, calls a feature function, and returns a response; business logic lives below it and takes `ctx` ([The context](https://laravel.com/go/docs/context)) |
| Errors are part of the design | Return `web.Fail(err)`; validation errors come back as `422` or a redirect with errors, never swallowed ([Handlers](https://laravel.com/go/docs/handlers), [Validation](https://laravel.com/go/docs/validation)) |
| Explicit dependencies | Integrations through `services.From(ctx)`, settings through `config.From(r)`; no global state ([Configuration](https://laravel.com/go/docs/configuration), [Request lifecycle](https://laravel.com/go/docs/lifecycle)) |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Feature packages at the module root, each holding its own middleware | A `middleware`, `util` or `common` package ([Directory structure](https://laravel.com/go/docs/structure)) |
| Validated form structs copied field by field into models | Binding request input straight into a model struct ([Validation](https://laravel.com/go/docs/validation)) |
| Queued jobs for work that must happen | Fire-and-forget goroutines holding `r` ([The context](https://laravel.com/go/docs/context)) |
| Standard `net/http` handlers and middleware mounted with `route.Handle` / `web.WrapMiddleware` | Re-implementing what the Go ecosystem already ships ([Handlers](https://laravel.com/go/docs/handlers), [Middleware](https://laravel.com/go/docs/middleware)) |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The framework already supplies middleware chains, services and queued jobs; add a pattern only when it removes real duplication.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — every input read through `r.Validate` (a top-level JSON array or single value through `r.JSON` with each item's `failed` list and `err` from `validation.Validate` both checked, [`best-practices.md`](best-practices.md) § 4), every listener and job registered, no goroutine holding `r`, production `APP_DEBUG=false`.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — the framework is pre-1.0, so re-read the docs pages the change touches this session.
