// Emergency replacement for sw.js: no fetch handler, so every request goes to the network again.
// It neither unregisters itself nor reloads a page. The page registers this URL again on every load, so the first
// would start over without end; the second would throw away what somebody is typing.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
