# .NET MAUI 10 — use these

Prefer on .NET MAUI **10** unless the product ADR pins older.

| Prefer | Why / source |
|--------|--------------|
| `net10.0-*` TFMs while the app is on this slice | MAUI 10 line, supported only until 2027-05-11 ([MAUI policy](https://dotnet.microsoft.com/en-us/platform/support/policy/maui); [What's new](https://learn.microsoft.com/en-us/dotnet/maui/whats-new/dotnet-10?view=net-maui-10.0)) |
| `dotnet publish` scoped to the **app project** | Avoids publishing every solution project ([Android CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0)) |
| Android **AAB** for Play; **APK** when sideloading | Store vs ad-hoc ([Deployment](https://learn.microsoft.com/en-us/dotnet/maui/deployment/?view=net-maui-10.0)) |
| iOS **IPA** with ArchiveOnBuild + provisioning | ([iOS CLI](https://learn.microsoft.com/en-us/dotnet/maui/ios/deployment/publish-cli?view=net-maui-10.0)) |
| Explicit Windows **MSIX** or **unpackaged** (`WindowsPackageType=None`) | Deliberate packaging ([MSIX](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-cli?view=net-maui-10.0), [unpackaged](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-unpackaged-cli?view=net-maui-10.0)) |
| Portable Windows RIDs (`win-x64` / `win-x86`) on .NET 10 | `win10-*` RIDs removed ([unpackaged](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-unpackaged-cli?view=net-maui-10.0)) |
| Signing passwords via CLI or the `file:` prefix (`env:` for APK only) — not plaintext in csproj | `env:` is not supported when the package format is `aab` ([Android CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0)) |
