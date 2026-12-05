# .NET MAUI 10 — common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Publishing the `.sln` | Every project publishes; failures cascade ([Android CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0)) | `dotnet publish` the app `.csproj` |
| Keystore passwords committed in csproj | Secret leak | Omit passwords from the file; pass at publish time |
| Uploading APK to Play Console when AAB is required | Rejected upload | Set `AndroidPackageFormats=aab` for store builds |
| Mixing MSIX and unpackaged without setting `WindowsPackageType` | Wrong Windows output | Explicit MSIX vs `None` |
| Using `win10-*` RID after upgrading to .NET 10 | NETSDK1083 / failed publish | Portable `win-x64` / `win-x86` |
