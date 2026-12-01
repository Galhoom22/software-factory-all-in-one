# Manifest V3 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| State kept in service-worker global variables | Lost when Chrome stops the worker after 30 s idle | Persist state in storage ([Lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)) |
| Long work in one event (over 5 minutes) or slow `fetch()` (over 30 s) | Chrome terminates the worker mid-task | Split the work; design for termination (same page) |
| Keeping the service worker alive artificially | Wasted resources, and the design still breaks on termination | Let it sleep; persist and resume (same page) |
| Only `service_worker` in the manifest | The background does not run in Firefox | Declare both `scripts` and `service_worker` ([MDN: background](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background)) |
| Acting on content-script messages without validation | A hostile page drives privileged actions | Validate and sanitise; limit what messages can trigger ([Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)) |
| Listening to `runtime.onMessageExternal` without checking the sender | Any site or extension can send commands | Register only when needed and verify the sender (same page) |
| Assuming host permissions stay granted | Features fail after the user revokes access | Check and request permissions at the moment of use ([MDN: host_permissions](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/host_permissions)) |
| Loading a library from a CDN | Store rejection for remotely hosted code | Bundle it ([Remotely hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)) |
| No privacy policy, or one that does not match the code | Store removal | An accurate, current privacy policy and consent for data use ([store policies](https://developer.chrome.com/docs/webstore/program-policies/policies)) |
| A Firefox build without `gecko.id` or `data_collection_permissions` | Signing or AMO submission fails | Add both ([MDN: browser_specific_settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings)) |
| A publishing account without two-factor authentication | A stolen account ships malware to every user | Enable 2FA, preferably a security key ([Stay secure](https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure)) |
