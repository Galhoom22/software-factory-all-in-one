#!/usr/bin/env node
/**
 * Runs templates/implementation/pwa/ in a real Chrome: installing, offline, updates in several tabs, the emergency worker.
 * The unit tests beside the template use stand-ins, and those passed while a page reloaded itself without end (SF-74).
 *
 * Usage: node scripts/prove-pwa.mjs <folder with playwright-core in its node_modules>
 * It needs Google Chrome on this computer. Factory CI runs it; it is no part of verify.mjs, because it needs both.
 * Exit 0 = every scenario, 1 = one failed, 2 = no playwright-core.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const TEMPLATE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates", "implementation", "pwa");
let chromium;
try {
  ({ chromium } = createRequire(path.resolve(process.argv[2] ?? "", "package.json"))("playwright-core"));
} catch {
  console.error("usage: node scripts/prove-pwa.mjs <folder with playwright-core in its node_modules>");
  process.exit(2);
}

if (!zlib.crc32) {
  console.error("prove-pwa needs Node 20.15 or later (22.2 on that line): it draws its icons with zlib.crc32");
  process.exit(2);
}

const file = (name) => fs.readFileSync(path.join(TEMPLATE, name), "utf8");

/** A plain square: Chrome refuses to install an app with an icon that it cannot decode. */
function icon(size) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    length.writeUInt32BE(data.length);
    sum.writeUInt32BE(zlib.crc32(body));
    return Buffer.concat([length, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(size * 3, 90)]);
  const pixels = zlib.deflateSync(Buffer.concat(Array(size).fill(row)));
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), chunk("IDAT", pixels), chunk("IEND", Buffer.alloc(0))]);
}

// The product around the template, which a test can deploy again, take over in an emergency, or put under a policy.
const product = { version: "A", emergency: false, policy: null };
const visits = [];
const MAIN = `import { registerServiceWorker, watchInstallPrompt } from "/register-service-worker.js";
window.offers = 0;
watchInstallPrompt(() => {});
window.registration = await registerServiceWorker({ onUpdateReady: (apply) => { window.offers++; window.applyUpdate = apply; } });`;
const page = () => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width">
<link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/assets/${product.version}.css"><title>Example</title></head>
<body><h1>Version ${product.version}</h1><input id="note"><script type="module" src="/main.js"></script></body></html>`;

function answer(request, response) {
  const { pathname } = new URL(request.url, "http://localhost");
  const send = (type, body, headers = {}) => {
    response.writeHead(200, { "content-type": type, ...(product.policy && { "content-security-policy": product.policy }), ...headers });
    response.end(body);
  };
  const worker = () => (product.emergency ? file("sw-off.js") : file("sw.js").replaceAll("__VERSION__", product.version));
  if (pathname === "/sw.js") return send("text/javascript", worker(), { "cache-control": "no-cache" });
  if (pathname === "/register-service-worker.js") return send("text/javascript", file("register-service-worker.js"));
  if (pathname === "/main.js") return send("text/javascript", MAIN);
  if (pathname === "/offline.html") return send("text/html", file("offline.html"));
  if (pathname === "/manifest.webmanifest") return send("application/manifest+json", file("manifest.webmanifest"));
  if (pathname.startsWith("/icons/")) return send("image/png", icon(pathname.includes("192") ? 192 : 512));
  if (pathname.startsWith("/assets/")) return send("text/css", "h1 { margin: 0 }", { "cache-control": "public, max-age=31536000, immutable" });
  if (pathname === "/api/me") return send("application/json", '{"name":"Example"}', { "cache-control": "private" });
  if (pathname === "/favicon.ico") return response.writeHead(204).end();
  visits.push(pathname);
  return send("text/html", page(), { "cache-control": "no-store" });
}

let server;
let port = 0;
const up = () => new Promise((resolve) => {
  server = http.createServer(answer).listen(port, "127.0.0.1", () => {
    port = server.address().port;
    resolve();
  });
});
const down = () => new Promise((resolve) => {
  server.close(resolve);
  server.closeAllConnections();
});

await up();
const at = (route) => `http://localhost:${port}${route}`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "prove-pwa-"));
const context = await chromium.launchPersistentContext(profile, { channel: "chrome", headless: true });
context.setDefaultTimeout(10_000);
const errors = [];
const passed = (what) => console.log(`ok  ${what}`);
const settle = (tab) => tab.waitForTimeout(700);
const heading = (tab) => tab.textContent("h1");
const offers = (tab) => tab.evaluate(() => window.offers);
const stored = (tab) => tab.evaluate(async () => {
  const names = await caches.keys();
  return Object.fromEntries(await Promise.all(names.map(async (name) => [name, (await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname)])));
});
const ONLY_THE_PAGE = { "offline-page": ["/offline.html"] };
const loads = (route) => visits.filter((visit) => visit === route).length;
const ready = (tab, controlled = true) => tab.waitForFunction((wanted) => window.registration && Boolean(navigator.serviceWorker.controller) === wanted, controlled);
async function open(route) {
  const tab = await context.newPage();
  tab.on("pageerror", (error) => errors.push(error.message));
  await tab.goto(at(route));
  await ready(tab);
  return tab;
}
/** The person accepts the update, and the page reloads as soon as the new worker is in charge. */
async function accept(tab) {
  await Promise.all([tab.waitForEvent("load"), tab.evaluate(() => window.applyUpdate())]);
  await ready(tab);
}
const deploy = (tab) => tab.evaluate(() => window.registration.update());

try {
  console.log(`Chrome ${context.browser()?.version() ?? ""}`);
  const first = await open("/first");
  await settle(first);
  assert.equal(await offers(first), 0);
  assert.equal(loads("/first"), 1);
  passed("a first visit installs the worker: no reload, no update offered");

  const devtools = await context.newCDPSession(first);
  assert.deepEqual((await devtools.send("Page.getAppManifest")).errors, []);
  assert.deepEqual((await devtools.send("Page.getInstallabilityErrors")).installabilityErrors, []);
  passed("Chrome reports nothing that keeps the app from being installed");

  await first.reload();
  await ready(first);
  await first.evaluate(() => fetch("/api/me").then((r) => r.json()));
  assert.deepEqual(await stored(first), ONLY_THE_PAGE);
  passed("only the offline page is stored");

  await down();
  await first.goto(at("/orders/7"));
  assert.equal(await heading(first), "You are offline");
  assert.equal(first.url(), at("/orders/7"));
  await up();
  await first.click("main a");
  await first.waitForSelector("text=Version A");
  assert.equal(first.url(), at("/orders/7"));
  passed("server gone: the offline page at the same address; server back: Try again opens what was asked for");

  const second = await open("/second");
  const hard = await open("/hard");
  await (await context.newCDPSession(hard)).send("Page.reload", { ignoreCache: true });
  await ready(hard, false);
  await first.goto(at("/first-tab"));
  await ready(first);
  const tabs = [first, second, hard];
  for (const tab of tabs) await tab.fill("#note", "half written");
  product.version = "B";
  await deploy(first);
  for (const tab of tabs) await tab.waitForFunction(() => window.offers === 1);
  await settle(first);
  for (const tab of tabs) assert.deepEqual([await heading(tab), await tab.inputValue("#note")], ["Version A", "half written"]);
  passed("a new version: every tab is offered it once, a hard-reloaded one too, and typed text stays");

  await accept(first);
  assert.equal(await heading(first), "Version B");
  for (const tab of [second, hard]) await tab.waitForFunction(() => window.offers === 2);
  await settle(first);
  assert.equal(loads("/first-tab"), 2);
  assert.deepEqual(await stored(first), ONLY_THE_PAGE);
  for (const tab of [second, hard]) assert.deepEqual([await heading(tab), await tab.inputValue("#note")], ["Version A", "half written"]);
  passed("accepted in one tab: it reloads once; the others keep their text and are offered it again");

  await accept(second);
  assert.equal(await heading(second), "Version B");
  await second.close();
  await hard.close();
  passed("the second tab reloads when its person says so");

  await first.fill("#note", "half written");
  product.emergency = true;
  await deploy(first);
  await first.waitForFunction(() => window.offers > 0);
  await settle(first);
  assert.equal(loads("/first-tab"), 2);
  assert.equal(await first.inputValue("#note"), "half written");
  const during = await open("/during");
  await during.waitForTimeout(2000);
  assert.equal(loads("/during"), 1);
  await during.close();
  await accept(first);
  const lost = await open("/lost");
  await down();
  // Chrome's own error page, in a tab of its own: it would get in the way of the next visit.
  await assert.rejects(lost.goto(at("/offline-now")), /ERR_CONNECTION_REFUSED/);
  await lost.close();
  await up();
  passed("emergency worker: no page reloads by itself, a new tab loads once, and nothing stands between page and network");

  product.emergency = false;
  await first.goto(at("/repaired"));
  await ready(first);
  await deploy(first);
  await first.waitForFunction(() => window.offers > 0);
  await accept(first);
  assert.deepEqual(await stored(first), ONLY_THE_PAGE);
  await down();
  await first.goto(at("/again"));
  assert.equal(await heading(first), "You are offline");
  await up();
  passed("a repaired sw.js replaces the emergency worker through the usual update");

  product.policy = "default-src 'self'";
  product.version = "C";
  await first.goto(at("/strict"));
  await ready(first);
  await first.waitForFunction(() => window.offers > 0);
  await accept(first);
  assert.deepEqual(await stored(first), ONLY_THE_PAGE);
  await down();
  await first.goto(at("/strict-offline"));
  assert.equal(await heading(first), "You are offline");
  assert.equal(await first.locator("main a").count(), 1);
  passed("under a strict Content Security Policy the offline page still reads and works");

  assert.deepEqual(errors, []);
  console.log("prove-pwa: ok");
} catch (error) {
  console.error(`prove-pwa: FAIL\n${error.stack}`);
  process.exitCode = 1;
} finally {
  await context.close();
  if (server.listening) await down();
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
