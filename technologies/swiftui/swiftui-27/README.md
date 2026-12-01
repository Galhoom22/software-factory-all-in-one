# SwiftUI with the 27 SDKs — version slice

**SDKs:** iOS, iPadOS, macOS, watchOS, tvOS and visionOS **27.2**, shipped in Xcode **27.2** with Swift 6.4 — [release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-27_2-release-notes)  
**What changed:** [SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui) (June 2026 and September 2026 entries)  
**Store minimum at check:** Xcode 26 and the 26 SDKs for iOS, iPadOS, tvOS, visionOS and watchOS uploads — [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/)  
**Checked:** 2026-12-01

**Also note:** several June 2026 changes apply only when the project is built with Xcode 27 or later (for example `@State` using the `State()` macro and `ContentBuilder`). When the next SDK line ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on the 27 SDKs |
| [`stop-using.md`](stop-using.md) | Deprecated / legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing SwiftUI: open this slice **and** re-read SwiftUI updates for the product's pinned Xcode. The product SRS/ADR owns the Xcode, SDK and deployment-target pins; an API newer than the deployment target needs `if #available`.
