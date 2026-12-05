# UIKit iOS — version slice

**Release line:** UIKit on current iOS / iPadOS / visionOS SDKs (interop with SwiftUI) — [UIKit](https://developer.apple.com/documentation/uikit)  
**Docs:** [UIHostingController](https://developer.apple.com/documentation/swiftui/uihostingcontroller) · [NSLayoutAnchor](https://developer.apple.com/documentation/uikit/nslayoutanchor)  
**Checked:** 2026-12-05

When Apple ships a breaking UIKit layout or interop change that needs a new baseline, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these for UIKit / interop work |
| [`stop-using.md`](stop-using.md) | Legacy habits — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing UIKit code: open this slice **and** re-check the Apple pages above. The product SRS/ADR owns the SDK and deployment pins.
