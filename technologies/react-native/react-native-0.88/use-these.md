# React Native 0.88 — use these

For React Native **0.88.x** with Expo SDK **58**, unless the product ADR pins older. Everything in [`../react-native-0.89/use-these.md`](../react-native-0.89/use-these.md) holds here too, except `structuredClone`, `useAppState`, the side insets of `contentInsetAdjustmentBehavior`, and layout properties on the native driver, which all start with 0.89.

| Prefer | Why / source |
|--------|--------------|
| `useNativeDriver: true` for `transform` and `opacity` animations | Frames independent of the JavaScript thread ([Performance](https://reactnative.dev/docs/performance)) |
