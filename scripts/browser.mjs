/**
 * A browser for the commands that look at pages (look.mjs, trial.mjs): it finds the one of this machine, starts it with an empty profile,
 * speaks to it over its own protocol, and always ends it and removes the profile. No dependency.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const maxEntries = 50;
const maxText = 300;

export const stopper = (name) => (code, message) => {
  console.error(`${name}: ${message}`);
  process.exit(code);
};

export function displayAddress(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:", "file:"].includes(url.protocol)) return url.protocol;
    url.username = url.password = url.search = url.hash = "";
    return url.href.slice(0, maxText);
  } catch {
    return "(invalid address)";
  }
}
export function clean(value) {
  return String(value ?? "")
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/(?:https?|file):\/\/[^\s<>"']+/gi, displayAddress)
    .slice(0, maxText);
}

/** fill() finds a field by its label, name or placeholder, press() a button or link by its words: as a person does, not by a selector. */
const byHand = `
  const same = (a, b) => String(a ?? "").trim().toLowerCase().includes(String(b).toLowerCase());
  const seen = (all) => [...all].filter((e) => e.checkVisibility?.() ?? true);
  // The shortest text that holds the words wins; between equals a button comes before a link.
  const nearest = (all, words, text) => all.map((e) => ({ e, size: Math.min(...text(e).filter((t) => same(t, words)).map((t) => t.trim().length)) })).filter(({ size }) => size < Infinity).sort((a, b) => a.size - b.size || (a.e.tagName === "A") - (b.e.tagName === "A"))[0]?.e;
  const fill = (words, value) => {
    const field = nearest(seen(document.querySelectorAll("input:not([type=hidden]),textarea,select")), words, (e) => [...(e.labels ?? [])].map((l) => l.innerText).concat(e.getAttribute("aria-label") ?? "", e.name, e.id, e.placeholder ?? ""));
    if (!field) throw Error("no field " + words);
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, value);
    for (const kind of ["input", "change"]) field.dispatchEvent(new Event(kind, { bubbles: true }));
  };
  const press = (words) => {
    const target = nearest(seen(document.querySelectorAll("button,a,[role=button],input[type=submit]")), words, (e) => [e.innerText ?? "", e.value ?? "", e.getAttribute("aria-label") ?? ""]);
    if (!target) throw Error("no button or link " + words);
    target.click();
  };
`;

/**
 * Starts the browser. `end(code, message)` closes it and ends the program; `late` says what is missing when the time is over.
 * `quiet` is how many milliseconds without a request mean that a page is ready. `page()` is the first tab; `page(true)` is a tab of another person, who shares no cookie with anybody.
 */
export async function openBrowser(name, seconds, late, quiet = 500) {
  const stop = stopper(name);
  if (process.getuid?.() === 0) stop(2, `run ${name} as a non-root user with a browser that supports sandboxing`);
  if (typeof WebSocket === "undefined") stop(2, "needs Node.js 22 or newer");

  const inPrograms = (...parts) => [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA].filter(Boolean).map((dir) => join(dir, ...parts));
  const inPath = (program) => (process.env.PATH ?? "").split(process.platform === "win32" ? ";" : ":").map((dir) => join(dir, process.platform === "win32" ? `${program}.exe` : program));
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

  let profile, chrome, limit;
  const sockets = new Set();
  let ending = false;
  const end = (code, message) => {
    if (ending) return;
    ending = true;
    const wrote = code === 0;
    clearTimeout(limit);
    for (const socket of sockets) {
      try {
        socket.close();
      } catch {
        // The browser process is terminated next, even if CDP is already closed.
      }
    }
    if (chrome?.pid) {
      try {
        if (process.platform === "win32") {
          const taskkill = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "taskkill.exe");
          // A child can exit while taskkill is walking the tree, which it reports as a failure. What counts is that the browser is gone.
          for (let tries = 1; spawnSync(taskkill, ["/pid", String(chrome.pid), "/t", "/f"], { stdio: "ignore", timeout: 20_000, windowsHide: true }).status !== 0; tries++) {
            process.kill(chrome.pid, 0);
            if (tries === 3) throw Error("taskkill failed");
          }
        } else {
          process.kill(-chrome.pid, "SIGKILL");
        }
      } catch (error) {
        if (error.code !== "ESRCH") {
          console.error(`${name}: could not terminate the browser process tree (PID ${chrome.pid})`);
          code ||= 1;
        }
      }
    }
    if (profile) {
      try {
        // A busy Windows needs up to half a minute to end a process that was killed, and until then it keeps the files. Killing it again does not help.
        const most = chrome?.pid ? 120 : 1;
        for (let tries = 1; ; tries++) {
          try {
            rmSync(profile, { recursive: true, force: true });
            break;
          } catch (error) {
            if (tries === most) throw error;
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
          }
        }
      } catch (error) {
        console.error(`${name}: could not remove the browser profile at ${clean(profile)} (${clean(error.message)})`);
        code ||= 1;
      }
    }
    if (!wrote) stop(code, message);
    console.log(message);
    process.exit(code);
  };
  process.once("SIGINT", () => end(130, "interrupted"));
  process.once("SIGTERM", () => end(143, "terminated"));
  limit = setTimeout(() => end(1, `${late} after ${seconds} seconds`), seconds * 1000);

  try {
    profile = mkdtempSync(join(tmpdir(), `${name}-`));
    const flags = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profile}`];
    chrome = spawn(browser, [...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"], detached: process.platform !== "win32" });
    chrome.once("error", (error) => end(1, `the browser did not start: ${clean(error.message)}`));
    chrome.once("exit", () => end(1, "the browser closed before the work was done"));
    const socketOf = await new Promise((ok) => {
      let tail = "";
      chrome.stderr.on("data", (part) => {
        tail = (tail + part).slice(-4_096);
        const found = /DevTools listening on (ws:\/\/\S+)\s/.exec(tail);
        if (found) ok(found[1]);
      });
    });
    const { port } = new URL(socketOf);
    /** One tab, or with the browser's own address the browser itself. */
    const connect = async (url, browserItself = false) => {
      const socket = new WebSocket(url);
      sockets.add(socket);
      await new Promise((ok, no) => ((socket.onopen = ok), (socket.onerror = no)));
      socket.onclose = () => end(1, "the browser stopped answering");
      const waiting = new Map();
      const diagnostics = [];
      const answers = [];
      const sent = [];
      const requests = new Map();
      const record = (kind, message, id, type) => {
        if (diagnostics.length < maxEntries) diagnostics.push({ kind, message: clean(message), id, type });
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
        if (/^(Network|Page\.frame)/.test(method)) busy = Date.now();
        if (method === "Page.javascriptDialogOpening") send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {}); // else the page waits for ever
        if (method === "Network.requestWillBeSent") {
          if (params.request.hasPostData && sent.length < maxEntries) sent.push({ ...params.request, id: params.requestId, body: params.request.postData ?? send("Network.getRequestPostData", { requestId: params.requestId }).then((r) => r.postData, () => "") });
          if (params.type === "Document" && params.requestId === params.loaderId) requests.clear(); // a new page: what the old one was still waiting for never reports its end
          if (requests.size === maxEntries && !requests.has(params.requestId)) requests.delete(requests.keys().next().value);
          requests.set(params.requestId, displayAddress(params.request.url));
        }
        if (method === "Network.responseReceived" && answers.length < 2_000) answers.push({ kind: params.type, status: params.response.status, url: params.response.url, id: params.requestId });
        if (method === "Runtime.exceptionThrown") record("script errors", params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
        if (method === "Runtime.consoleAPICalled" && params.type === "error") record("script errors", params.args.map((a) => a.value ?? a.description ?? "").join(" "));
        if (method === "Network.responseReceived" && params.response.status >= 400) record("did not load", `${params.response.status} ${displayAddress(params.response.url)}`);
        if (method === "Network.loadingFailed" && !params.canceled) record("did not load", `${requests.get(params.requestId) ?? "something"} (${params.errorText})`, params.requestId, params.type);
        if (method === "Network.loadingFinished" || method === "Network.loadingFailed") requests.delete(params.requestId);
      };
      const send = (method, params = {}) => new Promise((ok, reject) => {
        const id = ++last;
        waiting.set(id, (error, result) => error ? reject(Error(clean(error.message))) : ok(result));
        socket.send(JSON.stringify({ id, method, params }));
      });
      const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
      /** Everything asked for has come and it is quiet for a moment, or five seconds for a page that never stops loading. */
      const settled = async () => {
        const start = Date.now();
        await pause(quiet);
        for (let ready = false; !ready && Date.now() - start < 5000; ) {
          while ((requests.size || Date.now() - busy < quiet) && Date.now() - start < 5000) await pause(50);
          // On a slow machine the last click may not have been carried out yet. The page answers only after it.
          const asked = busy;
          ready = (await run(`new Promise((ok) => setTimeout(() => ok(document.readyState === "complete")))`).catch(() => ({}))).value && asked === busy;
        }
      };
      const run = async (expression) => {
        const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
        return exceptionDetails ? { failed: exceptionDetails.exception?.description?.split("\n")[0] ?? exceptionDetails.text } : { value: result?.value };
      };
      /** Calls a function in the page. What it is given stays a value and never becomes code. */
      const call = async (code, ...values) => {
        const { result } = await send("Runtime.evaluate", { expression: "globalThis" });
        await send("Runtime.callFunctionOn", { objectId: result.objectId, functionDeclaration: code, arguments: values.map((value) => ({ value })), awaitPromise: true });
      };
      /** Runs what the user of the command wrote. It may use fill("Email", "anna@example.com") and press("Sign in"). */
      const act = async (script) => {
        // A click that opens another page ends the script on this one: what follows is about the new page.
        const { failed } = await run(`(async () => { ${byHand} ${script} })()`).catch((error) => {
          if (!/navigated|context was destroyed|promise was collected/i.test(error.message)) throw error;
          return {};
        });
        await settled();
        return failed && clean(failed);
      };
      if (browserItself) return { send };
      for (const part of ["Page", "Runtime", "Network"]) await send(`${part}.enable`);
      return { send, run, call, act, pause, settled, diagnostics, answers, sent };
    };
    let whole;
    const page = async (alone = false) => {
      if (!alone) return connect((await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((tab) => tab.type === "page").webSocketDebuggerUrl);
      whole ??= await connect(socketOf, true);
      const { browserContextId } = await whole.send("Target.createBrowserContext");
      const { targetId } = await whole.send("Target.createTarget", { url: "about:blank", browserContextId });
      return connect(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
    };
    return { end, page };
  } catch (error) {
    end(1, clean(error?.message ?? "the browser stopped answering"));
  }
}
