# UIKit iOS — common mistakes

| Mistake | Why it hurts | Fix |
|---------|--------------|-----|
| Forgetting `didMove(toParent:)` after embedding | Appearance and events never fully wire up | Finish the containment sequence ([Custom containers](https://developer.apple.com/documentation/uikit/creating-a-custom-container-view-controller)) |
| Auto Layout warnings / broken layout after `addSubview` | Autoresizing masks fight constraints | `translatesAutoresizingMaskIntoConstraints = false` then activate anchors |
| Building a new feature only in a storyboard | Harder review, merge conflicts, weak RTL/trait control | Prefer code UI for new work |
| Hosting SwiftUI then ignoring safe area / size | Hosted content clips or ignores parent layout | Constrain the hosting controller's view; use size options on `UIHostingController` |
| Ignoring layout direction traits | Broken RTL | Read `UITraitCollection` / layout direction |
