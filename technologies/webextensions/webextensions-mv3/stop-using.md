# Manifest V3 — stop using these

Sources: [What is MV3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3), [MV2 deprecation timeline](https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline), [Stay secure](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure), [CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy), [What's new](https://developer.chrome.com/docs/extensions/whats-new).

**Rule for agents:** do not introduce the left column in new code.

| Stop using | Use instead |
|------------|-------------|
| Manifest V2 | Manifest V3; MV2 can no longer be published or updated on the Chrome Web Store |
| A persistent background page | A service worker (Chrome) with `scripts` as the fallback for Firefox |
| Remotely hosted code (scripts loaded from a server, `eval` of fetched code) | Code bundled in the package |
| The blocking `webRequest` API for filtering | `declarativeNetRequest` |
| `'unsafe-eval'` or extra script sources in the extension-page CSP | Chrome's minimum policy or stricter |
| `document.write()` and `innerHTML` with dynamic content | DOM APIs that set text, or sanitised content |
| HTTP requests | HTTPS only; a reviewed, narrowly scoped `http://localhost` permission only for a local companion app that authenticates requests, validates the `Host` header, and protects state-changing requests against CSRF ([Match patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns)) |
| Broad host permissions requested at install "just in case" | Optional host permissions requested when needed |
| Callback-only `chrome.*` code in new extensions | Promise-based `browser.*` (or `chrome.*` promises) |
| `chrome.alarms.create()` names longer than 1,024 bytes | Short names; Chrome 150+ throws a `TypeError` |
