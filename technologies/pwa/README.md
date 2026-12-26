# Progressive Web Apps (PWA) — technology pack

**Pinned slice:** `pwa-2026`. Web standards and browser guides checked **2026-12-26**. [Official references](official-refs.md)

## When to open this pack

- Making a web app installable, offline-capable, updatable, push-enabled, or integrated with OS features.
- Reviewing a web app manifest, service worker, caching strategy, sign-out cleanup, or store wrapper (Microsoft Store, Android TWA, Apple App Store).
- Planning PWA tests after Lighthouse removed its PWA category.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Official vendor and W3C URLs opened on `2026-12-26` |
| [`best-practices.md`](best-practices.md) | Rules by topic (manifest, install, SW, updates, security, offline, push, OS, stores, UI, Next.js) |
| [`quality.md`](quality.md) | Clean Code in PWAs plus the pass/fail check table before "done" |
| [`test-harness.md`](test-harness.md) | Browser checks for install, offline, updates, sign-out, and emergency recovery |
| [`pwa-2026/README.md`](pwa-2026/README.md) | Slice overview and links |
| [`pwa-2026/use-these.md`](pwa-2026/use-these.md) | Prefer these current APIs and patterns |
| [`pwa-2026/stop-using.md`](pwa-2026/stop-using.md) | Legacy or unsafe patterns — ban in new code |
| [`pwa-2026/common-mistakes.md`](pwa-2026/common-mistakes.md) | Frequent agent failure modes and fixes |

## Related kit files

- [`../../templates/implementation/pwa/README.md`](../../templates/implementation/pwa/README.md) — starter files to copy into a product repo.
- [`../../07-judgment/mobile-release.md`](../../07-judgment/mobile-release.md) — store signing, review gates, and release pipelines when shipping to app stores.
- [`../webextensions/README.md`](../webextensions/README.md) — use instead when building a browser extension, not a PWA.

## Agent rule

Read [`best-practices.md`](best-practices.md) and [`pwa-2026/`](pwa-2026/README.md) before changing manifest, service worker, storage, or push code. Re-verify browser support on the official pages when requirements change. The product SRS or ADR decides whether the app ships as a website, PWA, native app, or both.
