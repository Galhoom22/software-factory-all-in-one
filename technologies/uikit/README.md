# UIKit — technology pack

**Pinned slice for new work in this pack:** **UIKit for iOS** (interop with SwiftUI via `UIHostingController`; programmatic Auto Layout) — [UIKit](https://developer.apple.com/documentation/uikit) · [UIHostingController](https://developer.apple.com/documentation/swiftui/uihostingcontroller). Docs checked **2026-12-05**.  
**Official home:** [UIKit](https://developer.apple.com/documentation/uikit) · [UI with UIKit](https://developer.apple.com/tutorials/swiftui-concepts/exploring-the-structure-of-a-swiftui-app) · [NSLayoutAnchor](https://developer.apple.com/documentation/uikit/nslayoutanchor) · [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines)

**Context7:** `/websites/developer_apple_uikit` (verified this session).

## When to open this pack

- **New UIKit screens** or **UIKit↔SwiftUI interop** in an existing UIKit app (host SwiftUI with `UIHostingController`).
- Preferring **code UI + Auto Layout** over new storyboards for greenfield UIKit work.
- Adapting layout to **traits** (size class, layout direction, interface style).

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated Apple URLs (dated) |
| [`best-practices.md`](best-practices.md) | Interop, Auto Layout, traits |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in UIKit form |
| [`uikit-ios/`](uikit-ios/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- Prefer **SwiftUI** for greenfield Apple UI when the product ADR allows it ([`swiftui/`](../swiftui/README.md)). This pack covers UIKit-first and mixed apps.
- SDK and deployment target pins stay with the product SRS / App Store Connect rules (see SwiftUI pack).

## Related

- SwiftUI (prefer for new Apple UI): [`swiftui/`](../swiftui/README.md)
- Language: [`swift/`](../swift/README.md)
- Persistence: [`swiftdata/`](../swiftdata/README.md)
- Mobile release: [`07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md)
