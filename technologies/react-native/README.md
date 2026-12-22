# React Native — technology pack

**Pinned slice for new work in this pack:** **Expo SDK 58** for new apps (React Native 0.88, React 19.3.0, minimum Node.js 22.13 — [Expo SDK versions](https://docs.expo.dev/versions/latest/), [SDK 58 release](https://expo.dev/changelog/sdk-58)). Without a framework: **React Native 0.89** (npm latest **0.89.1**, [release post](https://reactnative.dev/blog/2026/12/09/react-native-0.89), 2026-12-09). Expo picks up 0.89 in SDK 59, which was in beta on the check day. Release pages checked **2026-12-22**; other docs **2026-12-01**.  
**Official home:** [reactnative.dev](https://reactnative.dev/docs/getting-started) · [New Architecture](https://reactnative.dev/architecture/landing-page) · [Performance](https://reactnative.dev/docs/performance) · [Security](https://reactnative.dev/docs/security) · [Expo documentation](https://docs.expo.dev/)

**Context7:** not connected in the session that created this pack; resolve "React Native" and "Expo" on first use and record the IDs upstream. If reactnative.dev does not load for an agent, the same documentation is published as Markdown in its official source repository, [`facebook/react-native-website`](https://github.com/facebook/react-native-website) (`docs/` and `website/blog/`).

## When to open this pack

- Building or reviewing a **React Native** app, with the [`react/`](../react/README.md) and [`typescript/`](../typescript/README.md) packs.
- Starting a new app: the React Native team recommends a framework, and names **Expo** ([Get started](https://reactnative.dev/docs/getting-started)).
- Upgrading across React Native or Expo SDK releases.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated reactnative.dev and Expo URLs (dated) |
| [`best-practices.md`](best-practices.md) | Framework, performance, security and accessibility defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in React Native form |
| [`react-native-0.88/`](react-native-0.88/README.md) | Version slice for stable Expo SDK 58 |
| [`react-native-0.89/`](react-native-0.89/README.md) | Version slice for React Native without a framework, and for the SDK 59 beta |

## Product vs pack

- **Each Expo SDK targets a single React Native version** ([Expo SDK versions](https://docs.expo.dev/versions/latest/)); with Expo, pin the SDK and let it set React Native and React.
- The platform side still follows the stores: pair this pack with [`android/`](../android/README.md) (target API, Play) and [`swiftui/`](../swiftui/README.md) (Xcode, App Review, privacy manifest). Expo SDK 58 is built for iOS 27 ([SDK 58 release](https://expo.dev/changelog/sdk-58)).
- React on the web ([`react/`](../react/README.md), [`nextjs/`](../nextjs/README.md)) does not make a product mobile-ready; this pack does.

## Related

- UI library and language: [`react/`](../react/README.md), [`typescript/`](../typescript/README.md)
- Platform rules: [`android/`](../android/README.md), [`swiftui/`](../swiftui/README.md)
- Mobile release pipeline (signing, EAS / native boundaries, store tracks): [`07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
