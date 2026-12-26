# PWA — best practices

Rules for [`pwa-2026`](pwa-2026/README.md). Find sources by label in [`official-refs.md`](official-refs.md).

## 1. Decide first and stay a good website

- **Choose PWA vs native vs both deliberately.** Web apps ship from one codebase, are indexed by search, and open via URLs with no store signup; native apps offer platform SDKs and built-in store discovery ([MDN: What is a PWA](official-refs.md)).
- **Check iOS support** for [installation](#3-installing), [storage](#7-offline-and-storage), [push](#8-push-notifications-and-badges), and [OS integrations](#9-os-integrations-progressive-enhancement).
- **Stay a good website in a browser tab:** progressive enhancement with feature detection, unique deep-link URLs, responsive layout, semantic HTML (mouse, keyboard, touch, stylus), and accessibility ([MDN: Best practices](official-refs.md)).

## 2. Web app manifest and install criteria

Link the manifest from every intended install entry point with `<link rel="manifest" href="/manifest.webmanifest">`. Add `crossorigin="use-credentials"` if the fetch needs cookies. Serve `.webmanifest` as `application/manifest+json`. [MDN: Manifest](official-refs.md)

| Member | Rule | Source |
|--------|------|--------|
| `id` | Set a root-relative path such as `"/app"` for stable identity. Match the `start_url` origin. iOS 16.4+ uses the ID and app name for Focus sync. | [MDN: `id`](official-refs.md), [WebKit: iOS Web Push](official-refs.md) |
| `name`, `short_name` | Chromium's manifest checklist accepts either. Use `short_name` for tight launcher labels. | [MDN: Installable](official-refs.md), [MDN: `short_name`](official-refs.md) |
| `start_url` | Resolves relative to the manifest URL. Its origin must match the page linking the manifest. | [W3C: App Manifest](official-refs.md), [MDN: `start_url`](official-refs.md) |
| `scope` | Defines the app's navigation boundary. Outside it, the window may stay open and show a URL bar. | [MDN: `scope`](official-refs.md) |
| `display` | `standalone` when the app has its own navigation; `minimal-ui` for multi-page HTML sites without in-app back/forward links. Fallback: `fullscreen` → `standalone` → `minimal-ui` → `browser`. | [Edge: Best practices](official-refs.md), [MDN: `display`](official-refs.md) |
| `theme_color`, `background_color` | Tint app chrome and match the splash to the CSS background. Override the tint per page with `<meta name="theme-color">`. | [MDN: `theme_color`](official-refs.md), [MDN: `background_color`](official-refs.md) |
| `lang`, `dir` | MDN lists the top-level manifest fields as unimplemented. Set `<html lang dir>` on every page. | [MDN: Manifest](official-refs.md) |
| `screenshots` | Optional; `narrow` and `wide` with accessible `label` for Android richer install dialog and stores. | [MDN: `screenshots`](official-refs.md), [MDN: Installable](official-refs.md) |
| `shortcuts` | Few high-value quick links with `name`, in-scope `url`, and icons. | [MDN: `shortcuts`](official-refs.md) |
| `apple-touch-icon` | Add with `<link rel="apple-touch-icon">`. On iOS and iPadOS it takes precedence if manifest icons are also set. | [WebKit: iOS Web Push](official-refs.md) |

**Icons.** Chrome's checklist calls for 192×192 and 512×512 icons. PNG is a guide default. This guide uses separate `any` and opaque `maskable` artwork even though `"any maskable"` is valid. Keep key art inside the centered circle with a radius of 40% of the icon's width. Extra Windows sizes are optional. [web.dev: Install criteria](official-refs.md), [web.dev: Maskable icons](official-refs.md), [Edge: Icons & theme](official-refs.md)

**Install promotion in Chrome.** Address-bar promotion and `beforeinstallprompt` require HTTPS or loopback, an uninstalled app, a click or tap, and 30 seconds of viewing. Use the name and icons above, `start_url`, a supported app display mode, and omit `prefer_related_applications` or set it to `false`. Manual install can work before those engagement thresholds. A service worker is optional. [web.dev: Install criteria](official-refs.md), [MDN: Installable](official-refs.md)

**Display overrides.** Put `window-controls-overlay` in `display_override`. Supply a standard `display` fallback such as `standalone`. [Chrome: Display override](official-refs.md)

**Manifest localization.** Chrome and Edge 148 added `_localized` members in April 2026 for names, descriptions, icons, and supported shortcut fields. Use BCP 47 keys and keep the default fields. This feature is separate from top-level `lang` and `dir`. [Chrome: Manifest localization](official-refs.md), [MDN: Manifest](official-refs.md)

## 3. Installing

- **In-page UI.** MDN prefers experimental `<install>` or `navigator.install()`, with `beforeinstallprompt` as a fallback. Chrome announced an `<install>` flag from 148 and a trial for 148–153, plus a separate `navigator.install()` trial. Detect support. To install the current app with `navigator.install()`, set a manifest `id` and call it in the click handler to retain user activation. Keep browser-menu or written instructions available. [MDN: Trigger install](official-refs.md), [Chrome: Install trials](official-refs.md), [Chrome: In-page install](official-refs.md)
- Keep the fallback button hidden until `beforeinstallprompt` fires; call `preventDefault()`, save the event, invoke `prompt()` once from a click, clear the event, and hide on use and on `appinstalled` ([MDN: Trigger install](official-refs.md)).
- **iOS and iPadOS.** Safari lacks `beforeinstallprompt`. Show Share → Add to Home Screen instructions outside standalone mode. On iOS and iPadOS 26 (September 2025), Home Screen additions open as web apps by default, even without a manifest or worker. Turning off **Open as Web App** creates a browser bookmark even for a site configured as a web app. The manifest still customizes the app. [Next.js: PWA guide](official-refs.md), [WebKit: Safari 26](official-refs.md)
- **Android.** Chrome with Google Mobile Services and Samsung Internet on Samsung devices can install WebAPKs. Other browsers may add a shortcut. [MDN: Installable](official-refs.md)
- **Install promotion.** Wait for interest, allow dismissal, and keep navigation open. web.dev allows another promotion after a meaningful increase in engagement. This guide chooses to stop promoting after a refusal. [web.dev: Promote install](official-refs.md)

## 4. Service worker and caching strategies

- **Lifecycle:** `install` → `waiting` → `activate`. Keep one **unversioned** script URL (e.g. `/sw.js`) so updates replace it cleanly ([web.dev: SW lifecycle](official-refs.md), [Chrome: Remove buggy SWs](official-refs.md)).
- **Scope:** defaults to the worker's folder; widen with `Service-Worker-Allowed` only when needed ([MDN: SW `register()`](official-refs.md)).
- **Cache versioning:** one cache name per release; precache in `install` inside `event.waitUntil()`, and delete old cache names in `activate`. Name the old ones: "every cache but mine" also deletes what a newer version is just storing. Another open tab may still run an older release: if its pages load files later (code split by route), keep the older caches while `clients.matchAll({ includeUncontrolled: true })` finds other pages, or that tab breaks when it is offline. `caches.match()` searches all of them. A cache that holds only an offline page needs no version ([web.dev: SW lifecycle](official-refs.md), [MDN: Caching](official-refs.md)).
- **Worker HTTP caching.** Serve the worker with `Cache-Control: no-cache`, which makes the browser ask each time. The Next.js guide adds `no-store, must-revalidate`; that is stricter, not required. Separately, `updateViaCache` governs HTTP cache lookups during worker updates and sets no response headers. The default `'imports'` already bypasses the HTTP cache for the main script, even with a long `max-age`. Use `'none'` to bypass it for imports too. [Next.js: PWA guide](official-refs.md), [MDN: SW `register()`](official-refs.md)
- **Navigation preload (Baseline):** feature-detect `self.registration.navigationPreload`, call `enable()` in `activate`, await `event.preloadResponse` in `fetch` ([MDN: `NavigationPreloadManager`](official-refs.md)).
- **Worker state.** Workers can stop between events. Keep durable state in IndexedDB or Cache Storage. Chrome may stop a worker after 30 s idle, 30 s sync JS, or 5 min in `waitUntil()`. [MDN: Offline & background](official-refs.md)

| Request type | Strategy | Source |
|--------------|----------|--------|
| Hashed static files / app shell | **Cache first** (network fallback; clone before `cache.put`) | [MDN: Caching](official-refs.md) |
| HTML pages | **Network first**, falling back to cached **offline page** | [MDN: Caching](official-refs.md), [web.dev: Offline fallback](official-refs.md) |
| Live / transactional API data | **Network only** | [MDN: Caching](official-refs.md) |
| Semi-fresh non-critical assets | **Stale while revalidate** | [MDN: Caching](official-refs.md), [Chrome: Caching overview](official-refs.md) |

## 5. Updates

- **Do not call `self.skipWaiting()` blindly** when open tabs run an older version; mixed assets can break pages ([web.dev: SW lifecycle](official-refs.md)).
- When a worker waits, offer a reload. On confirmation, save form drafts and listen for control to change before sending `SKIP_WAITING` to the waiting worker. Reload when control changes. Workbox calls its event `controlling`. The native event on `navigator.serviceWorker` is `controllerchange`. [Chrome: SW updates](official-refs.md), [MDN: `controllerchange`](official-refs.md)
- **Seen in Chrome 159** (starter, 2026-12-26). A second tab applied the update first. Offer the reload again in the other tabs and never force it. Check again for a waiting worker when the user confirms; if it already activated, reload directly after saving drafts. Ask `registration.active`, not `controller`, whether there is an old version: after a hard reload a page has no controller and still gets updates.

## 6. Privacy, security, and kill switch

- **HTTPS required:** secure context (`https://`, `localhost`, `127.0.0.1`). `file://` is secure but **not** installable ([MDN: Secure contexts](official-refs.md), [MDN: Installable](official-refs.md)).
- Validate incoming `postMessage`, share, and file inputs before acting on them.
- **Precache as a stranger.** Request a public page with `credentials: "omit"` and `redirect: "error"`. Cache Storage keeps what it is given, `no-store` or not, so a page made for a signed-in person would be shown to the next one. [MDN: Caching](official-refs.md)
- **Cache only intended same-origin `GET` requests.** This is the guide's choice. MDN advises against caching `POST`. In Chrome, each cached opaque response counts for at least about 7 MB toward quota in total. [MDN: Caching](official-refs.md), [Chrome: Debug PWAs](official-refs.md)
- **Sign-out.** End the server session and clear local session data. Delete app caches by name with `caches.delete(name)`. Use `cache.delete(request)` for individual entries in a cache that must survive. [MDN: `CacheStorage.delete()`](official-refs.md), [MDN: `Cache.delete()`](official-refs.md)
- **Seen in Chrome 159** (starter, 2026-12-26). Deleting the offline page on sign-out left no fallback until the next release, because `install` did not run again. Keep private content in a cache of its own, or store none, as the [starter](../../templates/implementation/pwa/README.md) does.
- **Clear-Site-Data.** Quote directive names. Use `"storage"` for an origin-wide storage reset. Chromium's storage mask includes Cache Storage and service worker registrations, so skip that directive if keeping the working offline fallback. Use explicit deletion for selective cleanup or as a fallback. `"cookies"` reaches the entire registered domain, including subdomains. Check that scope before using it. [MDN: `Clear-Site-Data`](official-refs.md), [Chromium: Clearing code](official-refs.md), [Chromium: Storage mask](official-refs.md)
- **Header support.** The header has been Baseline since September 2023. `"cache"` is partial in Chromium, returned in Firefox 138, and arrived in Safari 17. Current Chrome, Firefox, and Safari lack `"executionContexts"`. Among those browsers, only Chromium has `"prefetchCache"` and `"prerenderCache"`, from 138. [MDN: `Clear-Site-Data`](official-refs.md), [MDN: Clear-Site-Data compatibility](official-refs.md)
- **Kill switch.** Serve a replacement at the exact worker URL with no `fetch` handler. Call `self.skipWaiting()` in `install`. Navigation of existing clients is optional. If old URLs are unknown, the server can identify worker requests by the `Service-Worker` header. Cache removal is separate from replacement. [Chrome: Remove buggy SWs](official-refs.md)
- **Seen in Chrome 159** (starter, 2026-12-26). Self-unregistration plus reload looped when the page registered the same URL on each load (39 loads in 2.5 seconds). Keep the no-op worker registered, and leave the reload to the person: a forced one loses what they are typing.
- **Seen in Chrome 159** (starter, 2026-12-26). `client.navigate()` waited for activation while `activate` waited for navigation. If a worker has to navigate a page, do not await it or put its promise into `waitUntil()`.

## 7. Offline and storage

- **Steps:** (1) custom offline page, (2) cache static shell, (3) handle offline failures gracefully, (4) user-requested offline data ([MDN: Best practices](official-refs.md), [Edge: Best practices](official-refs.md)).
- **Background Sync is Limited availability:** use `SyncManager` only as an optional extra alongside normal online retries ([MDN: Background Sync](official-refs.md)).
- **Quotas & eviction:** origins start *best-effort* and are evicted whole-origin (LRU) under pressure. Wrap writes in `try/catch` for `QuotaExceededError`; check `navigator.storage.estimate()` ([MDN: Storage quotas](official-refs.md)).
  - Chromium browsers: up to 60% of disk per origin. Chrome's aggregate limit is 80%. [MDN: Storage quotas](official-refs.md)
  - Firefox: min(10% disk, 10 GiB group) best-effort; min(50% disk, 8 TiB) persistent.
  - Safari 17+ / iOS 17+: 60%/80% for browser and standalone Home Screen apps; 15%/20% for embedded WebViews ([WebKit: Storage policy](official-refs.md)).
- **Persistence:** request `navigator.storage.persist()` (Baseline Dec 2021) for critical local data; Chromium and Safari grant heuristically (e.g. Home Screen app), Firefox prompts ([MDN: `StorageManager.persist()`](official-refs.md), [WebKit: Storage policy](official-refs.md)).
- **Safari 7-day cap.** Safari can clear script-writable storage after seven days of Safari use without interaction with the site. Home Screen apps have a separate usage counter that resets when the app is used. WebKit expects their first-party data to survive this tracking-prevention rule. Storage pressure can still evict it. [WebKit: ITP 7-day cap](official-refs.md), [WebKit: Storage policy](official-refs.md)

## 8. Push notifications and badges

- **Push API is Baseline (March 2023)**; subscription endpoints are secret capability URLs ([MDN: Push API](official-refs.md)).
- **Permission UX:** never prompt on page load; explain value first and ask on a click/toggle. Blocked users cannot be re-prompted in code ([web.dev: Push permission UX](official-refs.md)).
- **iOS/iPadOS:** 16.4+ Home Screen web apps only, after a direct tap; allow `*.push.apple.com` if filtering egress ([WebKit: iOS Web Push](official-refs.md)).
- **Worker-based push.** In the `push` handler, pass the promise from `self.registration.showNotification()` to `event.waitUntil()`. [web.dev: Handling push](official-refs.md)
- **Declarative push.** iOS and iPadOS 18.4 added `window.pushManager` for Home Screen apps. A correctly structured payload can display a notification without a worker. A worker may replace it. If that fails, the browser shows the supplied notification. Safari 18.5 added declarative push on macOS. [WebKit: Safari 18.4](official-refs.md), [WebKit: Declarative push](official-refs.md), [WebKit: Safari 18.5](official-refs.md)
- **Dead subscriptions:** delete the stored `PushSubscription` when the push service returns HTTP **404** or **410** ([web.dev: Web Push protocol](official-refs.md)).
- **Badges:** `setAppBadge(n)` / `clearAppBadge()` (`0` clears; no arg shows a flag). Limited availability on MDN; iOS 16.4+ Home Screen apps once notifications are allowed ([MDN: Badging API](official-refs.md), [WebKit: iOS Web Push](official-refs.md)).

## 9. OS integrations (progressive enhancement)

Feature-detect every item; never block core tasks on them.

| Feature | Status (MDN) | Key rule | Source |
|---------|--------------|----------|--------|
| Web Share | Limited | Check `canShare()`; user gesture + `web-share` policy | [MDN: Web Share](official-refs.md) |
| Share Target | Limited / Exp. | Installed only. See request rules below. | [MDN: `share_target`](official-refs.md) |
| File Handlers | Limited / Exp. | Installed only; handle in `window.launchQueue.setConsumer()` on main thread | [MDN: `file_handlers`](official-refs.md) |
| Shortcuts | Limited | Keep short; URLs inside manifest `scope` | [MDN: `shortcuts`](official-refs.md) |
| Badging | Limited | See § 8 | [MDN: Badging API](official-refs.md) |
| Window Controls Overlay | Limited / Exp. | Installed desktop apps. Use `env(titlebar-area-*)` and the [display override](#2-web-app-manifest-and-install-criteria). | [MDN: WCO API](official-refs.md) |

For Share Target, use `POST` for files or any action with side effects. Files require `multipart/form-data`. After handling a `POST`, a `303` redirect helps prevent repeat submissions on reload. [MDN: `share_target`](official-refs.md)

## 10. App stores

- **PWABuilder:** packages for Microsoft Store, Google Play, Meta Quest Store, and iOS App Store ([MDN: Installable](official-refs.md)).
- **Microsoft Store:** Partner Center reservation, `.msixbundle` + `.classic.appxbundle` (review ~24–48 h); web code updates live, **manifest edits require re-packaging**. Detect via `Referer: app-info://platform/microsoft-store` ([Edge: Microsoft Store](official-refs.md)).
- **Android TWA.** Use Chrome 72+ with a wrapper such as Bubblewrap. Host `/.well-known/assetlinks.json` at the domain root. Verify that it names the app package and matches the SHA-256 fingerprint of its signing certificate. With Play App Signing, use the certificate for the app users receive. Launch the distributed build and confirm verification succeeds. Chrome falls back to a Custom Tab if it fails. [Chrome: TWA overview](official-refs.md), [Chrome: TWA guide](official-refs.md), [Android: Signing fingerprints](official-refs.md)
- **Apple App Store Guideline 4.2:** repackaged websites without unique, app-like value risk rejection ([Apple: Review Guidelines](official-refs.md)).

## 11. App look and feel

- Drop bulky website headers/footers; use a focused app menu ([MDN: Best practices](official-refs.md), [Edge: Best practices](official-refs.md)).
- Use `font-family: system-ui` or the product font ([MDN: `font-family`](official-refs.md)).
- **Target size.** WCAG 2.2 AA SC 2.5.8 uses 24×24 CSS px with five exceptions: sufficient spacing, an equivalent control, inline targets, browser-controlled sizing, and essential presentation. This guide chooses at least 24×24 CSS px for every target and prefers 44×44 for touch. The 44×44 threshold comes from the separate AAA SC 2.5.5. [W3C: Target size minimum](official-refs.md), [W3C: Target size enhanced](official-refs.md)
- Safe areas: pad sticky/edge bars with `env(safe-area-inset-*)` ([MDN: CSS `env()`](official-refs.md)).
- Support `@media (prefers-color-scheme)` ([MDN: `prefers-color-scheme`](official-refs.md)), instant interaction feedback, skeleton screens, and responsive grid/flex ([Edge: Best practices](official-refs.md)).

## 12. Next.js (App Router)

Per [Next.js: PWA guide](official-refs.md) (updated 2026-11-23):
- Add `app/manifest.ts` returning `MetadataRoute.Manifest` (or `app/manifest.json`).
- **Doc mismatch:** the guide puts the worker in `lib/service-worker.js` (`new URL('../lib/service-worker.js', import.meta.url)` with `{ scope: '/', updateViaCache: 'none' }`), **while its `headers()` snippet targets `/sw.js`**. Keep one path (e.g. `public/sw.js`) and match `headers()` to that exact URL.
- Set global headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`). Set the [worker cache policy](#4-service-worker-and-caching-strategies), JavaScript content type, and a worker policy such as `Content-Security-Policy: default-src 'self'; script-src 'self'`.
- Test local push over HTTPS with `next dev --experimental-https`.
- `experimental.useOffline: true` is experimental, and Next.js advises against it in production. It enables the `useOffline()` client hook and retries blocked navigations, prefetches, and Server Actions after reconnecting. Full offline caching still needs a service worker. The Next.js guide gives Serwist as one option. [Next.js: Offline configuration](official-refs.md), [Next.js: PWA guide](official-refs.md)
