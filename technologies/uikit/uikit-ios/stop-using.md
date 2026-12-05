# UIKit iOS — stop using these

Sources: [UIHostingController](https://developer.apple.com/documentation/swiftui/uihostingcontroller), [translatesAutoresizingMaskIntoConstraints](https://developer.apple.com/documentation/uikit/uiview/translatesautoresizingmaskintoconstraints), [Custom containers](https://developer.apple.com/documentation/uikit/creating-a-custom-container-view-controller).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| New storyboards / XIBs for greenfield UIKit screens | Programmatic views + Auto Layout |
| Adding a SwiftUI view without a hosting controller | `UIHostingController` |
| Embedding a child VC without `addChild` / `didMove(toParent:)` | Full containment sequence |
| Leaving `translatesAutoresizingMaskIntoConstraints` true on views you constrain | Set it to `false` on those subviews |
| Hard-coded frames that ignore traits | Anchors + trait updates |
| Mixing storyboard and programmatic constraints that conflict | One ownership model per view tree |
