# React Native 0.88 — version slice (stable Expo)

> The line for every app on stable **Expo SDK 58**. React Native 0.89 is out; without Expo, open [`react-native-0.89/`](../react-native-0.89/README.md).

**Release:** React Native **0.88** (2026-10-19), last checked patch **0.88.2** (2026-12-07) — [release post](https://reactnative.dev/blog/2026/10/19/react-native-0.88): web-based event dispatching, variable fonts (`fontVariationSettings`), `ArrayBuffer` for Java TurboModules, iOS `SceneDelegate` support (needed to launch when built with Xcode 27: see [common-mistakes](common-mistakes.md)), experimental Swift Package Manager support, and **no user-facing breaking changes**.  
**Previous line's breaking changes:** [React Native 0.87](https://reactnative.dev/blog/2026/08/11/react-native-0.87) — Node.js ≥ 22.13, Kotlin 2.0+ (bundled 2.2.0), `compileSdk` 37, Strict TypeScript API by default, several API removals, AGP 9 support.  
**With Expo:** SDK **58** ships React Native 0.88 and React 19.3.0 — [Expo SDK versions](https://docs.expo.dev/versions/latest/)  
**Checked:** 2026-12-01

**Also note:** an app on 0.86 or older crosses the 0.87 removals when it upgrades; read that post first. When the next line ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on 0.88 |
| [`stop-using.md`](stop-using.md) | Removed, deprecated or legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Agent rule

Before writing React Native code: open this slice **and** re-read the release posts for the product's pinned version (and the Expo SDK changelog when on Expo). The product SRS/ADR owns the React Native / Expo SDK pin and each platform's store pins.
