# React Native — best practices (modern baseline)

Defaults for agents writing **React Native** under this pack, with the [`react/`](../react/README.md) and [`typescript/`](../typescript/README.md) packs. Version notes live in [`react-native-0.88/`](react-native-0.88/README.md) (stable Expo) and [`react-native-0.89/`](react-native-0.89/README.md).

## 1. Project shape

- **Start new apps with a framework.** The React Native team recommends one for new apps and names Expo, which provides file-based routing, a standard library of native modules and more; React Native without a framework is for apps with unusual constraints ([Get started](https://reactnative.dev/docs/getting-started)). Create one with `npx create-expo-app@latest` ([Expo docs](https://docs.expo.dev/)).
- **TypeScript** is the default for new projects ([TypeScript](https://reactnative.dev/docs/typescript)).
- The **New Architecture** is enabled by default since 0.76 ([New Architecture](https://reactnative.dev/architecture/landing-page)); since 0.87 TurboModules are always on ([0.87 release](https://reactnative.dev/blog/2026/08/11/react-native-0.87)). Choose libraries that support it.
- Import only from the `react-native` root. Since 0.87 the **Strict TypeScript API** is the default and deep imports into `react-native/Libraries/` are inaccessible ([0.87 release](https://reactnative.dev/blog/2026/08/11/react-native-0.87)).

## 2. Performance ([Performance](https://reactnative.dev/docs/performance))

- Measure performance in release builds; development mode slows the JavaScript thread a lot.
- Remove `console.log` calls from bundled apps; they can bottleneck the JavaScript thread.
- Run animations on the native side with `useNativeDriver: true`, so frames do not depend on the JavaScript thread; up to 0.88 it covers only non-layout properties such as `transform` and `opacity`, and from 0.89 it covers layout as well ([Animations](https://reactnative.dev/docs/animations), [0.89 release](https://reactnative.dev/blog/2026/12/09/react-native-0.89)).
- Long lists use `FlatList` tuned per [Optimising FlatList configuration](https://reactnative.dev/docs/optimizing-flatlist-configuration): basic, light item components wrapped in `memo()`, cached optimised images, `getItemLayout` when item sizes are known, `keyExtractor`, no anonymous `renderItem` function, and tuned `windowSize`, `maxToRenderPerBatch` and `initialNumToRender`.

## 3. Security ([Security](https://reactnative.dev/docs/security))

- **Never store sensitive API keys in app code**; anything in the bundle can be read in plain text, including values from `.env` tools. Keep secrets on a server.
- **Async Storage** is unencrypted: use it for non-sensitive data and persisted state, never for tokens or secrets. Store tokens and secrets in the iOS Keychain or the Android Keystore through a maintained wrapper library.
- Do not persist a whole state tree that may contain sensitive form data or tokens.
- **Deep links are not secure**: never send sensitive information in them. For OAuth, use the native flow with **PKCE**.
- Always use HTTPS. Consider **SSL pinning** for high-risk apps, and plan for certificate expiry: an expired pinned certificate breaks every installed app until it is updated.

## 4. Accessibility ([Accessibility](https://reactnative.dev/docs/accessibility))

- Mark interactive views `accessible` and give them an `accessibilityLabel`; describe purpose with `role` (which takes precedence over `accessibilityRole`) and state with `accessibilityState`.
- Test with VoiceOver and TalkBack.

## 5. Upgrades ([Upgrading](https://reactnative.dev/docs/upgrading))

- **Expo apps:** upgrade the SDK one version at a time, which updates `expo`, `react-native` and `react` together.
- **React Native without a framework:** use the Upgrade Helper to see the native file changes between versions, then upgrade dependencies.
- Read the release post of every version you cross for removals and deprecations.
