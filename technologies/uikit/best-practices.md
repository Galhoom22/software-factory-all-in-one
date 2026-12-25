# UIKit — best practices (modern baseline)

Sources: [UIHostingController](https://developer.apple.com/documentation/swiftui/uihostingcontroller), [NSLayoutAnchor](https://developer.apple.com/documentation/uikit/nslayoutanchor), [translatesAutoresizingMaskIntoConstraints](https://developer.apple.com/documentation/uikit/uiview/translatesautoresizingmaskintoconstraints), [Custom containers](https://developer.apple.com/documentation/uikit/creating-a-custom-container-view-controller), [Custom traits](https://developer.apple.com/documentation/uikit/providing-data-to-the-view-hierarchy-with-custom-traits).

## 1. SwiftUI interop

- Host SwiftUI in UIKit with `UIHostingController` — present it or embed it as a child ([UIHostingController](https://developer.apple.com/documentation/swiftui/uihostingcontroller)).
- When embedding: `addChild` → add the child's view → activate Auto Layout constraints → `didMove(toParent:)` ([Custom containers](https://developer.apple.com/documentation/uikit/creating-a-custom-container-view-controller)).

## 2. Layout

- Prefer **programmatic Auto Layout** with `NSLayoutAnchor` over inventing new storyboards for new screens ([NSLayoutAnchor](https://developer.apple.com/documentation/uikit/nslayoutanchor)).
- Set `translatesAutoresizingMaskIntoConstraints = false` on subviews you constrain yourself — not on `self` inside a custom view, and not on UIKit-managed views ([docs](https://developer.apple.com/documentation/uikit/uiview/translatesautoresizingmaskintoconstraints)).

## 3. Traits

- Adapt to size class, layout direction, and interface style through the trait environment; use custom traits only when the hierarchy needs app-specific data ([Custom traits](https://developer.apple.com/documentation/uikit/providing-data-to-the-view-hierarchy-with-custom-traits)).

## 4. App life cycle

- Build every app on the scene-based life cycle: a `UIApplicationSceneManifest` in `Info.plist` and a `UIWindowSceneDelegate` that owns the window. Built with the iOS 27 SDK without it, an app does not launch ([UIKit updates](https://developer.apple.com/documentation/updates/uikit), checked 2026-12-25).
- Keep a launch screen key in `Info.plist` (`UILaunchScreen`, `UILaunchScreens`, `UILaunchStoryboardName` or `UILaunchStoryboards`): apps built with the 27 SDK must have one ([iOS 27 release notes](https://developer.apple.com/documentation/ios-ipados-release-notes/ios-ipados-27-release-notes), checked 2026-12-25).

## 5. Storyboards

- Keep existing storyboards that already ship; do **not** add new storyboard screens for greenfield UIKit work unless the product ADR requires Interface Builder.
