# .NET MAUI — technology pack

**Pinned slice for new work in this pack:** **.NET MAUI on .NET 10** (`net10.0-*` TFMs) — [What's new in .NET MAUI for .NET 10](https://learn.microsoft.com/en-us/dotnet/maui/whats-new/dotnet-10?view=net-maui-10.0) · [Deployment](https://learn.microsoft.com/en-us/dotnet/maui/deployment/?view=net-maui-10.0). Docs checked **2026-12-05**.  
**Official home:** [.NET MAUI docs](https://learn.microsoft.com/en-us/dotnet/maui/?view=net-maui-10.0) · [Publish Android CLI](https://learn.microsoft.com/en-us/dotnet/maui/android/deployment/publish-cli?view=net-maui-10.0) · [Publish iOS CLI](https://learn.microsoft.com/en-us/dotnet/maui/ios/deployment/publish-cli?view=net-maui-10.0) · [Publish Windows MSIX](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-cli?view=net-maui-10.0) · [Publish Windows unpackaged](https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/publish-unpackaged-cli?view=net-maui-10.0)

**Context7:** `/dotnet/maui` (verified this session).

## When to open this pack

- Building or publishing a **.NET MAUI** multi-platform app with C#.
- Choosing **MSIX vs unpackaged** (Windows), **AAB vs APK** (Android), or **IPA** (iOS).
- Scoping `dotnet publish` correctly and keeping signing secrets out of the csproj.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated Microsoft Learn URLs (dated) |
| [`best-practices.md`](best-practices.md) | Publish and packaging defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in MAUI form |
| [`maui-10/`](maui-10/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Platform pin lives with [`dotnet/`](../dotnet/README.md) and [`csharp/`](../csharp/README.md). This pack is MAUI app craft and publish.
- Do not invent endpoints or store rules outside product SECURITY / COMPLIANCE.

## Related

- Language / platform: [`csharp/`](../csharp/README.md), [`dotnet/`](../dotnet/README.md)
- Mobile release: [`07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md)
