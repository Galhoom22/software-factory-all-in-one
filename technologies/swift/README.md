# Swift — technology pack

**Pinned slice for new work in this pack:** **Swift 6.4** (current stable **6.4.3** on the [install page](https://www.swift.org/install/); language release announced **2026-09-15** in [Swift 6.4 Released](https://www.swift.org/blog/swift-6.4-released/)). Docs checked **2026-12-01**.  
**Official home:** [Swift documentation](https://www.swift.org/documentation/) · [The Swift Programming Language](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/) · [API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/) · [Migrating to Swift 6](https://www.swift.org/migration/documentation/migrationguide/) · [Swift Testing](https://developer.apple.com/documentation/testing)

**Context7:** not connected in the session that created this pack. Resolve "Swift" with `resolve-library-id` on first use and keep the chosen ID in your session notes; in a vendored copy, propose the verified ID upstream.

**Reading the docs as an agent:** swift.org and Apple documentation pages render in the browser, so a plain page fetch can return an empty shell. Each DocC page serves its text as JSON under `/data/` in the same path, for example `https://docs.swift.org/swift-book/data/documentation/the-swift-programming-language/concurrency.json` or `https://developer.apple.com/tutorials/data/documentation/testing.json`.

## When to open this pack

- Writing or reviewing **Swift language** code: iOS, iPadOS, macOS, watchOS, tvOS and visionOS apps, Swift packages, server-side Swift, CLIs.
- Choosing Swift 6 data-race-safe defaults over Swift 5 habits (completion handlers, unchecked global state, `DispatchQueue` for everything).
- Separating the **language** (this pack) from the UI framework ([`swiftui/`](../swiftui/README.md)) and from Apple platform delivery (Xcode, signing, App Store Connect), which the SwiftUI pack covers.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated swift.org and Apple URLs (dated) |
| [`best-practices.md`](best-practices.md) | Modern Swift defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Swift form |
| [`swift-6.4/`](swift-6.4/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **Compiler version and language mode are separate pins.** The Swift 6 compiler supports the language modes "6", "5", "4.2" and "4", and the Swift 6 mode is opt-in per target ([Migrating to Swift 6](https://www.swift.org/migration/documentation/migrationguide/)). New targets use the Swift 6 mode; an existing product records its mode in an ADR.
- On Apple platforms the toolchain comes with Xcode: Xcode 27.2 ships Swift 6.4 and the 27.2 SDKs ([Xcode 27.2 release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_2-release-notes)). App Store Connect has required Xcode 26 or later with the 26 SDKs since 2026-04-28 ([Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/)).
- Do **not** silently rewrite a product to Swift; stack choice stays [`stack-selection.md`](../../07-judgment/stack-selection.md) + product ADR.

## Related

- UI and Apple app delivery: [`swiftui/`](../swiftui/README.md)
- Design patterns / Context7 / human review: factory `07-judgment/`
- Packages over reinvention (Swift Package Manager): [`07-judgment/packages.md`](../../07-judgment/packages.md)
- Industry surfaces (iOS, macOS, server): [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
