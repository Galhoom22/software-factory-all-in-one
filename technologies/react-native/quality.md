# React Native — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Syntax lives in [`best-practices.md`](best-practices.md) and [`react-native-0.88/`](react-native-0.88/README.md) (stable Expo) and [`react-native-0.89/`](react-native-0.89/README.md); React component rules live in [`react/quality.md`](../react/quality.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | React Native shape |
|------|--------------------|
| Names reveal intent | Screens, components and hooks named for the domain (`OrderListScreen`, `useOrders`) |
| Functions do one thing | Small components; list items as memoised components, not inline render functions |
| One source of truth | Server data in one data layer; UI state local to the component that owns it |
| Errors are part of the design | Loading, empty, error and content states; offline and slow-network paths |
| Security by default | No secrets in the bundle, tokens only in secure storage ([Security](https://reactnative.dev/docs/security)) |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| A framework (Expo) with file-based routing | Hand-assembled navigation, native modules and build scripts without a reason |
| Imports from the `react-native` root only | Deep imports into `react-native/Libraries/` |
| Libraries that support the New Architecture | Unmaintained native modules |
| Platform-specific code isolated behind one module | `Platform.OS` checks scattered through screens |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md) and the React pack. Hooks and composition first; no state library or abstraction layer the app's size does not need.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — release-build performance checked, accessibility props set, secure storage for tokens.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the release post and the Expo SDK changelog for the pinned versions this session.
