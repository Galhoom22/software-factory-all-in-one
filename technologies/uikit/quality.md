# UIKit — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`uikit-ios/`](uikit-ios/README.md); Swift craft lives in [`swift/quality.md`](../swift/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | UIKit shape |
|------|-------------|
| Names reveal intent | View controllers named for the screen; constraints and guides named for the relationship |
| Functions do one thing | Layout setup separate from data binding; child containment steps in order |
| Trust boundaries are explicit | User input validated before model updates; no secrets in UI strings |
| Errors are part of the design | Failed loads surface a recoverable UI state, not a silent blank view |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Thin view controllers; logic in types the product architecture already uses | Massive view controllers that own networking and persistence |
| SwiftUI islands via `UIHostingController` where interop is earned | Rewriting a stable UIKit screen for fashion |
| Auto Layout anchors and trait-driven adaptation | Hard-coded frames that ignore size classes |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). Child view-controller containment is the platform pattern for embedding; add others only when a real problem needs them.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — containment lifecycle and constraint activation checked.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-check UIKit / SwiftUI interop pages this session.
