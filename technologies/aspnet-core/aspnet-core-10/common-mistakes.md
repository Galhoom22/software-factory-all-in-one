# ASP.NET Core 10 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Blocking on async code | Thread-pool starvation and slow responses under load | Async all the way ([Performance](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/best-practices?view=aspnetcore-10.0)) |
| `new HttpClient()` per request | Socket exhaustion | `IHttpClientFactory` (same page) |
| Capturing `HttpContext` or scoped services in background work | Errors and corrupted state after the request ends | Pass plain values to the background job (same page) |
| Detailed exception pages in production | Stack traces and internals leak | Exception handler with Problem Details ([Handle errors](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0)) |
| Production secrets in development or in the deployed package | Leaked credentials | Separate secrets; a controlled store ([App secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0)) |
| Upgrading to 10 without the breaking-changes list | OpenAPI 3.1 and other changes break clients | Read [Breaking changes in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/compatibility/10.0) |
