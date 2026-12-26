// The product build replaces __VERSION__ with the commit SHA: with other bytes the browser takes this file for an update.
const VERSION = "__VERSION__";
// One cache for all versions, so no worker ever deletes the page that another one has just stored.
// Caches belong to the whole origin: two apps on one origin need a name each.
const CACHE = "offline-page";
const OFFLINE_URL = "/offline.html";
// Only what the offline page needs, such as its stylesheet or a font. Nothing else is ever stored.
const PRECACHE = [OFFLINE_URL];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // Past the HTTP cache, and as a stranger sees it: a page for a signed-in person, or a sign-in page, must not end up here.
      cache.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload", credentials: "omit", redirect: "error" })))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(event, OFFLINE_URL));
  } else if (PRECACHE.includes(url.pathname)) {
    event.respondWith(networkFirst(event, url.pathname));
  }
});

async function networkFirst(event, stored) {
  try {
    return (await event.preloadResponse) || (await fetch(event.request));
  } catch {
    return (await (await caches.open(CACHE)).match(stored)) || Response.error();
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "ACTIVATE_UPDATE") self.skipWaiting();
});
