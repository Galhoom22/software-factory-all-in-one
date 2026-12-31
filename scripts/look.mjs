#!/usr/bin/env node
/**
 * Eyes for an agent: a page picture at the requested screen size, up to 12,000 px tall, and what a picture does not show.
 *
 * Usage: node scripts/look.mjs <file.html | http://localhost:3000/path> <picture.png> [width=390] [height=844] [--do="<JavaScript>"] [--scale=<1-4>] [--screen]
 *   sfaio look <the same>
 *   --do runs in the page first, for example to sign in or to open a menu; when it leads to another page, that page is the one you see.
 *
 *   --scale=3 makes a sharp picture with three times as many pixels; --screen takes the screen alone and not the whole page.
 *
 * It needs Chrome, Edge, Chromium or Brave on this machine ($BROWSER_PATH names another place) and nothing else. The browser starts with an
 * empty profile. Exit 0 = picture written and cleanup complete, 1 = browser or cleanup error, 2 = wrong use or no browser.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const stop = (code, message) => {
  console.error(`look: ${message}`);
  process.exit(code);
};
const usage = 'usage: look.mjs <file.html | http://…> <picture.png> [width] [height] [--do="<JavaScript>"] [--scale=<1-4>] [--screen] (captures up to 12,000 px tall)';
const maxHeight = 12_000;
const maxEntries = 50;
const maxText = 300;

function displayAddress(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:", "file:"].includes(url.protocol)) return url.protocol;
    url.username = url.password = url.search = url.hash = "";
    return url.href.slice(0, maxText);
  } catch {
    return "(invalid address)";
  }
}
function clean(value) {
  return String(value ?? "")
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/(?:https?|file):\/\/[^\s<>"']+/gi, displayAddress)
    .slice(0, maxText);
}

export async function look(args, seconds = 45) {
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    return;
  }
  const positional = [];
  let doing;
  let scale = 1;
  let screen = false;
  for (const arg of args) {
    if (arg.startsWith("--do=")) {
      if (doing !== undefined) stop(2, "--do may be supplied only once");
      doing = arg.slice(5);
    } else if (/^--scale=([1-3](\.\d)?|4)$/.test(arg)) {
      scale = Number(arg.slice(8));
    } else if (arg === "--screen") {
      screen = true;
    } else if (arg.startsWith("-")) {
      stop(2, `unknown option ${clean(arg)}`);
    } else {
      positional.push(arg);
    }
  }
  const [page, picture, width = "390", height = "844", ...more] = positional;
  if (!page || !picture || more.length || ![width, height].every((n) => /^[1-9]\d{1,3}$/.test(n)) || !/\.png$/i.test(picture)) stop(2, usage);
  const [file, ask] = existsSync(page) ? [page, ""] : [page.replace(/[?#].*$/, ""), /[?#].*$/.exec(page)?.[0] ?? ""];
  const address = /^https?:\/\//i.test(page) ? page : file && existsSync(file) ? pathToFileURL(resolve(file)).href + ask : stop(2, `${clean(page)} is not there`);
  if (process.getuid?.() === 0) stop(2, "run look as a non-root user with a browser that supports sandboxing");
  if (typeof WebSocket === "undefined") stop(2, "needs Node.js 22 or newer");

  const inPrograms = (...parts) => [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA].filter(Boolean).map((dir) => join(dir, ...parts));
  const inPath = (name) => (process.env.PATH ?? "").split(process.platform === "win32" ? ";" : ":").map((dir) => join(dir, process.platform === "win32" ? `${name}.exe` : name));
  const browser = [
    process.env.BROWSER_PATH,
    ...inPrograms("Google", "Chrome", "Application", "chrome.exe"),
    ...inPrograms("Microsoft", "Edge", "Application", "msedge.exe"),
    ...inPrograms("BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser", "chrome", "msedge", "brave"].flatMap(inPath),
  ].find((file) => file && existsSync(file));
  if (!browser) stop(2, "found no Chrome, Edge, Chromium or Brave. Name one in BROWSER_PATH, or look at the page with the browser of your own tool");

  let profile, chrome, socket, limit;
  let ending = false;
  const end = (code, message) => {
    if (ending) return;
    ending = true;
    const wrote = code === 0;
    clearTimeout(limit);
    try {
      socket?.close();
    } catch {
      // The browser process is terminated next, even if CDP is already closed.
    }
    if (chrome?.pid) {
      try {
        if (process.platform === "win32") {
          const taskkill = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "taskkill.exe");
          const killed = spawnSync(taskkill, ["/pid", String(chrome.pid), "/t", "/f"], { stdio: "ignore", timeout: 5_000, windowsHide: true });
          // A child can exit while taskkill is walking the tree. In that case also confirm that the browser is gone.
          if (killed.status === 128) process.kill(chrome.pid, 0);
          if (killed.status !== 0) throw Error("taskkill failed");
        } else {
          process.kill(-chrome.pid, "SIGKILL");
        }
      } catch (error) {
        if (error.code !== "ESRCH") {
          console.error(`look: could not terminate the browser process tree (PID ${chrome.pid})`);
          code ||= 1;
        }
      }
    }
    if (profile) {
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      } catch {
        console.error(`look: could not remove the browser profile at ${clean(profile)}`);
        code ||= 1;
      }
    }
    if (!wrote) stop(code, message);
    console.log(message);
    process.exit(code);
  };
  process.once("SIGINT", () => end(130, "interrupted"));
  process.once("SIGTERM", () => end(143, "terminated"));
  limit = setTimeout(() => end(1, `no picture after ${seconds} seconds`), seconds * 1000);

  try {
    profile = mkdtempSync(join(tmpdir(), "look-"));
    const flags = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profile}`];
    chrome = spawn(browser, [...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"], detached: process.platform !== "win32" });
    chrome.once("error", (error) => end(1, `the browser did not start: ${clean(error.message)}`));
    chrome.once("exit", () => end(1, "the browser closed before the picture was written"));
    const socketOf = await new Promise((ok) => {
      let tail = "";
      chrome.stderr.on("data", (part) => {
        tail = (tail + part).slice(-4_096);
        const found = /DevTools listening on (ws:\/\/\S+)\s/.exec(tail);
        if (found) ok(found[1]);
      });
    });
    const tabs = await (await fetch(`http://127.0.0.1:${new URL(socketOf).port}/json`)).json();
    socket = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((ok, no) => ((socket.onopen = ok), (socket.onerror = no)));
    socket.onclose = () => end(1, "the browser stopped answering");
    const waiting = new Map();
    const diagnostics = [];
    const requests = new Map();
    const record = (kind, message) => {
      if (diagnostics.length < maxEntries) diagnostics.push({ kind, message: clean(message) });
    };
    let last = 0;
    let busy = Date.now();
    socket.onmessage = ({ data }) => {
      let message;
      try {
        message = JSON.parse(data);
      } catch {
        return end(1, "the browser sent an answer that cannot be read");
      }
      const { id, result, error, method, params } = message;
      if (id) {
        const answer = waiting.get(id);
        waiting.delete(id);
        if (typeof answer === "function") answer(error, result);
        return;
      }
      if (method?.startsWith("Network.")) busy = Date.now();
      if (method === "Network.requestWillBeSent") {
        if (requests.size === maxEntries && !requests.has(params.requestId)) requests.delete(requests.keys().next().value);
        requests.set(params.requestId, displayAddress(params.request.url));
      }
      if (method === "Runtime.exceptionThrown") record("script errors", params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      if (method === "Runtime.consoleAPICalled" && params.type === "error") record("script errors", params.args.map((a) => a.value ?? a.description ?? "").join(" "));
      if (method === "Network.responseReceived" && params.response.status >= 400) record("did not load", `${params.response.status} ${displayAddress(params.response.url)}`);
      if (method === "Network.loadingFailed" && !params.canceled) record("did not load", `${requests.get(params.requestId) ?? "something"} (${params.errorText})`);
      if (method === "Network.loadingFinished" || method === "Network.loadingFailed") requests.delete(params.requestId);
    };
    const send = (method, params = {}) => new Promise((ok, reject) => {
      const id = ++last;
      waiting.set(id, (error, result) => error ? reject(Error(clean(error.message))) : ok(result));
      socket.send(JSON.stringify({ id, method, params }));
    });
    const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
    /** Everything asked for has come and it is quiet for half a second, or five seconds for a page that never stops loading. */
    const settled = async () => {
      const start = Date.now();
      await pause(500);
      while ((requests.size || Date.now() - busy < 500) && Date.now() - start < 5000) await pause(100);
    };
    const run = async (expression) => {
      const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      return exceptionDetails ? { failed: exceptionDetails.exception?.description?.split("\n")[0] ?? exceptionDetails.text } : { value: result?.value };
    };
    for (const part of ["Page", "Runtime", "Network"]) await send(`${part}.enable`);
    const [w, h] = [Number(width), Number(height)];
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: w < 700 });
    const { errorText } = await send("Page.navigate", { url: address });
    if (errorText) end(1, `${displayAddress(address)} did not open: ${clean(errorText)}`);
    await settled();
    if (doing) {
      // A click that opens another page ends the script on this one: the new page is what the picture is of.
      const { failed } = await run(`(async () => { ${doing} })()`).catch((error) => {
        if (!/navigated|context was destroyed|promise was collected/i.test(error.message)) throw error;
        return {};
      });
      if (failed) end(1, `--do failed: ${clean(failed)}`);
      await settled();
    }
    const tall = (await run("document.documentElement.scrollHeight")).value ?? h;
    for (let y = 0; y < Math.min(tall, maxHeight); y += Math.max(h * 0.8, maxHeight / 100)) {
      await run(`scrollTo(0, ${y})`); // wakes what appears on scrolling
      await pause(100);
    }
    await run("scrollTo(0, 0)");
    await pause(600);
    const { cssContentSize: size } = await send("Page.getLayoutMetrics");
    const shown = screen ? h : Math.min(Math.ceil(size.height), Math.floor(maxHeight / scale));
    // A right-to-left page starts at its right end: what is too wide hangs out on the left.
    const rtl = (await run("getComputedStyle(document.body ?? document.documentElement).direction")).value === "rtl";
    const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: true, clip: { x: rtl ? Math.max(0, size.width - w) : 0, y: 0, width: w, height: shown, scale: 1 } });
    if (!data) end(1, "the browser gave no picture");
    writeFileSync(picture, Buffer.from(data, "base64"));
    const list = (kind) => {
      const found = new Set(diagnostics.filter((entry) => entry.kind === kind).map((entry) => entry.message));
      return found.size ? [`  ${kind}: ${[...found].slice(0, 5).join(" · ")}`] : [];
    };
    end(0, [
      `look: written ${clean(picture)} (${w} × ${shown}${scale > 1 ? `, ${Math.round(w * scale)} × ${Math.round(shown * scale)} pixels` : ""}${!screen && shown < size.height ? ` of ${Math.ceil(size.height)}` : ""}), ${displayAddress((await run("location.href")).value)}`,
      ...(size.width > w + 1 ? [`  WIDER than the screen: the page is ${Math.ceil(size.width)} wide and scrolls sideways`] : []),
      ...list("script errors"),
      ...list("did not load"),
      "  Open the picture and look at it.",
    ].join("\n"));
  } catch (e) {
    end(1, clean(e?.message ?? "the browser stopped answering"));
  }
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) await look(process.argv.slice(2));
