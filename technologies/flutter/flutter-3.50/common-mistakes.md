# Flutter 3.50 — common mistakes

## Architecture and state

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Logic and network calls inside widgets | Untestable code and rebuild bugs | ViewModels and repositories; widgets stay "dumb" ([recommendations](https://docs.flutter.dev/app-architecture/recommendations)) |
| Globally accessible service objects | Hidden dependencies and test pollution | Dependency injection (same page) |
| Mutable models changed from several places | State that no screen can trust | Immutable models, changes in the data layer (same page) |
| Concrete repositories hard-wired everywhere | No fakes for tests or environments | Abstract repository classes (same page) |

## Performance

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Costly work in `build()` | Jank, because `build()` runs whenever ancestors rebuild | Move it out; split widgets by how they change ([performance](https://docs.flutter.dev/perf/best-practices)) |
| `setState()` high in the tree for a small change | The whole subtree rebuilds | Call it in the smallest widget that changes (same page) |
| `Opacity`, clipping and `saveLayer()` everywhere | Offscreen buffers and slow frames | Use them only when needed (same page) |
| Long lists built eagerly | Slow start and memory use | Lazy builder constructors (same page) |

## Upgrades and release

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Upgrading Flutter without reading the breaking changes | Build errors and changed behaviour | Read each release's list and run `dart fix --apply` ([breaking changes](https://docs.flutter.dev/release/breaking-changes)) |
| Staying on old Flutter or old pinned dependencies | Missed security fixes; updates ship only for the current stable | Upgrade regularly; re-check pins ([Security](https://docs.flutter.dev/security)) |
| Migrating to built-in Kotlin in a project that does not apply the Kotlin Gradle Plugin | A migration the project does not need | Only projects that already use KGP migrate ([built-in Kotlin migration](https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin)) |
| Forgetting the platform store rules | Rejected uploads | Follow [`android/`](../../android/README.md) and [`swiftui/`](../../swiftui/README.md) for target API, Xcode and privacy manifests |
| Text and controls below 4.5:1 contrast or tap targets under 48 × 48 logical pixels | Unusable for many people | Meet the accessibility baseline ([Accessibility](https://docs.flutter.dev/ui/accessibility)) |

## Layout and lifecycle

Sources checked 2026-12-19.

| Mistake | Failure | Fix |
|---|---|---|
| Picking layout from device type | A narrow desktop window overflows | Test [available space](../best-practices.md#8-adaptive-behavior) |
| Using a context after an async gap | The user may have left the screen | Check [mounted](https://dart.dev/tools/linter-rules/use_build_context_synchronously) on the relevant state or context after the gap |
| Calling a state-changing callback during build | A rebuild is requested during build | Pass the callback to the event handler and test the first render ([common errors](https://docs.flutter.dev/testing/common-errors)) |

For Firebase integrations, test the [shared failure cases](../../../07-judgment/integration-engineering.md#firebase) alongside the [FlutterFire flows](../best-practices.md#6-flutterfire).
