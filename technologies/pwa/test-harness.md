# PWA — test harness

Use these scenarios to verify the [quality checks](quality.md). See [`best-practices.md`](best-practices.md) for rules.

## 1. Lighthouse has no PWA category

Lighthouse 12.0.0 in Chrome DevTools 126 removed the PWA category. Keep its other audits and check PWA behavior below. [Chrome: DevTools 126](official-refs.md)

## 2. DevTools Application panel

- **Manifest:** check Identity, Presentation, Shortcuts, Screenshots, and zero Installability errors. Keep Console open during install.
- **Icons:** turn on the maskable safe-area preview and check the logo. For an icon error, see [common mistakes](pwa-2026/common-mistakes.md).
- **Service Workers:** exercise *Offline*, *Update on reload*, *Bypass for network*, *Stop* (catches global-state bugs), *Push*, *Sync*, and *Unregister*.
- **Cache Storage:** check stored requests against the [cache policy](best-practices.md#6-privacy-security-and-kill-switch).
- **Clear storage:** reset storage and unregister workers cleanly between runs.

[Chrome: Debug PWAs](official-refs.md)

## 3. Required test scenarios

**Seen in Chrome 159** (starter, 2026-12-26). Unit tests with stand-ins passed despite a kill-switch reload loop and an activation deadlock. Run the scenarios in a real browser. For the offline case, stop the server and keep the same browser profile and origin.

- **Install on desktop and Android.** Use HTTPS. Try the browser menu and each supported in-page path. Check the icon, colors, and launch URL. Verify the install button hides after success.
- **Offline.** Visit online first, wait until the worker is active, then reload: the first visit of a worker that does not claim its pages stays without one. Check that `navigator.serviceWorker.controller` is set. With the server stopped, reload and open an uncached page. Check that the offline page renders, and whatever else the product stores for offline use, and that actions fail gracefully.
- **Update A → B.** Open two vA tabs and start a form. Serve vB. See the offer in both tabs. Confirm it in one tab: that tab reloads once, and the other keeps its text and is offered the reload again. If the product saves drafts, they are back after the reload.
- **Sign-out.** Open protected views, sign out, go offline, and navigate back. Check that signed-in data stays gone and an uncached URL still shows the offline page. If using `Clear-Site-Data`, inspect the actual directives and verify their effects in each supported browser.
- **Kill switch in staging.** With an old worker active, serve its [replacement](best-practices.md#6-privacy-security-and-kill-switch). Use a page that registers the worker URL on every load. Check that activation finishes, the old worker is displaced, no page reloads by itself, and network requests work. Open a fresh tab and check for repeated reloads.
- **Push, if used.** Check the response to a click, delivery, and dead-subscription cleanup. For declarative push, test with no worker and with a worker that fails to replace the supplied notification. [Push rules](best-practices.md#8-push-notifications-and-badges)
- **Home Screen on a real iPhone or iPad.** Add the site and launch it. Check the icon, safe areas, and install instructions. On iOS or iPadOS 26, add it with **Open as Web App** on and off. Check standalone launch and browser bookmark launch, respectively. Test push and badges in the installed app when used. [WebKit: Safari 26](official-refs.md), [WebKit: iOS Web Push](official-refs.md)
- **Android store build, if used.** Launch the build users receive and verify it opens as a TWA. See the [package and certificate checks](best-practices.md#10-app-stores).

## 4. Automation and device checks

- Toggle offline in Playwright with `context.setOffline(true)` and restore it with `context.setOffline(false)`. Use this for additional connectivity tests. [Playwright: `setOffline()`](official-refs.md)
- Never test against production accounts or real personal data.
- Chrome DevTools device mode cannot simulate the mobile install flow. Run the Home Screen checks above on Apple hardware. [Chrome: Debug PWAs](official-refs.md), [WebKit: Safari 26](official-refs.md)
