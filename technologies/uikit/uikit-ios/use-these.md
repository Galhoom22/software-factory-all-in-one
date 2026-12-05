# UIKit iOS — use these

Prefer unless the product ADR pins otherwise.

| Prefer | Why / source |
|--------|--------------|
| `UIHostingController` to host SwiftUI in a UIKit hierarchy | Official interop entry point ([UIHostingController](https://developer.apple.com/documentation/swiftui/uihostingcontroller)) |
| Child containment: `addChild` → constraints → `didMove(toParent:)` | Correct lifecycle ([Custom containers](https://developer.apple.com/documentation/uikit/creating-a-custom-container-view-controller)) |
| `NSLayoutAnchor` constraints activated with `NSLayoutConstraint.activate` | Programmatic Auto Layout ([NSLayoutAnchor](https://developer.apple.com/documentation/uikit/nslayoutanchor)) |
| `translatesAutoresizingMaskIntoConstraints = false` on constrained subviews | Required for Auto Layout on added subviews ([docs](https://developer.apple.com/documentation/uikit/uiview/translatesautoresizingmaskintoconstraints)) |
| Trait-driven layout and appearance | Size class, layout direction, interface style ([UITraitCollection](https://developer.apple.com/documentation/uikit/uitraitcollection)) |
| Code UI for new screens | Avoids new storyboard surface area in greenfield UIKit |
