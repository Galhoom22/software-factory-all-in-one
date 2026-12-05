# Browser extensions — best practices (modern baseline)

Defaults for agents writing **Manifest V3** extensions under this pack. Version notes live in [`webextensions-mv3/`](webextensions-mv3/README.md).

## 1. Architecture

- The background context is a **service worker** that runs only when needed ([What is MV3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)). Chrome stops it after 30 seconds of inactivity, when one event or API call takes longer than 5 minutes, or when a `fetch()` response takes longer than 30 seconds ([Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)).
- Design for termination: **persist state** (for example with the storage API) instead of keeping it in global variables, and do not try to keep the worker alive indefinitely.
- **Bundle all code.** MV3 removed remotely hosted code; anything the extension executes ships in its package, whatever its origin ([Remotely hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)).
- Use `declarativeNetRequest` for request filtering; the blocking `webRequest` API is deprecated (same MV3 page).

## 2. Security ([Stay secure](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure))

- Protect the publishing account with two-factor authentication, preferably a security key, and give team members the narrowest role.
- **Never use HTTP**, except a reviewed, narrowly scoped `http://localhost` permission for a local companion app ([Match patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns)); the companion app must authenticate every request, including from `localhost`, validate the `Host` header, and protect state-changing requests with a CSRF token or a strict `Origin` check, because any web page can try to reach a local service (DNS rebinding — [OWASP WSTG](https://wstg.owasp.org/latest/15-Client-side/19-DNS_Rebinding/); [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)). Request the **minimum permissions**; put rarely needed ones in `optional_permissions` / `optional_host_permissions` and request them at the moment of use. Changes to `permissions` and `host_permissions` can trigger a warning to users ([Declare permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)).
- Limit manifest fields such as `externally_connectable` and `web_accessible_resources` to what is needed.
- Keep an explicit **content security policy**. Chrome enforces a minimum policy for extension pages that cannot be relaxed, for example by adding `'unsafe-eval'` ([CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy)). Avoid `document.write()` and `innerHTML`.
- **Content scripts are less trustworthy** than the service worker: a hostile page can manipulate the DOM they rely on. Treat their messages as attacker-crafted, validate and sanitise all input, assume data sent to them can leak to the page, and limit the privileged actions they can trigger ([Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)).
- Register `runtime.onMessageExternal` only when external pages or extensions must talk to you, and verify the sender.

## 3. Cross-browser

- Prefer the standard **`browser.*`** namespace with promises; Firefox and Safari always used it, and Chrome supports it from Chrome 148 (Opera 121, Edge 136) ([MDN: Build a cross-browser extension](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Build_a_cross_browser_extension)), or from Chrome 152 for an extension with a `devtools_page` ([browser namespace](https://developer.chrome.com/docs/extensions/develop/concepts/browser-namespace)).
- **Background:** Chrome supports only `background.service_worker`; Firefox does not support `service_worker` and runs `background.scripts`; Safari supports both. Declare **both** `scripts` and `service_worker` so each browser picks the one it supports ([MDN: background](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background)).
- **Firefox:** an MV3 extension needs `browser_specific_settings.gecko.id` for signing, and new submissions to addons.mozilla.org since 2025-11-03 must declare `data_collection_permissions` ([MDN: browser_specific_settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings)).
- **Host permissions** can be granted or revoked by the user at any time, so most browsers treat them as optional; code must handle a missing grant ([MDN: host_permissions](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/host_permissions)).
- **Safari:** package the extension with Xcode as an app extension of a macOS, iOS or visionOS app ([Safari web extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions)).

## 4. Store policy ([Chrome Web Store policies](https://developer.chrome.com/docs/webstore/program-policies/policies))

- Describe the extension's primary function in the **single purpose** field.
- Handle user data strictly: get consent for collection and use, and post an accurate, current **privacy policy** that discloses how the extension collects, uses and shares data.
- Before every upload, run the per-store checklist in [`store-submission.md`](store-submission.md) (Chrome, Firefox AMO, Edge, Safari) — do not improvise from memory.
