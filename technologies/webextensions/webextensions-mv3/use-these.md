# Manifest V3 — use these

| Prefer | Why / source |
|--------|--------------|
| A background service worker that persists state in storage | It is stopped after 30 s idle; globals are lost ([Lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)) |
| `background` with both `scripts` and `service_worker` for cross-browser builds | Chrome uses `service_worker`, Firefox `scripts`, Safari either; needs Chrome 121+ and Firefox 121+, otherwise ship separate manifests ([MDN: background](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background)) |
| The `browser.*` namespace with promises | Standard across Firefox, Safari and Chrome 148+ (152+ with a `devtools_page`) ([MDN: cross-browser](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Build_a_cross_browser_extension), [browser namespace](https://developer.chrome.com/docs/extensions/develop/concepts/browser-namespace)) |
| `declarativeNetRequest` | Replaces the blocking `webRequest` API ([What is MV3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)) |
| All code bundled in the package | Remotely hosted code is not allowed ([Remotely hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)) |
| Minimal `permissions`; `optional_permissions` and `optional_host_permissions` requested in context | Fewer warnings, less risk ([Declare permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions), [Stay secure](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure)) |
| An explicit CSP at least as strict as Chrome's minimum | The minimum cannot be relaxed ([CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy)) |
| Validated, sanitised messages from content scripts | Content scripts are less trustworthy ([Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)) |
| `browser_specific_settings.gecko.id` and `data_collection_permissions` for Firefox | Required for signing and for new AMO submissions ([MDN: browser_specific_settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings)) |
| Xcode packaging for Safari | Safari web extensions ship inside an app ([Safari web extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions)) |
| `chrome.contextMenus` `"tab"` context (Chrome 150+), `browser.publicSuffix` (Chrome 153+) where the product needs them | Recent platform additions ([What's new](https://developer.chrome.com/docs/extensions/whats-new)) |
