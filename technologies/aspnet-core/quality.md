# ASP.NET Core — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`aspnet-core-10/`](aspnet-core-10/README.md); C# craft lives in [`csharp/quality.md`](../csharp/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | ASP.NET Core shape |
|------|--------------------|
| Names reveal intent | Endpoint groups and handlers named for the resource and action |
| Functions do one thing | Thin endpoints; logic in services registered in DI |
| Async all the way | No `.Result` or `.Wait()` ([Performance](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/best-practices?view=aspnetcore-10.0)) |
| Errors are part of the design | Problem Details from one exception handler |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Minimal API endpoint groups or controllers, consistently per product | Mixing styles at random |
| `IHttpClientFactory` and typed clients | `new HttpClient()` per call |
| Background work in hosted services or a queue | Long work inside the request |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The built-in DI container, options and middleware pipeline cover most needs.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — no sync-over-async, validation on, secrets outside the app, rate limits on public endpoints.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read What's new and the breaking changes for the pinned .NET line this session.
