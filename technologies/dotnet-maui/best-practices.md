# .NET MAUI — best practices (modern baseline)

Sources: [Deployment](https://learn.microsoft.com/en-us/dotnet/maui/deployment/?view=net-maui-10.0), [Android publish CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0), [iOS publish CLI](https://learn.microsoft.com/en-us/dotnet/maui/ios/deployment/publish-cli?view=net-maui-10.0), [Windows MSIX](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-cli?view=net-maui-10.0), [Windows unpackaged](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-unpackaged-cli?view=net-maui-10.0).

## 1. Scope publish to the app project

- Run `dotnet publish` from the **MAUI app project** folder (or pass that project path). Publishing a whole solution tries every project and breaks when non-app projects are present ([Android publish CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0)).

## 2. Platform packages

| Platform | Artifact | Notes / source |
|----------|----------|----------------|
| Android | **AAB** for Play; **APK** for sideload | `AndroidPackageFormats` = `aab` or `apk` ([Deployment](https://learn.microsoft.com/en-us/dotnet/maui/deployment/?view=net-maui-10.0), [Android CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0)) |
| iOS | **IPA** | `ArchiveOnBuild=true` + signing/provisioning ([iOS CLI](https://learn.microsoft.com/en-us/dotnet/maui/ios/deployment/publish-cli?view=net-maui-10.0)) |
| Windows | **MSIX** packaged or **unpackaged** (`WindowsPackageType=None`) | Choose deliberately ([MSIX](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-cli?view=net-maui-10.0), [unpackaged](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-unpackaged-cli?view=net-maui-10.0)) |

## 3. Secrets

- **Do not** put certificate / keystore **passwords** as plain values in the csproj. Pass them on the CLI, or use `env:` / `file:` prefixes for Android signing passwords ([Android publish CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0)).

## 4. TFMs

- Prefer `net10.0-android`, `net10.0-ios`, `net10.0-windows…` matching the .NET 10 MAUI line ([What's new](https://learn.microsoft.com/en-us/dotnet/maui/whats-new/dotnet-10?view=net-maui-10.0)). Re-check the exact Windows TFM string in the project file before publish.
