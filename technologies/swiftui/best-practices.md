# SwiftUI — best practices (modern baseline)

Defaults for agents writing **SwiftUI** under this pack, with the [`swift/`](../swift/README.md) pack. Version notes live in [`swiftui-27/`](swiftui-27/README.md).

## 1. Data flow and state

- Make model types observable with the **`@Observable` macro**; properties need no wrapper, and `@ObservationIgnored` excludes one from tracking ([migration article](https://developer.apple.com/documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro)).
- Create the **source of truth** with `@State private var model = Model()` in the view (or `App`) that owns it; SwiftUI keeps that one instance across view re-creation ([Managing model data](https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app)).
- Share it down the hierarchy with `.environment(model)` and read it with `@Environment(Model.self)`; when a child needs bindings to the model's properties (a `TextField`, a `Toggle`), wrap it with [`@Bindable`](https://developer.apple.com/documentation/swiftui/bindable).
- Keep **transient UI state** (selection, a toggle, a filter) as `@State` in the least common ancestor of the views that need it, `private`, and pass it down as a value or a binding. `@State` follows the view's life cycle, so it is never persistent storage ([Managing user interface state](https://developer.apple.com/documentation/swiftui/managing-user-interface-state)).
- Observation updates a view only when a property its `body` reads changes, which avoids needless redraws. Keep `body` cheap and free of side effects.

## 2. Navigation

- Use **`NavigationStack`** for single-column push navigation and **`NavigationSplitView`** for two or three columns that collapse on iPhone ([Migrating to new navigation types](https://developer.apple.com/documentation/swiftui/migrating-to-new-navigation-types)).
- Drive navigation with data: `NavigationLink(value:)` plus `navigationDestination(for:)`, and a path you own for programmatic navigation and state restoration.

## 3. Layout, design and accessibility

- Follow the [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) for platform conventions; use system controls and materials before custom ones so the app picks up new system designs.
- Standard controls come with accessibility labels and values; test with VoiceOver, Voice Control and Switch Control, then add labels, hide decoration and group elements with the accessibility modifiers ([Accessibility fundamentals](https://developer.apple.com/documentation/swiftui/accessibility-fundamentals)).
- Use the built-in text styles with system fonts so text follows **Dynamic Type** and larger accessibility sizes; a custom font must implement the same behaviour ([HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)).
- System components and standard layouts flip automatically for **right-to-left** languages; flip progress and ordered-navigation controls too, and never flip the numerals themselves ([HIG Right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left)).

## 4. Asynchronous work

- Start view-bound work with `.task { }`: its lifetime matches the view, and SwiftUI cancels it when the view is removed or changes identity ([`task` modifier](https://developer.apple.com/documentation/swiftui/view/task%28name:priority:file:line:_:%29)). Keep the work in the model, not in `body`.
- Keep UI state on the main actor; move heavy work to `@concurrent` functions ([swift pack](../swift/best-practices.md)).

## 5. Privacy and store readiness

- Ship a **privacy manifest** (`PrivacyInfo.xcprivacy`) that records the data types the app collects and the required-reason APIs it uses, with reasons; third-party SDKs carry their own ([Privacy manifest files](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files)).
- **App Review** needs a final, complete build with working URLs and no placeholder content, plus a demo account or a full demo mode for account features ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) 2.1).
- An app that supports account creation must also offer **account deletion** inside the app, and should let people use it without a login when it has no significant account features (5.1.1).
- Unlocking digital features or content inside the app uses **in-app purchase**, with the exceptions the guidelines list (3.1.1, 3.1.3).
- An app that offers a third-party or social login for the primary account must also offer an equivalent login option with the privacy properties of 4.8.
- Build with the SDK and Xcode version App Store Connect currently requires ([Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/)).

## 6. Testing

- Test models and logic with Swift Testing ([swift pack](../swift/best-practices.md)); keep views thin so most behaviour is testable without UI.
- Give interactive elements an `accessibilityIdentifier` for UI tests instead of matching on visible text.
