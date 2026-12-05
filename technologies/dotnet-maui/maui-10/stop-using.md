# .NET MAUI 10 — stop using these

Sources: [Android publish CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0), [Windows unpackaged](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-unpackaged-cli?view=net-maui-10.0), [What's new](https://learn.microsoft.com/en-us/dotnet/maui/whats-new/dotnet-10?view=net-maui-10.0).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| `dotnet publish` on the whole solution | Publish the MAUI app project only |
| Plaintext `AndroidSigningKeyPass` / `AndroidSigningStorePass` in the csproj | CLI args or `env:` / `file:` prefixes |
| Assuming APK is enough for Google Play | AAB for Play Store upload |
| `win10-x64` / `win10-x86` RIDs on .NET 10 | `win-x64` / `win-x86` |
| Sync animation APIs removed/deprecated in .NET 10 (`FadeTo`, …) | `*Async` replacements ([What's new](https://learn.microsoft.com/en-us/dotnet/maui/whats-new/dotnet-10?view=net-maui-10.0)) |
| `ClickGestureRecognizer` / `Accelerator` (removed) | `TapGestureRecognizer` / `KeyboardAccelerator` |
