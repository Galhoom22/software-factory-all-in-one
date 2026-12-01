# ASP.NET Core — best practices (modern baseline)

Defaults for agents writing **ASP.NET Core 10** under this pack, with the [`csharp/`](../csharp/README.md) pack. Version notes live in [`aspnet-core-10/`](aspnet-core-10/README.md).

## 1. Performance ([Performance best practices](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/best-practices?view=aspnetcore-10.0))

- **Avoid blocking calls:** never block asynchronous code with `Task.Wait` or `Task<TResult>.Result`; synchronous blocking starves the thread pool.
- Return large collections in pages or as `IAsyncEnumerable<T>`; avoid reading large request or response bodies into memory, and prefer `ReadFormAsync` over `Request.Form`.
- Pool outgoing HTTP connections with **`IHttpClientFactory`**; cache aggressively; compress responses; run long work outside the HTTP request.
- Treat `HttpContext` as request-scoped: do not store it in a field, use it from several threads, use it after the request, or capture it (or injected services) in background work; do not change status or headers after the body has started.
- Use the latest patch of the pinned major version ([support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)); minimise exceptions on hot paths.

## 2. Validation and errors

- Turn on the built-in **Minimal API validation** (new in 10) for query, header and body data; it integrates with `IProblemDetailsService` ([What's new](https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-10.0?view=aspnetcore-10.0)).
- In production use `UseExceptionHandler` with Problem Details (`AddProblemDetails`); enable the developer exception page only in Development and never share detailed exception information publicly ([Handle errors](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0)).

## 3. Secrets, HTTPS and abuse

- Never store passwords or sensitive data in source code or configuration files. Secret Manager is for development only and does not encrypt; production secrets are not used in development or test, are not deployed with the app, and are read through a controlled store such as a key vault ([App secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0)).
- Serve over HTTPS; configure API projects to listen and respond only over HTTPS — HSTS is a browser instruction and is not in the default API template ([Enforce HTTPS](https://learn.microsoft.com/en-us/aspnet/core/security/enforcing-ssl?view=aspnetcore-10.0)).
- Add **rate limiting**: register policies with `AddRateLimiter`, add the middleware with `UseRateLimiter` (after `UseRouting` when endpoint-specific policies are used), and apply named policies to public endpoints with `RequireRateLimiting` ([Rate limiting](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit?view=aspnetcore-10.0)).

## 4. API description

- Generate the OpenAPI document with `Microsoft.AspNetCore.OpenApi`; ASP.NET Core 10 produces **OpenAPI 3.1** (with documented breaking changes from 3.0), can emit YAML, and can include XML doc comments ([What's new](https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-10.0?view=aspnetcore-10.0), [OpenAPI](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview?view=aspnetcore-10.0)).
