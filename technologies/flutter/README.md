# Flutter — technology pack (FlutterFire, Firebase, Firestore, FCM)

For Firebase projects, start with the [target and release checks](best-practices.md#6-flutterfire). Review [Firebase mistakes](flutter-3.50/common-mistakes.md#firebase) and resolve unsupported features before promising desktop delivery.

**Pinned slice for new work in this pack:** **Flutter 3.50** (stable **3.50.3**, released 2026-12-10, with Dart **3.14.3** — [official release manifest](https://storage.googleapis.com/flutter_infra_release/releases/releases_linux.json)). Docs checked **2026-12-19**.<br>
**Official home:** [docs.flutter.dev](https://docs.flutter.dev/) · [Architecture guide](https://docs.flutter.dev/app-architecture/guide) · [Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations) · [Performance best practices](https://docs.flutter.dev/perf/best-practices) · [Breaking changes](https://docs.flutter.dev/release/breaking-changes)

**Context7:** Flutter `/flutter/website`, FlutterFire `/firebase/flutterfire` (checked 2026-12-19).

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
