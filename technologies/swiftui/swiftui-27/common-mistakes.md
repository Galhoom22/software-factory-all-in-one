# SwiftUI with the 27 SDKs — common mistakes

## State and data flow

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Creating a model in a view's initialiser or `body` without `@State` | A new instance on every re-creation; edits vanish | Own it with `@State private var model = Model()` ([Managing model data](https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app)) |
| Using `@State` as persistent storage | Data is lost when the view goes away, because state follows the view's life cycle | Persist in the model layer (SwiftData, files, server) ([Managing user interface state](https://developer.apple.com/documentation/swiftui/managing-user-interface-state)) |
| Non-private `@State` set from outside | Two sources of truth that drift apart | Keep `@State` private; pass values and bindings down |
| Expecting a view to update for a property its `body` never reads | Under Observation the view does not redraw | Read the property in `body`, or split the view ([migration article](https://developer.apple.com/documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro)) |
| Side effects and heavy work in `body` | Repeated network calls, jank | `.task`, actions or model methods |

## Navigation

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Programmatic navigation with one `isActive` boolean per link | Hard-to-follow state spread across links | Move the automation to the enclosing stack's path of values ([Migrating to new navigation types](https://developer.apple.com/documentation/swiftui/migrating-to-new-navigation-types)) |

## Platform and store

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Calling an API newer than the deployment target without `if #available` | Crash on older devices | Gate with availability checks, or raise the target in an ADR |
| No privacy manifest, or an SDK without its own | App Store Connect rejects or flags the upload | `PrivacyInfo.xcprivacy` with collected data types and required-reason APIs ([Privacy manifest files](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files)) |
| Account creation without in-app account deletion | Rejection under 5.1.1 | Offer deletion inside the app ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)) |
| Submitting without a demo account or demo mode | Review cannot reach account features and rejects under 2.1 | Provide credentials or a full demo mode |
| Unlocking digital content with an outside payment flow | Rejection under 3.1.1 unless an exception applies | In-app purchase, or confirm the exception in 3.1.3 |
| Building with an SDK older than App Store Connect requires | Upload refused | Check [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) before each release |
| Custom controls with no accessibility labels | VoiceOver users cannot operate the screen | Accessibility modifiers, tested with VoiceOver ([Accessibility fundamentals](https://developer.apple.com/documentation/swiftui/accessibility-fundamentals)) |
