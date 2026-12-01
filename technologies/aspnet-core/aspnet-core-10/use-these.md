# ASP.NET Core 10 — use these

| Prefer | Why / source |
|--------|--------------|
| Built-in Minimal API validation with Problem Details | New in 10 ([What's new](https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-10.0?view=aspnetcore-10.0)) |
| Server-Sent Events for one-way streaming | New in 10 (same page) |
| OpenAPI 3.1 documents (YAML where useful) with XML doc comments | New in 10 (same page) |
| `UseExceptionHandler` + `AddProblemDetails` | Safe production errors ([Handle errors](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0)) |
| `IHttpClientFactory` | Pooled connections ([Performance](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/best-practices?view=aspnetcore-10.0)) |
| `IAsyncEnumerable<T>` and paging for large results | Lower memory use (same page) |
| `AddRateLimiter` with named policies | Abuse protection ([Rate limiting](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit?view=aspnetcore-10.0)) |
| A key vault (or equivalent store) for production secrets | Secrets outside the app ([App secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0)) |
