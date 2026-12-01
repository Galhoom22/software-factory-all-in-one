# Dart — technology pack

**Pinned slice for new work in this pack:** **Dart 3.14** (stable **3.14.1**, 2026-11-17, from the [official stable channel](https://storage.googleapis.com/dart-archive/channels/stable/release/latest/VERSION); language release **3.14.0**, 2026-11-11 — [SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)). Flutter 3.50.1 bundles Dart 3.14.0. Docs checked **2026-12-01**.  
**Official home:** [dart.dev](https://dart.dev/) · [Effective Dart](https://dart.dev/effective-dart) · [Language tour](https://dart.dev/language) · [Linter rules](https://dart.dev/tools/linter-rules) · [What's new](https://dart.dev/resources/whats-new)

**Context7:** not connected in the session that created this pack; resolve "Dart" on first use and record the ID upstream.

## When to open this pack

- Writing or reviewing **Dart language** code: Flutter apps (with the [`flutter/`](../flutter/README.md) pack), command-line tools, servers, packages for pub.dev.
- Choosing Dart 3 defaults (sound null safety, records, patterns, class modifiers, dot shorthands, primary constructors) over Dart 2 habits.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated dart.dev URLs (dated) |
| [`best-practices.md`](best-practices.md) | Modern Dart defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Dart form |
| [`dart-3.14/`](dart-3.14/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **The SDK constraint sets the language version.** A feature is available only when the package's `environment: sdk:` lower bound reaches the release that added it, for example `sdk: '^3.13.0'` for primary constructors ([SDK changelog](https://github.com/dart-lang/sdk/blob/main/CHANGELOG.md)). Raising that bound is a product decision recorded in the ADR.
- In a Flutter app the Dart SDK comes with the pinned Flutter SDK; do not pin Dart separately.
- Do not rewrite a product into Dart; stack choice stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR.

## Related

- UI framework: [`flutter/`](../flutter/README.md)
- Packages over reinvention (pub.dev): [`07-judgment/packages.md`](../../07-judgment/packages.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
