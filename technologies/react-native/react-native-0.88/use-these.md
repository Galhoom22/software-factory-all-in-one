# React Native 0.88 — use these

Prefer on React Native **0.88.x** / Expo SDK **58** unless the product ADR pins older.

| Prefer | Why / source |
|--------|--------------|
| Expo for new apps (`npx create-expo-app@latest`) | The React Native team's recommended way to start ([Get started](https://reactnative.dev/docs/getting-started), [Expo docs](https://docs.expo.dev/)) |
| Expo Router (file-based routing); its data loaders, server-side rendering and middleware are stable in SDK 58 | No experimental flags needed ([SDK 58 release](https://expo.dev/changelog/sdk-58)) |
| TypeScript and the Strict TypeScript API (imports from the `react-native` root) | Default for new projects; stable public API since 0.87 ([TypeScript](https://reactnative.dev/docs/typescript), [0.87 release](https://reactnative.dev/blog/2026/08/11/react-native-0.87)) |
| The New Architecture and TurboModules | Default since 0.76; TurboModules always enabled since 0.87 ([New Architecture](https://reactnative.dev/architecture/landing-page)) |
| `requestIdleCallback` for deferred work | Replaces the removed `InteractionManager` ([0.87 release](https://reactnative.dev/blog/2026/08/11/react-native-0.87)) |
| `react-native/setup-env` | Replaces the deprecated `InitializeCore` path ([0.88 release](https://reactnative.dev/blog/2026/10/19/react-native-0.88)) |
| Unprefixed `backgroundSize`, `backgroundPosition`, `backgroundRepeat` | The `experimental_` names are deprecated aliases (same post) |
| `fontVariationSettings` for variable fonts | New in 0.88 (same post) |
| React Native DevTools | The standalone `react-devtools` WebSocket connection was removed in 0.87 ([0.87 release](https://reactnative.dev/blog/2026/08/11/react-native-0.87)) |
| `FlatList` with `keyExtractor`, memoised items, and `getItemLayout` when item sizes are known ahead | Smooth long lists ([FlatList configuration](https://reactnative.dev/docs/optimizing-flatlist-configuration)) |
| `useNativeDriver: true` for `transform` and `opacity` animations | Frames independent of the JavaScript thread ([Performance](https://reactnative.dev/docs/performance)) |
| Keychain / Keystore wrappers for tokens; PKCE for OAuth | Secure storage and authentication ([Security](https://reactnative.dev/docs/security)) |
| `role`, `accessibilityLabel`, `accessibilityState` | Accessible components ([Accessibility](https://reactnative.dev/docs/accessibility)) |
