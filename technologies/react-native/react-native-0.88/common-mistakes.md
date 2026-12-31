# React Native 0.88 — common mistakes

Everything in [`../react-native-0.89/common-mistakes.md`](../react-native-0.89/common-mistakes.md) holds here too, except the rows on list padding after the inset change and on the Metro resolver, which start with 0.89. The one about Expo SDK 58 is the first to know here: the SDK sets the version of `react-native`, you do not.

| Mistake | What goes wrong | Fix |
|---------|-----------------|------------|
| JavaScript-driven animations | Dropped frames when the JavaScript thread is busy | `useNativeDriver: true` for non-layout properties ([Animations](https://reactnative.dev/docs/animations)) |
