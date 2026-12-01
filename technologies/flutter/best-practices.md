# Flutter — best practices (modern baseline)

Defaults for agents writing **Flutter** apps under this pack, with the [`dart/`](../dart/README.md) pack. "Strongly recommend", "Recommend" and "Conditional" below are the Flutter team's own levels from the [Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations). Version notes live in [`flutter-3.50/`](flutter-3.50/README.md).

## 1. Architecture

- **Clearly defined data and UI layers** (strongly recommend): separation of concerns is the most important principle; the data layer holds most business logic.
- **Repositories** in the data layer (strongly recommend), as **abstract repository classes** so environments and tests can swap implementations (strongly recommend).
- **MVVM in the UI layer** — Views and ViewModels — with **no logic in widgets** beyond showing or hiding on a flag and widget-bound animation (strongly recommend).
- **Unidirectional data flow** (strongly recommend): data flows from the data layer to the UI; interactions go back to the data layer.
- **Immutable data models** (strongly recommend), generated with `freezed` or `built_value` when that helps (recommend).
- **Commands** to send user events from the UI to the data layer (recommend); `ChangeNotifier` and `Listenable` for widget updates (conditional — any state-management option works if applied consistently).
- A **domain layer** of use cases only when ViewModels repeat or overflow with logic (conditional); separate API and domain models in large apps (conditional).
- **Dependency injection** so nothing is globally accessible (strongly recommend; the team suggests the `provider` package), and **`go_router`** for navigation in most apps (recommend).
- Name classes for their architectural role: `HomeViewModel`, `HomeScreen`, `UserRepository`, `ClientApiService` (recommend).

## 2. Performance

Source: [Performance best practices](https://docs.flutter.dev/perf/best-practices).

- Keep `build()` cheap: no repeated costly work, because `build()` runs whenever ancestors rebuild; split large widgets by how they change, and call `setState()` as low in the tree as possible.
- Pass an unchanged subtree as the same child instance (the `TransitionBuilder` pattern) so a rebuild stops at it; do not override `operator ==` on widgets.
- Use `saveLayer()`, `Opacity` and clipping only when needed; apply opacity directly to an image instead of wrapping it.
- Build large lists and grids **lazily** with builder constructors, not `Column()` or `ListView()` with a concrete list of mostly off-screen children, and avoid intrinsic layout passes.
- Aim to build and display each frame in 16 ms; profile with the DevTools Performance view.

## 3. Accessibility

Source: [Accessibility](https://docs.flutter.dev/ui/accessibility).

- Test with TalkBack and VoiceOver; customise what assistive technologies announce with the `Semantics` widget ([Assistive technologies](https://docs.flutter.dev/ui/accessibility/assistive-technologies)).
- Contrast of at least **4.5:1** between text or controls and the background, tap targets of at least **48 × 48** logical pixels, and layouts that survive large text scales.

## 4. Testing

- Unit tests for every service, repository and ViewModel, widget tests for views, and tests of routing and dependency injection (strongly recommend); **fakes** over mocks (strongly recommend) ([Architecture recommendations](https://docs.flutter.dev/app-architecture/recommendations)).
- Many unit and widget tests, plus enough integration tests for the important flows ([Testing overview](https://docs.flutter.dev/testing/overview)).

## 5. Security and upgrades

- Stay on the current stable Flutter and keep dependencies current; if you pin dependency versions, check them for security updates and update the pins ([Security](https://docs.flutter.dev/security)).
- Read the [breaking changes](https://docs.flutter.dev/release/breaking-changes) list for every release you cross, and apply automated migrations with `dart fix`.
