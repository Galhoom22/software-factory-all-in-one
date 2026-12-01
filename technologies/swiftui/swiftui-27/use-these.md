# SwiftUI with the 27 SDKs — use these

Prefer on Xcode **27.x** unless the product ADR pins older. Availability depends on the deployment target.

## Data flow and navigation

| Prefer | Why / source |
|--------|--------------|
| `@Observable` models, `@State` for the source of truth, `.environment(model)` + `@Environment(Model.self)` | Tracks optionals and collections; views update only for properties `body` reads ([migration article](https://developer.apple.com/documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro)) |
| `@Bindable` for bindings to an observable model's properties | `$model.title` into controls ([Bindable](https://developer.apple.com/documentation/swiftui/bindable)) |
| `NavigationStack` / `NavigationSplitView` with `NavigationLink(value:)` and `navigationDestination(for:)` | Data-driven, restorable navigation ([Migrating to new navigation types](https://developer.apple.com/documentation/swiftui/migrating-to-new-navigation-types)) |
| `.task { }` for view-bound async work | Cancelled with the view ([`task` modifier](https://developer.apple.com/documentation/swiftui/view/task%28name:priority:file:line:_:%29)) |

## New in the June 2026 release (build with Xcode 27 or later)

Source: [SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui).

| Prefer | Why |
|--------|-----|
| `@State` holding a class instance | With Xcode 27 it uses the `State()` macro and initialises and stores the instance once |
| `ContentBuilder` for type-agnostic content | The unified replacement for type-specific builders such as `ToolbarContentBuilder` and `CommandsBuilder` |
| `reorderable()` + `reorderContainer(for:isEnabled:move:)` | Drag-and-drop reordering in lists, stacks, grids and custom layouts |
| `swipeActions(edge:allowsFullSwipe:content:onPresentationChanged:)` + `swipeActionsContainer()` | Swipe actions outside `List` |
| `alert(error:actions:)`, `alert(_:item:actions:)`, `confirmationDialog(_:item:…)` | Present from an optional item or error and build the content from it |
| `visibilityPriority(_:)`, `ToolbarOverflowMenu`, `topBarPinnedTrailing` | Toolbars that degrade gracefully as space shrinks |
| `asyncImageURLSession(_:)` and `AsyncImage(request:…)` | Local caching for downloaded images |
| `ReadableDocument` / `WritableDocument` with `URLDocumentConfiguration` | URL-based document apps that open large files directly |

## Design and accessibility

| Prefer | Why / source |
|--------|--------------|
| System controls, text styles and materials, including Liquid Glass (`glassEffect(_:in:)`, the glass button style) | Picks up the current system design and Dynamic Type ([SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui), [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)) |
| Accessibility modifiers after testing with VoiceOver, Voice Control and Switch Control | Built-in support plus the fixes testing reveals ([Accessibility fundamentals](https://developer.apple.com/documentation/swiftui/accessibility-fundamentals)) |
| `MagnifyGesture` and `RotateGesture` | Velocity and position information ([SwiftUI updates](https://developer.apple.com/documentation/updates/swiftui)) |
