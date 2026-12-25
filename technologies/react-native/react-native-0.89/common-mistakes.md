# React Native 0.89 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Judging performance in development mode | The JavaScript thread is much slower in dev mode, so numbers mislead | Profile release builds ([Performance](https://reactnative.dev/docs/performance)) |
| `console.log` left in production | A JavaScript-thread bottleneck | Strip logs from bundled builds (same page) |
| JavaScript-driven animations | Dropped frames when the JavaScript thread is busy | `useNativeDriver: true`, which covers layout properties since 0.89 ([0.89 release](https://reactnative.dev/blog/2026/12/09/react-native-0.89)) |
| Raising `react-native` to 0.89 inside an Expo SDK 58 app | Native modules built for 0.88 fail to build or crash | Move the SDK, and let it set React Native ([SDK 59 beta](https://expo.dev/changelog/sdk-59-beta)) |
| Keeping list padding and the safe-area wrapper after the inset change | Wrong gaps at the screen edges: padding is now a minimum there, not an addition | Remove the wrapper and check each list on a device ([0.89 release](https://reactnative.dev/blog/2026/12/09/react-native-0.89)) |
| A custom Metro resolver left as it was | Subpath imports resolve to another file, or `metro:` requests fail | Pass requests you do not handle to `context.resolveRequest` (same post) |
| Heavy, un-memoised list items and inline `renderItem` functions | Slow scrolling and blank areas | Light memoised items, `keyExtractor`, and `getItemLayout` only when item sizes are known ahead ([FlatList configuration](https://reactnative.dev/docs/optimizing-flatlist-configuration)) |
| A secret API key in the app | Anyone can read it from the bundle | Keep secrets on the server ([Security](https://reactnative.dev/docs/security)) |
| Persisting the whole state tree to Async Storage | Tokens and form data stored unencrypted | Persist only non-sensitive slices; tokens in secure storage (same page) |
| OAuth without PKCE in an app | Another app can claim the redirect URL scheme | Native OAuth flow with PKCE (same page) |
| SSL pinning without a certificate-rotation plan | Every installed app breaks when the pinned certificate expires | Plan rotation and ship app updates before expiry (same page) |
| Skipping several Expo SDK versions in one upgrade | Breakages that are hard to locate | Upgrade one SDK at a time ([Upgrading](https://reactnative.dev/docs/upgrading)) |
| Upgrading from 0.86 or older without reading 0.87 | Build and type errors from the removals and the Node.js 22.13 requirement | Work through the [0.87 breaking changes](https://reactnative.dev/blog/2026/08/11/react-native-0.87) first |
| Native modules that do not support the New Architecture | Crashes or no-ops, now that TurboModules are always on | Choose maintained libraries ([New Architecture](https://reactnative.dev/architecture/landing-page)) |
| Building an app that still starts from the `AppDelegate` with Xcode 27 | The app does not launch | Move the entry point to a `SceneDelegate` and declare the scene in `Info.plist`, as the [0.88 release post](https://reactnative.dev/blog/2026/10/19/react-native-0.88) shows; Expo SDK 58 does it in prebuild, and a hand-edited `ios` folder of an Expo app follows [Expo's own guide](https://expo.fyi/ios-scene-lifecycle) with `ExpoAppSceneDelegate`, or Expo's packages miss the scene events |
| Interactive views without accessibility props | VoiceOver and TalkBack users cannot use them | `accessible`, `accessibilityLabel`, `role` ([Accessibility](https://reactnative.dev/docs/accessibility)) |
