# React Native 0.89 — version slice

**Release:** React Native **0.89** (2026-12-09), npm latest **0.89.1** — [release post](https://reactnative.dev/blog/2026/12/09/react-native-0.89): Swift Package Manager by default for new Community CLI projects, layout properties on the native animation driver, `structuredClone`, `useAppState`, and a set of removals  
**With Expo:** the stable SDK is still **58**, on React Native 0.88. React Native 0.89 comes with **SDK 59, in beta** on the check day — [SDK 59 beta](https://expo.dev/changelog/sdk-59-beta)  
**Checked:** 2026-12-22

**Which slice to open:**

| Project | Open |
|---------|------|
| New or existing app on stable Expo (SDK 58) | [`react-native-0.88/`](../react-native-0.88/README.md); never raise `react-native` past the version its SDK sets |
| React Native without a framework, or an app trying the SDK 59 beta | This slice |

**Also note:** an app on 0.86 or older crosses the 0.87 removals first. When the next line ships, add a new slice instead of editing this one in place.

## Files

| File | Purpose |
|------|---------|
| [`use-these.md`](use-these.md) | Prefer these on 0.89 |
| [`stop-using.md`](stop-using.md) | Removed, deprecated or legacy — ban in new code |
| [`common-mistakes.md`](common-mistakes.md) | Failure modes agents hit |

## Upgrading from 0.88

1. List `@react-native/community-cli-plugin` in `devDependencies`, at the same version as `react-native`. It is no longer detected on its own.
2. Update libraries that ship generated Android bindings: they must be regenerated for 0.89 or the build fails.
3. Set Android `targetSdk` 37 deliberately and test the behaviour changes it switches on. Kotlin 2.1 is the oldest accepted API version.
4. On iOS stay on CocoaPods unless you choose to move. An existing app changes only when you run the `spm add --deintegrate` command.
5. Look at every list that uses automatic content insets, and every native-driver animation, on a real device.

## Agent rule

Before writing React Native code: open this slice **and** re-read the release posts for the product's pinned version (and the Expo SDK changelog when on Expo). The product SRS/ADR owns the React Native / Expo SDK pin and each platform's store pins.
