# Flutter — technology pack

**Pinned slice for new work in this pack:** **Flutter 3.50** (stable **3.50.1**, released 2026-11-20, with Dart **3.14.0** — [official release manifest](https://storage.googleapis.com/flutter_infra_release/releases/releases_linux.json)). Docs checked **2026-12-01**.  
**Official home:** [docs.flutter.dev](https://docs.flutter.dev/) · [Architecture guide](https://docs.flutter.dev/app-architecture/guide) · [Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations) · [Performance best practices](https://docs.flutter.dev/perf/best-practices) · [Breaking changes](https://docs.flutter.dev/release/breaking-changes)

**Context7:** not connected in the session that created this pack; resolve "Flutter" on first use and record the ID upstream.

## When to open this pack

- Building or reviewing a **Flutter** app (Android, iOS, web, desktop) with the [`dart/`](../dart/README.md) language pack.
- Choosing Flutter's recommended architecture (data and UI layers, MVVM, repositories) and current widget-library packages.
- Upgrading across Flutter releases: every release has a breaking-changes list with migration guides.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated docs.flutter.dev URLs (dated) |
| [`best-practices.md`](best-practices.md) | Architecture, performance and release defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Flutter form |
| [`flutter-3.50/`](flutter-3.50/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Pin the **Flutter SDK** version (it brings Dart); store builds still have to meet each store's rules, so pair this pack with [`android/`](../android/README.md) (target API, AGP) and [`swiftui/`](../swiftui/README.md) (Xcode, App Review, privacy manifest) for the platform side.
- The Flutter team publishes security updates only for the version on the stable branch ([Security](https://docs.flutter.dev/security)); staying current is part of security.
- Stack choice stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR.

## Related

- Language: [`dart/`](../dart/README.md)
- Platform rules: [`android/`](../android/README.md), [`swiftui/`](../swiftui/README.md)
- Mobile release pipeline (signing, store tracks, cross-platform boundaries): [`07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
