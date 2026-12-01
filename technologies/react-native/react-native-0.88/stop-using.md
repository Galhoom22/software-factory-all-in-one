# React Native 0.88 — stop using these

Sources: [React Native 0.87](https://reactnative.dev/blog/2026/08/11/react-native-0.87) (removals and deprecations), [React Native 0.88](https://reactnative.dev/blog/2026/10/19/react-native-0.88) (deprecations), [Security](https://reactnative.dev/docs/security), [Expo SDK 58](https://expo.dev/changelog/sdk-58).

**Rule for agents:** do not introduce the left column in new code. Removed items no longer work on 0.87+.

## Removed in 0.87

| Stop using | Use instead |
|------------|-------------|
| Deep imports into `react-native/Libraries/` | Imports from the `react-native` root; the `react-native-legacy-deep-imports` condition only restores the old types while you migrate ([0.87 release](https://reactnative.dev/blog/2026/08/11/react-native-0.87)) |
| Deep imports into `react-native/src/private/` | Removed in 0.87 with no opt-out; replace them with public root imports (same page) |
| `*Properties` type aliases (for example `ViewProperties`) | The `*Props` types |
| `InteractionManager` | `requestIdleCallback` |
| `Modal`'s `animated` prop | [`animationType`](https://reactnative.dev/docs/modal) |
| `StatusBar` `backgroundColor`, `translucent`, `networkActivityIndicatorVisible` and their setters | The remaining [`StatusBar`](https://reactnative.dev/docs/statusbar) props (`barStyle`, `hidden`, `animated`) |
| Boolean `keyboardShouldPersistTaps` on `ScrollView` | [`'never'`, `'always'` or `'handled'`](https://reactnative.dev/docs/scrollview) |
| `NativeMethods` / `NativeMethodsMixin` types | `HostInstance` |
| YAML Metro config and `.es6` JavaScript config files | A supported Metro config format |
| `react-native/rn-get-polyfills` | `@react-native/js-polyfills` |
| The standalone `react-devtools` WebSocket connection | React Native DevTools |

## Deprecated (due for removal)

| Stop using | Use instead |
|------------|-------------|
| `react-native/Libraries/Core/InitializeCore` | `react-native/setup-env` |
| `ImageBackground` | A `View` with an absolutely positioned `Image` |
| `@react-native/assets-registry` | `AssetRegistry` from `react-native` and `@react-native/asset-utils` |
| `experimental_backgroundSize` / `Position` / `Repeat` | The unprefixed names |
| `InputAccessoryView` (iOS) | A cross-platform keyboard accessory from a maintained library |
| Expo's `AppMetrics` | `Observe` (Expo SDK 58) |

## Unsafe habits

| Stop using | Use instead |
|------------|-------------|
| API keys or secrets in the bundle or `.env` files shipped with it | A server that holds the secret |
| Async Storage for tokens or secrets | Keychain / Keystore wrappers |
| Sensitive data in deep links | A server round trip after the link opens the app |
