# SwiftUI with the 27 SDKs — stop using these

Sources: [Migrating to the Observable macro](https://developer.apple.com/documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro), [Migrating to new navigation types](https://developer.apple.com/documentation/swiftui/migrating-to-new-navigation-types), [SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui).

**Rule for agents:** do not introduce the left column in new code when the deployment target allows the right one (iOS 17 / macOS 14 for Observation, iOS 16 / macOS 13 for navigation). Migrate incrementally; the two observation systems can coexist.

| Stop using | Use instead |
|------------|-------------|
| `ObservableObject` + `@Published` | `@Observable`; `@ObservationIgnored` for untracked properties |
| `@StateObject` | `@State` holding the observable instance |
| `@ObservedObject` for a passed-in model that has migrated to `@Observable` | A plain property (or `@Bindable` when bindings are needed); keep `@ObservedObject` for models that still conform to `ObservableObject` during an incremental migration, or the view stops tracking their `@Published` changes |
| `.environmentObject(_:)` + `@EnvironmentObject` | `.environment(_:)` + `@Environment(Model.self)` |
| `NavigationView` (deprecated) with `.navigationViewStyle(.stack)` | `NavigationStack` |
| Multi-column `NavigationView` | `NavigationSplitView` |
| `NavigationLink(isActive:)` for programmatic navigation | `NavigationLink(value:)` + `navigationDestination(for:)`, with the automation moved to the enclosing stack's path |
| `NavigationLink(tag:selection:)` in a list | Selection on the `List` itself (`List(…, selection: $selection)`) inside a `NavigationSplitView` |
| `MagnificationGesture`, `RotationGesture` (deprecated) | `MagnifyGesture`, `RotateGesture` |
| Type-specific builders such as `ToolbarContentBuilder` in new code built with Xcode 27 | `ContentBuilder` |
| `.onAppear { Task { … } }` for loading | `.task { }`, which is cancelled with the view |
