# PWA 2026 — common mistakes

Follow the linked rule when diagnosing these symptoms.

- App identity changes or page direction is wrong. [Manifest](../best-practices.md#2-web-app-manifest-and-install-criteria)
- Worker state vanishes, imports go stale, or old caches pile up. [Worker and caching](../best-practices.md#4-service-worker-and-caching-strategies)
- A reload prompt stays open across a two-tab update. [Updates](../best-practices.md#5-updates)
- Sign-out breaks the offline page, quota fills quickly, or an emergency worker keeps reloading. [Privacy and recovery](../best-practices.md#6-privacy-security-and-kill-switch)
- Push tests use a Safari tab on iOS, or delivery keeps retrying dead subscriptions. [Push](../best-practices.md#8-push-notifications-and-badges)
- A TWA opens as a Custom Tab, or a Windows store build has stale metadata. [Store builds](../best-practices.md#10-app-stores)
- Worker headers never arrive on the Next.js script URL. [Next.js](../best-practices.md#12-nextjs-app-router)
- Device mode passes, yet installation fails on a phone. [Device checks](../test-harness.md#4-automation-and-device-checks)

**Seen in Chrome 159** (starter, 2026-12-26). An undecodable icon and a missing one both produced `no-acceptable-icon`. Open the icon file in the browser and check that it renders before searching the manifest.
