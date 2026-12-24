# SwiftUI — technology pack

**Pinned slice for new work in this pack:** **SwiftUI with the 27 SDKs** (Xcode **27.3**, iOS / iPadOS / macOS / watchOS / tvOS / visionOS **27.3** SDKs, Swift 6.4 — [Xcode 27.3 release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_3-release-notes)). Docs checked **2026-12-01**.  
**Official home:** [SwiftUI](https://developer.apple.com/documentation/swiftui) · [SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui) · [Managing model data in your app](https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app) · [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) · [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

**Context7:** not connected in the session that created this pack; resolve "SwiftUI" on first use and record the ID upstream. Apple documentation renders in the browser; read a page's text from its JSON at `https://developer.apple.com/tutorials/data/documentation/<path>.json`.

## When to open this pack

- Building or reviewing **SwiftUI** screens for any Apple platform, together with the [`swift/`](../swift/README.md) language pack.
- Choosing current data flow (Observation, `@State`, `@Environment`) and navigation (`NavigationStack`, `NavigationSplitView`) over the iOS 13–15 era APIs.
- Preparing an Apple app for delivery: privacy manifest, App Review readiness, the SDK that App Store Connect requires.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated Apple URLs (dated) |
| [`best-practices.md`](best-practices.md) | Modern SwiftUI and Apple-delivery defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in SwiftUI form |
| [`swiftui-27/`](swiftui-27/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- **SDK and deployment target are separate pins.** The SDK sets which APIs you can call; the minimum deployment target sets which devices run the app. Observation needs iOS 17 / macOS 14 or later ([migration article](https://developer.apple.com/documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro)); the new navigation types need iOS 16 / macOS 13 or later ([Migrating to new navigation types](https://developer.apple.com/documentation/swiftui/migrating-to-new-navigation-types)). APIs newer than the deployment target need `if #available`.
- App Store Connect requires iOS, iPadOS, tvOS, visionOS and watchOS uploads built with Xcode 26 or later and the 26 SDKs (since 2026-04-28; macOS apps have a lower minimum — [Upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)), and iOS / iPadOS apps that target iOS 13 or later (since 2026-09-09) ([Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/)). From April 2027 uploads need the 27 SDKs, and iOS / iPadOS apps a target of 15 or later ([Submitting](https://developer.apple.com/app-store/submitting/), checked 2026-12-24). Re-read that page before every release.
- UIKit and AppKit stay valid where the product needs them; this pack does not mandate rewriting them.

## Related

- Language: [`swift/`](../swift/README.md)
- UIKit interop / UIKit-first work: [`uikit/`](../uikit/README.md) · Persistence: [`swiftdata/`](../swiftdata/README.md)
- Accessibility bar: WCAG through the product's SECURITY / design docs, plus Apple's [accessibility fundamentals](https://developer.apple.com/documentation/swiftui/accessibility-fundamentals)
- Mobile delivery and stores: [`09-CI-CD.md`](../../09-CI-CD.md)
- Mobile release pipeline (signing, TestFlight, App Store Connect): [`07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
