import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {
  registerServiceWorker,
  watchInstallPrompt,
} from "./register-service-worker.js";

const ORIGIN = "https://app.test";
const SW_SOURCE = fs.readFileSync(new URL("./sw.js", import.meta.url), "utf8");
const SW_OFF_SOURCE = fs.readFileSync(new URL("./sw-off.js", import.meta.url), "utf8");
const CURRENT_CACHE = "offline-page";

function fullUrl(url) {
  return new URL(typeof url === "string" ? url : url.url, ORIGIN).href;
}

class FakeHeaders {
  constructor(init = {}) {
    const entries = init instanceof FakeHeaders ? init.map : Object.entries(init);
    this.map = new Map([...entries].map(([key, value]) => [key.toLowerCase(), String(value)]));
  }
  get(name) {
    return this.map.get(name.toLowerCase()) ?? null;
  }
  has(name) {
    return this.map.has(name.toLowerCase());
  }
}

class FakeResponse {
  constructor(body = "", { status = 200, type = "basic", headers = {} } = {}) {
    this.body = body;
    this.status = status;
    this.type = type;
    this.headers = new FakeHeaders(headers);
  }
  clone() {
    return new FakeResponse(this.body, {
      status: this.status,
      type: this.type,
      headers: Object.fromEntries(this.headers.map),
    });
  }
}

class FakeRequest {
  constructor(input, init = {}) {
    const base = typeof input === "string" ? input : input.url;
    this.url = fullUrl(base);
    this.method = init.method ?? (typeof input === "object" ? input.method : undefined) ?? "GET";
    this.mode = init.mode ?? (typeof input === "object" ? input.mode : undefined) ?? "cors";
    this.cache = init.cache ?? "default";
    this.credentials = init.credentials ?? "same-origin";
    this.redirect = init.redirect ?? "follow";
    this.headers = new FakeHeaders(init.headers ?? (typeof input === "object" ? input.headers : {}));
  }
}

function makeRequest(url, init = {}) {
  return new FakeRequest(url, init);
}

function createEnv({ routes = {}, seed = {} } = {}) {
  const cacheStores = new Map();
  for (const [name, entries] of Object.entries(seed)) {
    const map = new Map();
    for (const [key, response] of Object.entries(entries)) map.set(fullUrl(key), response);
    cacheStores.set(name, map);
  }

  const routeTable = new Map(Object.entries(routes).map(([key, value]) => [fullUrl(key), value]));
  const fetchCalls = [];
  const fetch = async (input) => {
    const request = typeof input === "string" ? new FakeRequest(input) : input;
    fetchCalls.push(request);
    const route = routeTable.get(fullUrl(request));
    if (route === undefined) throw new TypeError("Failed to fetch");
    if (route instanceof Error) throw route;
    const value = typeof route === "function" ? await route(request) : route;
    return value.clone ? value.clone() : value;
  };

  const makeCache = (name) => {
    if (!cacheStores.has(name)) cacheStores.set(name, new Map());
    const map = cacheStores.get(name);
    return {
      async addAll(requests) {
        for (const request of requests) {
          const response = await fetch(request);
          if (response.status < 200 || response.status >= 300) throw new TypeError("addAll failed");
          map.set(fullUrl(request), response);
        }
      },
      async match(request) {
        return map.get(fullUrl(request));
      },
    };
  };

  const caches = {
    async open(name) {
      return makeCache(name);
    },
    async keys() {
      return [...cacheStores.keys()];
    },
  };

  const setRoute = (url, value) => routeTable.set(fullUrl(url), value);
  return { cacheStores, caches, fetch, fetchCalls, setRoute };
}

function cachedEntries(env) {
  return [...env.cacheStores.values()].flatMap((map) => [...map.keys()]);
}

function loadWorker(source, env, { clients, registration } = {}) {
  const listeners = new Map();
  let skipWaitingCalls = 0;
  let claimCalls = 0;

  const defaultClients = {
    async claim() {
      claimCalls++;
    },
    async matchAll() {
      return [];
    },
  };

  const sandbox = {
    URL,
    Request: FakeRequest,
    Response: class extends FakeResponse {
      static error() {
        return new FakeResponse("", { status: 0, type: "error" });
      }
    },
    caches: env.caches,
    fetch: env.fetch,
    location: { origin: ORIGIN },
    clients: clients ?? defaultClients,
    registration: registration ?? {},
    console,
    skipWaiting() {
      skipWaitingCalls++;
      return Promise.resolve();
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  sandbox.self = sandbox;

  vm.runInContext(source, vm.createContext(sandbox), { filename: "worker.js" });

  const dispatch = (type, props = {}) => {
    const waits = [];
    const event = {
      ...props,
      waitUntil(promise) {
        waits.push(Promise.resolve(promise));
      },
      respondWith(promise) {
        this.response = Promise.resolve(promise);
      },
      waits,
      async settle() {
        await Promise.all(waits);
        if (this.response) this.responseResult = await this.response;
        return this;
      },
    };
    for (const fn of listeners.get(type) ?? []) fn(event);
    return event;
  };

  return {
    listeners,
    dispatch,
    state: {
      get skipWaitingCalls() {
        return skipWaitingCalls;
      },
      get claimCalls() {
        return claimCalls;
      },
    },
  };
}

async function installWorker(env) {
  const worker = loadWorker(SW_SOURCE, env);
  await worker.dispatch("install").settle();
  return worker;
}

function offlineRoutes(body = "offline page") {
  return { "/offline.html": new FakeResponse(body) };
}

// --- sw.js: install, activate, fetch, message ---

test("install stores the offline page as a stranger sees it, and never skips waiting", async () => {
  const env = createEnv({ routes: offlineRoutes() });
  const worker = loadWorker(SW_SOURCE, env);

  await worker.dispatch("install").settle();

  assert.equal(worker.state.skipWaitingCalls, 0);
  assert.equal(env.fetchCalls.length, 1);
  assert.equal(env.fetchCalls[0].url, `${ORIGIN}/offline.html`);
  const { cache, credentials, redirect } = env.fetchCalls[0];
  assert.deepEqual({ cache, credentials, redirect }, { cache: "reload", credentials: "omit", redirect: "error" });
  assert.deepEqual(await env.caches.keys(), [CURRENT_CACHE]);
  assert.deepEqual(cachedEntries(env), [`${ORIGIN}/offline.html`]);
  const cached = await (await env.caches.open(CURRENT_CACHE)).match("/offline.html");
  assert.equal(cached.body, "offline page");

  // The cache has no version, so the next release has to replace what is in it.
  const next = createEnv({ routes: { "/offline.html": new FakeResponse("new page") }, seed: { [CURRENT_CACHE]: { "/offline.html": new FakeResponse("offline page") } } });
  await loadWorker(SW_SOURCE, next).dispatch("install").settle();
  assert.equal((await (await next.caches.open(CURRENT_CACHE)).match("/offline.html")).body, "new page");
});

test("no worker deletes a cache: another version may just have stored its page there", async () => {
  for (const source of [SW_SOURCE, SW_OFF_SOURCE]) {
    const env = createEnv({ routes: offlineRoutes(), seed: { "offline-page": { "/offline.html": new FakeResponse("newer") }, "foreign-cache": {} } });
    const worker = loadWorker(source, env);
    await worker.dispatch("activate").settle();
    assert.deepEqual((await env.caches.keys()).sort(), ["foreign-cache", CURRENT_CACHE]);
    assert.deepEqual(cachedEntries(env), [`${ORIGIN}/offline.html`]);
    assert.equal(worker.state.claimCalls, 1);
  }
});

test("activate enables navigation preload where the browser has it", async () => {
  let enabled = 0;
  const registration = { navigationPreload: { enable: async () => enabled++ } };
  await loadWorker(SW_SOURCE, createEnv(), { registration }).dispatch("activate").settle();
  assert.equal(enabled, 1);
});

test("navigation uses preload or network, never stores its response, and falls back offline", async () => {
  const env = createEnv({
    routes: { ...offlineRoutes(), "/dashboard": new FakeResponse("dashboard html") },
  });
  const worker = await installWorker(env);
  const offlineOnly = [`${ORIGIN}/offline.html`];

  const live = worker.dispatch("fetch", {
    request: makeRequest("/dashboard", { mode: "navigate" }),
  });
  await live.settle();
  assert.equal(live.responseResult.body, "dashboard html");
  assert.deepEqual(cachedEntries(env), offlineOnly);

  const beforePreload = env.fetchCalls.length;
  const preloaded = new FakeResponse("preloaded html");
  const preloadEvent = worker.dispatch("fetch", {
    request: makeRequest("/from-preload", { mode: "navigate" }),
    preloadResponse: Promise.resolve(preloaded),
  });
  await preloadEvent.settle();
  assert.equal(preloadEvent.responseResult.body, "preloaded html");
  assert.equal(env.fetchCalls.length, beforePreload);
  assert.deepEqual(cachedEntries(env), offlineOnly);

  const failed = worker.dispatch("fetch", {
    request: makeRequest("/unreachable", { mode: "navigate" }),
  });
  await failed.settle();
  assert.equal(failed.responseResult.body, "offline page");
  assert.equal(failed.responseResult.status, 200);
  assert.deepEqual(cachedEntries(env), offlineOnly);
});

test("a stored file of the offline page comes from the network, and from the cache without one", async () => {
  const env = createEnv({ routes: offlineRoutes("fresh") });
  const worker = await installWorker(env);
  const ask = async () => (await worker.dispatch("fetch", { request: makeRequest("/offline.html") }).settle()).responseResult;
  env.cacheStores.get(CURRENT_CACHE).set(`${ORIGIN}/offline.html`, new FakeResponse("stored"));
  assert.equal((await ask()).body, "fresh");
  env.setRoute("/offline.html", new TypeError("Failed to fetch"));
  assert.equal((await ask()).body, "stored");
});

test("a navigation whose preload fails gets the offline page, and an error when even that is gone", async () => {
  const env = createEnv({ routes: offlineRoutes() });
  const worker = await installWorker(env);
  const go = async () => {
    const preloadResponse = Promise.reject(new TypeError("Failed to fetch"));
    return (await worker.dispatch("fetch", { request: makeRequest("/x", { mode: "navigate" }), preloadResponse }).settle()).responseResult;
  };
  assert.equal((await go()).body, "offline page");
  env.cacheStores.clear();
  assert.equal((await go()).type, "error");
});

test("everything else is left to the browser and never stored", async () => {
  const env = createEnv({ routes: offlineRoutes() });
  const worker = await installWorker(env);
  const before = env.fetchCalls.length;
  for (const request of [
    makeRequest("/assets/app.3f2a.js"),
    makeRequest("/api/me"),
    makeRequest("/orders", { method: "POST", mode: "navigate" }),
    makeRequest("https://other.test/offline.html"),
  ]) {
    const event = worker.dispatch("fetch", { request });
    assert.equal(event.response, undefined);
    assert.equal(event.waits.length, 0);
  }
  assert.equal(env.fetchCalls.length, before);
  assert.deepEqual(cachedEntries(env), [`${ORIGIN}/offline.html`]);
});

test("skipWaiting runs only on ACTIVATE_UPDATE messages", () => {
  const worker = loadWorker(SW_SOURCE, createEnv());
  worker.dispatch("message", { data: null });
  worker.dispatch("message", { data: { type: "OTHER" } });
  assert.equal(worker.state.skipWaitingCalls, 0);
  worker.dispatch("message", { data: { type: "ACTIVATE_UPDATE" } });
  assert.equal(worker.state.skipWaitingCalls, 1);
});

// --- sw-off.js ---

test("sw-off takes over without a fetch handler, and neither reloads a page nor unregisters", async () => {
  let claims = 0;
  // Without matchAll and unregister here, a worker that calls them fails the test.
  const worker = loadWorker(SW_OFF_SOURCE, createEnv(), { clients: { claim: async () => claims++ }, registration: {} });
  assert.equal(worker.listeners.has("fetch"), false);
  await worker.dispatch("install").settle();
  assert.equal(worker.state.skipWaitingCalls, 1);
  await worker.dispatch("activate").settle();
  assert.equal(claims, 1);
});

// --- register-service-worker.js ---

function createTarget() {
  const listeners = new Map();
  const target = {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type) ?? [];
      const index = list.indexOf(fn);
      if (index >= 0) list.splice(index, 1);
    },
    dispatch(type, event = {}) {
      for (const fn of [...(listeners.get(type) ?? [])]) fn(event);
    },
    listeners,
  };
  return target;
}

function createRegistration({ waiting = null, active = null } = {}) {
  return { ...createTarget(), waiting, active, installing: null };
}

function createWorkerScript(state = "installing") {
  const target = createTarget();
  const messages = [];
  const worker = {
    ...target,
    state,
    messages,
    postMessage(message) {
      messages.push(message);
    },
    setState(next) {
      worker.state = next;
      worker.dispatch("statechange");
    },
  };
  return worker;
}

function createServiceWorkerStandIn(registration) {
  const target = createTarget();
  const calls = [];
  return {
    ...target,
    controller: null,
    calls,
    async register(url, options) {
      calls.push({ url, options });
      return registration;
    },
  };
}

function createWindowStandIn() {
  const target = createTarget();
  let reloads = 0;
  return {
    ...target,
    get reloads() {
      return reloads;
    },
    location: {
      reload() {
        reloads++;
      },
    },
  };
}

function setGlobals(t, values) {
  const saved = new Map();
  for (const [name, value] of Object.entries(values)) {
    saved.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }
  t.after(() => {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });
}

test("registerServiceWorker does nothing without serviceWorker support", async (t) => {
  setGlobals(t, { navigator: {} });
  await registerServiceWorker({
    onUpdateReady() {
      assert.fail("must not offer an update without support");
    },
  });
});

/** A page whose registration is as given; offers holds each applyUpdate that it was handed. */
async function openPage(t, registration, options = {}) {
  const sw = createServiceWorkerStandIn(registration);
  sw.controller = registration.active;
  const win = createWindowStandIn();
  setGlobals(t, { navigator: { serviceWorker: sw }, window: win });
  const offers = [];
  const result = await registerServiceWorker({ onUpdateReady: (applyUpdate) => offers.push(applyUpdate), ...options });
  const takeOver = (worker) => {
    registration.active = worker;
    registration.waiting = null;
    sw.controller = worker;
    sw.dispatch("controllerchange");
  };
  const install = (worker) => {
    registration.installing = worker;
    registration.dispatch("updatefound");
    registration.installing = null;
    registration.waiting = worker;
    worker.setState("installed");
  };
  return { sw, win, offers, result, takeOver, install };
}

test("the first worker of a new visitor is no update", async (t) => {
  const registration = createRegistration();
  const page = await openPage(t, registration, { url: "/custom-sw.js" });
  assert.equal(page.result, registration);
  assert.deepEqual(page.sw.calls, [{ url: "/custom-sw.js", options: { updateViaCache: "none" } }]);
  const first = createWorkerScript();
  page.install(first);
  page.takeOver(first);
  assert.equal(page.offers.length, 0);
  assert.equal(page.win.reloads, 0);
  page.install(createWorkerScript());
  assert.equal(page.offers.length, 1);
});

test("a waiting worker is offered, and the page reloads once it is in charge", async (t) => {
  const waiting = createWorkerScript("installed");
  const page = await openPage(t, createRegistration({ active: {}, waiting }));
  assert.equal(page.offers.length, 1);
  page.offers[0]();
  assert.deepEqual(waiting.messages, [{ type: "ACTIVATE_UPDATE" }]);
  assert.equal(page.win.reloads, 0);
  page.takeOver(waiting);
  assert.equal(page.win.reloads, 1);
});

test("a page without a controller, as after a hard reload, is offered the update too", async (t) => {
  const registration = createRegistration({ active: {} });
  const page = await openPage(t, registration);
  page.sw.controller = null;
  page.install(createWorkerScript());
  assert.equal(page.offers.length, 1);
});

test("an update that somebody else applied is offered, never forced", async (t) => {
  const page = await openPage(t, createRegistration({ active: {} }));
  page.takeOver({});
  assert.equal(page.win.reloads, 0);
  assert.equal(page.offers.length, 1);
  page.offers[0]();
  assert.equal(page.win.reloads, 1);
});

test("a worker that takes over while the page registers is offered", async (t) => {
  const registration = createRegistration({ active: {} });
  const sw = createServiceWorkerStandIn(registration);
  sw.controller = registration.active;
  sw.register = async () => {
    sw.controller = registration.active = {};
    sw.dispatch("controllerchange");
    return registration;
  };
  const win = createWindowStandIn();
  setGlobals(t, { navigator: { serviceWorker: sw }, window: win });
  const offers = [];
  await registerServiceWorker({ onUpdateReady: (applyUpdate) => offers.push(applyUpdate) });
  assert.equal(offers.length, 1);
  assert.equal(win.reloads, 0);
});

test("a yes to one version does not reload the page for the next", async (t) => {
  const page = await openPage(t, createRegistration({ active: {}, waiting: createWorkerScript("installed") }));
  page.offers[0]();
  const next = createWorkerScript();
  page.install(next);
  page.takeOver(next);
  assert.equal(page.win.reloads, 0);
  assert.equal(page.offers.length, 3);
});

test("a worker that takes control of a page that it already served is no update", async (t) => {
  const active = {};
  const page = await openPage(t, createRegistration({ active }));
  page.takeOver(active);
  assert.equal(page.offers.length, 0);
});

test("a worker that was already installing is watched, and only once", async (t) => {
  const registration = createRegistration({ active: {} });
  const installing = createWorkerScript();
  registration.installing = installing;
  const page = await openPage(t, registration);
  registration.dispatch("updatefound");
  installing.setState("installed");
  assert.equal(page.offers.length, 1);
});

test("watchInstallPrompt shows each prompt once and stops on request", async (t) => {
  const win = createWindowStandIn();
  setGlobals(t, { window: win });
  const offers = [];
  const stop = watchInstallPrompt((promptInstall) => offers.push(promptInstall));
  let [prevented, prompts] = [0, 0];
  const event = {
    preventDefault: () => prevented++,
    prompt: async () => prompts++,
    userChoice: Promise.resolve({ outcome: "dismissed" }),
  };
  win.dispatch("beforeinstallprompt", event);
  assert.equal(prevented, 1);
  assert.equal(prompts, 0);
  assert.deepEqual(await offers[0](), { outcome: "dismissed" });
  assert.equal(await offers[0](), null);
  assert.equal(prompts, 1);
  stop();
  win.dispatch("beforeinstallprompt", event);
  assert.equal(offers.length, 1);
});

test("offline.html needs no script, is ready for a second language and reloads with Try again", () => {
  const html = fs.readFileSync(new URL("./offline.html", import.meta.url), "utf8");
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html lang="en" dir="ltr">/);
  assert.match(html, /prefers-color-scheme:\s*dark/);
  assert.match(html, /<style>/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
  assert.match(html, /<a href="">Try again<\/a>/);
});

test("manifest.webmanifest declares the standalone app shell and three icons", () => {
  const manifest = JSON.parse(
    fs.readFileSync(new URL("./manifest.webmanifest", import.meta.url), "utf8")
  );
  assert.equal(manifest.id, "/");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.scope, "/");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.lang, "en");
  assert.equal(manifest.dir, "ltr");
  assert.match(manifest.background_color, /^#[0-9a-f]{6}$/i);
  assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/i);
  assert.equal(manifest.icons.length, 3);
  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes("192x192"));
  assert.ok(sizes.includes("512x512"));
  assert.ok(manifest.icons.some((icon) => icon.sizes === "512x512" && icon.purpose === "maskable"));
});
