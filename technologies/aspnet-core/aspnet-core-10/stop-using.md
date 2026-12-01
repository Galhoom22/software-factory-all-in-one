# ASP.NET Core 10 — stop using these

Sources: [Performance best practices](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/best-practices?view=aspnetcore-10.0), [Handle errors](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling?view=aspnetcore-10.0), [App secrets](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0).

| Stop using | Use instead |
|------------|-------------|
| `Task.Wait`, `.Result` and other sync-over-async | `await` |
| `Request.Form` | `ReadFormAsync` |
| Reading whole large bodies into memory | Streaming |
| `HttpContext` stored in fields or used from background threads | Copy the values you need inside the request |
| The developer exception page outside Development | `UseExceptionHandler` with Problem Details |
| Passwords or keys in `appsettings.json` or source code | A secret store |
| Secret Manager as a production store | It is unencrypted and for development only |
| A hand-rolled validation layer for Minimal APIs on 10 | The built-in validation (`AddValidation`), after moving every rule the old layer enforced into attributes or `IValidatableObject`, registering validation for types in other assemblies, and keeping explicit checks for nullable value-type parameters, which 10 does not validate. Rules that need asynchronous I/O, such as a database check, stay in an endpoint filter or the handler unless your version supports `AsyncValidationAttribute` and `IAsyncValidatableObject` ([Validation](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/validation?view=aspnetcore-10.0), [What's new in 10](https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-10.0?view=aspnetcore-10.0)) |
