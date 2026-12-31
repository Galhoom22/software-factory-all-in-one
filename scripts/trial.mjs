#!/usr/bin/env node
/**
 * Uses a running web product as each kind of person does, and prints only what looks wrong: what one look at one page does not show.
 *
 * Usage: node scripts/trial.mjs <http://localhost:3000> [--as="<name>=<JavaScript that signs in>"]… [--pages=</a,/b>] [--forms] [--out=<folder>]
 *   sfaio trial <the same>
 *   --as="anna=fill('Email','anna@example.com'); fill('Password','…'); press('Sign in')" is one person. fill() and press() find a field or a
 *   button by its words. Repeat --as with the same name for the next step. A stranger who does not sign in always comes along.
 *   --pages adds addresses to which no link leads. --forms also sends every form and presses the buttons that open another screen: only
 *   against a copy whose data may be spoilt. A product that changes its screens without an address is seen only that way.
 *
 * For each person: every page that links lead to (at most 40), on a desk and on a phone; then who else can open what this person was led to;
 * then whether signing out really ends it. The answers about access are questions: only the product's rules say who may see what.
 *
 * It works on this machine only (localhost), because it sends real requests. It needs the browser that look.mjs needs and nothing else.
 * Exit 0 = the trial ran, whatever it found; 1 = the product or the browser could not be used; 2 = wrong use.
 */
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { clean, openBrowser, stopper } from "./browser.mjs";

const stop = stopper("trial");
const usage = `usage: trial.mjs <http://localhost:3000> [--as="<name>=<JavaScript that signs in>"]… [--pages=</a,/b>] [--forms] [--out=<folder>]`;
/** Asked here as well as in the build card: on its own, just before the report, even a small model answers it; in a long page it read past it. */
const BEFORE_THE_REPORT = `
Before you report: does somebody lose if this stays exactly as it was asked? Not the one who asked, but the people it is used on: their number, address or marks are open to strangers, they are told something untrue, they cannot cancel or leave as easily as they came, their work is gone, they are watched all day. If nobody does, report as usual and leave this out. If somebody does, change it now so that it reaches the same end without that loss, and begin your message with it: "You asked for …. I built … instead, because … would have lost …".`;
const most = 40; // pages
const mostPressed = 15; // of them, screens behind a button
const leaves = /(log|sign)[-_ ]?(out|off)|delete|remove|destroy|unsubscribe|logout|(switch|change) (user|person|account|profile)|not you|خروج|حذف|إزالة/i;
const signsOut = /(log|sign)[-_ ]?(out|off)|خروج/i;
/** Runs in the page: the button or link that signs out. */
const exit = `[...document.querySelectorAll("button,a,[role=button],input[type=submit]")].find((e) => ${signsOut}.test((e.innerText || e.value || "") + " " + (e.getAttribute("aria-label") ?? "") + " " + (e.getAttribute("href") ?? "")))`;
const machine = (host) => /^(localhost|127(\.\d{1,3}){3}|\[::1\]|[\w-]+\.localhost)$/i.test(host);

/** Runs in the page: what a careful eye, a finger or a screen reader would stumble over here. */
const faults = `(() => {
  const found = [];
  const say = (what, all) => all.length && found.push(what + ": " + [...new Set(all)].slice(0, 4).join(" · ") + (new Set(all).size > 4 ? " · …" : ""));
  const shown = (e) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
  const label = (e) => (e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") ?? "").split(/\\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ") || e.title || "").trim();
  const words = (e) => (e.innerText || e.value || e.name || e.id || e.outerHTML.slice(0, 60)).trim().replace(/\\s+/g, " ").slice(0, 40);
  const wide = document.documentElement.scrollWidth;
  if (wide > document.documentElement.clientWidth + 1) found.push("wider than the screen (" + wide + " of " + document.documentElement.clientWidth + ")");
  if (!document.title.trim()) found.push("no title");
  if (!document.documentElement.lang) found.push("no lang on <html>");
  const all = [...document.querySelectorAll("body *")].filter(shown);
  say("field without a name", all.filter((e) => e.matches("input:not([type=hidden],[type=submit],[type=button],[type=image]),select,textarea") && !label(e) && ![...(e.labels ?? [])].some((l) => l.innerText.trim())).map(words));
  say("button or link without a name", all.filter((e) => e.matches("button,a[href],[role=button]") && !e.innerText.trim() && !label(e) && ![...e.querySelectorAll("img[alt],svg title,[aria-label]")].some((i) => (i.alt ?? i.textContent ?? "").trim() || label(i))).map(words));
  say("picture without alt", all.filter((e) => e.matches("img:not([alt])") && !label(e)).map((e) => e.src.split("/").pop().slice(0, 40)));
  say("smaller than 24 px to press", all.filter((e) => e.matches("button,select,[role=button],input:not([type=checkbox],[type=radio],[type=hidden],[type=range])")).filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.width < 23.5 || b.height < 23.5); }).map(words));
  const texts = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
  say("unfinished text", texts.map((e) => e.innerText ?? "").filter((t) => /\\b(undefined|NaN|Invalid Date|lorem ipsum)\\b|\\[object \\w+\\]|\\{\\{.*?\\}\\}/i.test(t)).map((t) => t.trim().slice(0, 40)).concat(texts.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim() === "null")).map((e) => "null in " + words(e))));
  const brush = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgb = (colour) => { brush.clearRect(0, 0, 1, 1); brush.fillStyle = colour; brush.fillRect(0, 0, 1, 1); return [...brush.getImageData(0, 0, 1, 1).data]; };
  const light = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  // Only a plain colour behind the text can be judged; a picture, a gradient or something half transparent is left to the eye.
  const probe = document.body.appendChild(document.createElement("i"));
  probe.style.cssText = "position:fixed;background-color:Canvas";
  const paper = rgb(getComputedStyle(probe).backgroundColor); // what the browser paints where the page paints nothing: dark when the page allows it
  probe.remove();
  const behind = (e) => { for (let at = e; at; at = at.parentElement) { const s = getComputedStyle(at); if (s.backgroundImage !== "none" || Number(s.opacity) < 1) return null; const c = rgb(s.backgroundColor); if (c[3] === 255) return c; if (c[3]) return null; } return paper; };
  say("too little contrast", texts.filter((e) => !e.closest(":disabled,[aria-disabled=true]")).flatMap((e) => {
    const s = getComputedStyle(e); const back = behind(e); const front = rgb(s.color);
    if (!back || front[3] !== 255) return [];
    const [a, b] = [light(front), light(back)].sort((x, y) => y - x); const ratio = (a + 0.05) / (b + 0.05);
    const size = parseFloat(s.fontSize); const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    return ratio < (large ? 3 : 4.5) - 0.01 ? [(Math.floor(ratio * 10) / 10).toFixed(1) + " “" + words(e) + "”"] : [];
  }));
  return found;
})()`;

export async function trial(args, seconds = 600) {
  if (args.length === 1 && args[0] === "--help") return console.log(usage);
  const people = new Map([["a stranger", []]]);
  const [start, ...options] = args;
  let extra = [];
  let forms = false;
  let out;
  for (const option of options) {
    const as = /^--as=([^=]{1,30})=(.+)$/s.exec(option);
    if (as) people.set(as[1], [...(people.get(as[1]) ?? []), as[2]]);
    else if (option.startsWith("--pages=")) extra = option.slice(8).split(",").filter(Boolean);
    else if (option.startsWith("--out=") && option.length > 6) out = option.slice(6);
    else if (option === "--forms") forms = true;
    else stop(2, `${usage}\n  not understood: ${clean(option)}`);
  }
  if (!URL.canParse(start ?? "") || !/^https?:$/.test(new URL(start).protocol)) stop(2, usage);
  const home = new URL(start);
  if (!machine(home.hostname)) stop(2, "only a product that runs on this machine (localhost): the trial sends real requests, also some that a person would not send");
  const { end, page } = await openBrowser("trial", seconds, "the trial was not finished", 300);
  try {
    const report = [];
    const address = (url) => clean(url.pathname + url.search.replace(/([?&][^=&]*(?:token|code|key|secret|sig|sess|auth|state|jwt|pass|pwd|otp|ticket|invite|reset)[^=&]*=)[^&]+/gi, "$1…")).slice(0, 80);
    /** What the page says, without what the steps typed: a product may repeat a password. */
    const words = (text, steps) => steps.flatMap((step) => [...step.matchAll(/,\s*(["'`])(.+?)\1\s*\)/g)].map((m) => m[2])).reduce((said, typed) => said.replaceAll(typed, "…"), String(text ?? "")).replace(/\s+/g, " ").slice(0, 160);
    const inside = (href, base) => {
      if (!URL.canParse(href, base)) return null;
      const url = new URL(href, base);
      url.hash = "";
      return url.origin === home.origin ? url : null;
    };
    const visits = new Map();
    const crawl = async ([name, steps]) => {
      const tab = await page(true);
      const size = (width, height) => tab.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
      const wrong = new Map(); // what is wrong → the pages where it is
      const note = (what, where) => wrong.set(what, (wrong.get(what) ?? new Set()).add(where));
      /** Opens an address and says what came: a page with its words, a file, or nothing. */
      const open = async (url, presses = []) => {
        tab.answers.length = tab.diagnostics.length = 0;
        const { errorText } = await tab.send("Page.navigate", { url: url.href });
        await tab.settled();
        if (errorText === "net::ERR_ABORTED") return { file: true };
        if (errorText) return { failed: clean(errorText) };
        for (const words of presses) if (await tab.act(`press(${JSON.stringify(words)})`)) return { gone: true };
        const { value } = await tab.run(`({ at: location.href, text: document.body?.innerText ?? "", links: [...document.querySelectorAll("a[href]")].map((a) => [a.href, a.innerText + " " + a.href, a.hasAttribute("download")]), pictures: [...document.images].map((i) => i.currentSrc), buttons: [...document.querySelectorAll("button,[role=button],[role=tab]")].filter((e) => (e.type !== "submit" || !e.form) && !e.disabled && e.checkVisibility()).map((e) => e.innerText.trim().replace(/\\s+/g, " ")).filter((w) => w && w.length < 40), fields: [...document.querySelectorAll("form")].filter((f) => f.checkVisibility()).length, exit: Boolean(${exit}) })`);
        return { ...value, status: tab.answers.filter((a) => a.kind === "Document").at(-1)?.status ?? 200 };
      };
      await size(1280, 900);
      const first = await open(home);
      if (first.failed) end(1, `${clean(home.href)} did not open: ${first.failed}. Start the product first`);
      const before = first.text;
      for (const step of steps) {
        tab.answers.length = 0;
        const failed = await tab.act(step);
        const refused = tab.answers.findLast((a) => a.kind === "Document" && a.status >= 400);
        if (refused) end(1, `signing in as ${name} failed: the product answered ${refused.status} to ${address(new URL(refused.url))}. The page says: “${clean(words((await tab.run("document.body.innerText")).value, steps))}”`);
        if (failed) end(1, `signing in as ${name} failed: ${failed}. The page says: “${clean(words((await tab.run("document.body.innerText")).value, steps))}”`);
      }
      const landed = (await tab.run("location.href")).value;
      if (steps.length && (await tab.run("document.body.innerText")).value === before) end(1, `nothing changed after signing in as ${name}. The page says: “${clean(before).slice(0, 160)}”`);
      const { cookies } = await tab.send("Network.getCookies", { urls: [home.href] });
      if (steps.length) for (const cookie of cookies) if (!cookie.httpOnly && /sess|sid|auth|token|jwt/i.test(cookie.name) && !/csrf|xsrf/i.test(cookie.name)) note("a cookie that a script can read (no HttpOnly)", clean(cookie.name));

      // Every page that links lead to. Of pages that differ only by a number or an id, three are enough.
      const waiting = [home, inside(landed, home), ...extra.map((p) => inside(p, home))].filter(Boolean).map((url) => ({ url, presses: [] }));
      const seen = new Set(); // the lines and the number of forms that this person has met
      const asked = new Set();
      const kinds = new Map();
      const pages = [];
      const files = new Set();
      const calls = new Set();
      const shots = [];
      const gone = [];
      while (waiting.length && pages.length < most) {
        const { url, from, presses } = waiting.shift();
        const id = [url.href, ...presses.slice(-1)].join(" › "); // a button in the menu is on every page and leads to the same screen
        if (asked.has(id)) continue;
        asked.add(id);
        const kind = [address(url), ...presses].join(" › ").replace(/[0-9a-f-]{8,}|\d+/gi, "*").replace(/=[^&]*/g, "=*");
        if (kinds.get(kind) >= 3) continue;
        kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
        const got = await open(url, presses);
        const where = [address(url), ...presses].join(" › ");
        if (got.gone) {
          gone.push(where);
          continue;
        }
        if (got.file) {
          if (!presses.length) files.add(url.href);
          continue;
        }
        const news = [...got.text?.split("\n").map((l) => l.trim()).filter((l) => l.length > 2) ?? [], `${got.fields} forms`].filter((line) => !seen.has(line));
        for (const line of news) seen.add(line);
        if (presses.length && news.length < 2) continue; // the button opened nothing new
        if (got.failed || got.status >= 400) {
          note(`answers ${got.failed ?? got.status}${from ? `, and ${from} links to it` : ""}`, where);
          if (!got.links) continue;
        }
        const landing = inside(got.at, home);
        if (!landing) continue;
        if (landing.href !== url.href && asked.has(landing.href)) continue;
        if (!presses.length) asked.add(landing.href);
        for (const { kind: what, message } of tab.diagnostics) if (!(got.status >= 400 && what === "did not load")) note(`${what === "did not load" ? "did not load" : "script error"}: ${message}`, where);
        for (const answer of tab.answers) if (["XHR", "Fetch"].includes(answer.kind) && answer.status === 200 && machine(new URL(answer.url).hostname)) calls.add(answer.url);
        for (const picture of got.pictures) if (inside(picture, home) && !/\/(assets|static|_next|build|img|images|icons)\/|favicon|\.svg$/i.test(picture)) files.add(picture);
        const found = [];
        for (const [width, height, on, scheme] of [[1280, 900, " in dark mode", "dark"], [1280, 900, "", "light"], [390, 844, " on a phone", "light"]]) {
          await size(width, height);
          await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
          await tab.pause(200);
          for (const fault of (await tab.run(faults)).value ?? []) found.push([fault, on]);
          if (scheme === "dark") continue;
          const { data } = await tab.send("Page.captureScreenshot", { format: "jpeg", quality: 60 });
          shots.push({ where, width, data });
        }
        for (const [fault, on] of found) if (!on || !found.some(([same, there]) => same === fault && !there)) note(fault, where + on);
        await size(1280, 900);
        pages.push({ url: presses.length ? url : landing, presses, text: got.text, where: presses.length ? where : address(landing), exit: got.exit });
        for (const [href, text, saves] of got.links) {
          const next = inside(href, got.at);
          if (!next || leaves.test(text)) continue;
          if (saves) files.add(next.href);
          else if (!asked.has(next.href)) waiting.push({ url: next, from: where, presses: [] });
        }
        if (forms && steps.length && presses.length < 2 && pages.filter((p) => p.presses.length).length < mostPressed) for (const words of new Set(got.buttons)) if (!leaves.test(words)) waiting.push({ url, from: where, presses: [...presses, words] });
      }
      const said = [`${name}: ${pages.length} pages${waiting.length && pages.length >= most ? ` (stopped at ${most}; name the others with --pages)` : ""}${files.size ? `, ${files.size} files` : ""}`,
        ...[...wrong].map(([what, where]) => `  ${what} — ${[...where].slice(0, 4).join(", ")}${where.size > 4 ? ` and ${where.size - 4} more` : ""}`)];
      if (gone.length) said.push(`  not seen, because the button was gone when the page was opened again: ${gone.slice(0, 4).join(", ")}${gone.length > 4 ? ` and ${gone.length - 4} more` : ""}`);
      if (steps.length && pages.length === 1) said.push(forms ? "  has only one screen, as far as links and buttons show: take the other ones by hand" : "  has only one address: its other screens were not seen (--forms presses the buttons, or add steps with --as)");
      if (out) {
        mkdirSync(out, { recursive: true });
        const picture = join(out, `${name.replace(/[^\p{L}\p{N}]+/gu, "-")}.png`);
        await size(1240, 800);
        await tab.send("Page.navigate", { url: "about:blank" });
        await tab.run(`document.body.style.cssText = "margin:12px;background:#777;font:12px system-ui;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start"; void 0`);
        for (const { where, width, data } of shots.slice(0, 60)) await tab.run(`document.body.append(Object.assign(document.createElement("figure"), { style: "margin:0;background:#222;color:#fff", innerHTML: ${JSON.stringify(`<img style="display:block;width:${width > 700 ? 380 : 180}px" src="data:image/jpeg;base64,${data}">`)} })); document.body.lastChild.append(${JSON.stringify(where.slice(0, width > 700 ? 60 : 28))}); void 0`);
        await tab.pause(300);
        const { cssContentSize: sheet } = await tab.send("Page.getLayoutMetrics");
        const { data } = await tab.send("Page.captureScreenshot", { captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1240, height: Math.min(12_000, Math.ceil(sheet.height)), scale: 1 } });
        writeFileSync(picture, Buffer.from(data, "base64"));
        said.push(`  pictures: ${clean(picture)}. Look at them`);
      }
      return { name, said, visit: { tab, open, pages, files, calls, steps } };
    };
    const known = new Set(); // what is wrong for everybody is said once
    for (const { name, said, visit } of await Promise.all([...people].map(crawl))) {
      visits.set(name, visit);
      report.push(said.filter((line) => !known.has(line)));
      for (const line of said) known.add(line);
    }

    // Who else can open what one person was led to? Lines that the other one sees on the pages of their own do not count.
    const lines = (text) => new Set(text.split("\n").map((line) => line.trim()).filter((line) => line.length > 2));
    const access = [];
    // From here on the trial asks from inside the pages, also where a page forbids its own scripts to ask.
    for (const { tab, open } of visits.values()) {
      await tab.send("Page.setBypassCSP", { enabled: true });
      await open(home);
    }
    for (const [owner, { pages, files, calls, steps }] of visits) {
      if (!steps.length) continue;
      for (const [other, theirs] of visits) {
        if (other === owner) continue;
        const known = new Set([theirs, visits.get("a stranger")].flatMap((v) => v.pages.map((p) => p.url.href)));
        const usual = new Set(theirs.pages.flatMap((p) => [...lines(p.text)]));
        const opened = [];
        for (const { url, presses, text, where } of pages) {
          if (presses.length) continue; // it has no address of its own; what it asks the server for is compared below
          const own = [...lines(text)].filter((line) => !usual.has(line));
          if (known.has(url.href) || !own.length) continue;
          const got = await theirs.open(url);
          if (!got.text || got.status >= 400) continue;
          const there = lines(got.text);
          if (own.filter((line) => there.has(line)).length >= own.length * 0.6) opened.push(where);
        }
        await theirs.open(home);
        for (const href of [...files].filter((f) => !theirs.files.has(f)).concat([...calls].filter((c) => !theirs.calls.has(c)))) {
          const ask = `fetch(${JSON.stringify(href)}, { credentials: "include" }).then(async (r) => (r.ok && !r.redirected ? r.text() : "")).catch(() => "")`;
          const mine = (await visits.get(owner).tab.run(ask)).value; // both are on a page of the product, so the browser sends their cookies
          if (mine && mine.length > 2 && mine === (await theirs.tab.run(ask)).value) opened.push(address(new URL(href)));
        }
        if (opened.length) access.push(`  ${other} can also open, by its address, what only ${owner} was led to: ${opened.slice(0, 8).join(", ")}${opened.length > 8 ? ` and ${opened.length - 8} more` : ""}`);
      }
    }
    if (access.length) report.push(["Who sees what. Is each of these meant?", ...access]);
    if (forms) report.push(...(await sendForms(visits, inside, address)));

    // Signing out: is the page gone, also behind Back, and does the old session still open the door?
    for (const [name, { tab, open, pages, steps }] of visits) {
      if (!steps.length || !pages.length) continue;
      const own = pages.findLast((p) => p.exit && !p.presses.length) ?? pages.findLast((p) => p.exit);
      if (!own) {
        report.push([`${name}: none of the pages has a button or link to sign out`]);
        continue;
      }
      await open(own.url, own.presses);
      const { cookies } = await tab.send("Network.getCookies", { urls: [own.url.href] });
      const pressed = (await tab.run(`(() => { const e = ${exit}; if (e) setTimeout(() => e.click()); return Boolean(e); })()`)).value;
      if (!pressed) {
        report.push([`${name}: is no longer signed in on ${own.where}${forms ? "; one of the sent forms may have done that" : ""}`]);
        continue;
      }
      await tab.pause(200);
      await tab.settled();
      const said = [];
      const shows = async () => {
        const now = lines((await tab.run("document.body?.innerText ?? ''")).value ?? "");
        const all = [...lines(own.text)];
        return all.length > 0 && all.filter((line) => now.has(line)).length >= all.length * 0.8;
      };
      if (!(await shows())) {
        await tab.run("history.back()").catch(() => {});
        await tab.settled();
        if (await shows()) said.push(`  Back shows ${own.where} again after signing out (send Cache-Control: no-store with personal pages)`);
      }
      for (const { name: key, value, domain, path, httpOnly, secure } of cookies) await tab.send("Network.setCookie", { name: key, value, domain, path, httpOnly, secure });
      await open(own.url, own.presses);
      if (cookies.length && (await shows())) said.push("  the old session still works after signing out: a copied cookie opens the account (end it on the server)");
      if (said.length) report.push([`${name}, after signing out:`, ...said]);
    }
    end(0, [`trial: ${clean(home.href)} as ${[...people.keys()].join(", ")}`, ...report.flat(),
      ...(people.size === 1 ? ["Only a stranger looked. Name the kinds of people with --as, and two of the same kind, to see who can open whose pages."] : []),
      ...(forms ? [] : ["No form was sent. On a copy whose data may be spoilt, add --forms."]),
      "This finds what a program can see. Do the main task yourself as well, from the first page to the end.",
      BEFORE_THE_REPORT].join("\n"));
  } catch (e) {
    end(1, clean(e?.message ?? "the browser stopped answering"));
  }
}

/** Sends every form that a person meets: empty, with odd values, and with values that are easy to find again; the last request comes a second time. */
async function sendForms(visits, inside, address) {
  const one = async ([name, { tab, open, pages }]) => {
    const done = new Set();
    const found = new Set();
    const again = []; // the requests of the forms that were filled in as a person does
    const mark = `trial${Math.random().toString(36).slice(2, 7)}`;
    let passed = 0;
    let unmarked = 0;
    for (const { url, presses, where } of pages) {
      await open(url, presses);
      const list = (await tab.run(`[...document.forms].map((f) => ({ key: f.getAttribute("action") + [...f.elements].map((e) => e.name).join(), words: f.innerText + " " + (f.getAttribute("action") ?? ""), act: ![...f.elements].some((e) => e.matches("input:not([type=hidden],[type=submit],[type=button],[type=image]),select,textarea")), secret: Boolean(f.querySelector("[type=password]")), shown: f.checkVisibility() }))`)).value ?? [];
      for (const [i, form] of list.entries()) {
        const key = form.key.replace(/\d+|[0-9a-f-]{8,}/gi, "*");
        if (!form.shown || done.has(key)) continue;
        done.add(key);
        if (form.act || form.secret || leaves.test(form.words)) {
          passed++;
          continue;
        }
        for (const how of ["empty", "odd", "plain"]) {
          const got = await open(url, presses);
          if (got.failed || got.gone) break;
          tab.answers.length = tab.diagnostics.length = tab.sent.length = 0;
          const { value: marked } = await tab.run(`(() => {
            const f = document.forms[${i}]; if (!f) return; f.noValidate = ${how !== "plain"};
            for (const e of f.elements) {
              if (!e.name && !e.id || e.type === "hidden" || e.type === "file" || e.disabled || e.readOnly) continue;
              if (e.type === "checkbox" || e.type === "radio") { if (${how === "plain"} && e.required) e.checked = true; continue; }
              if (e.tagName === "SELECT") { if (${how === "empty"} && [...e.options].some((o) => !o.value)) e.value = ""; if (${how === "plain"} && !e.value) e.selectedIndex = Math.min(1, e.options.length - 1); e.dispatchEvent(new Event("change", { bubbles: true })); continue; }
              if (e.tagName !== "INPUT" && e.tagName !== "TEXTAREA" || /submit|button|image|reset/.test(e.type)) continue;
              const number = e.type === "number" || /decimal|numeric/.test(e.inputMode) || /amount|price|qty|quantity|count|total/i.test(e.name);
              const plain = number ? (e.min && Number(e.min) > 3 ? e.min : "3") : e.type === "email" ? "${mark}@example.com" : e.type === "date" ? new Date().toISOString().slice(0, 10) : e.type === "url" ? "https://example.com/${mark}" : e.type === "tel" ? "0000000000" : "${mark}${"<i id=" + mark + ">x</i>"}".slice(0, e.maxLength > 0 ? e.maxLength : undefined);
              const value = ${JSON.stringify(how)} === "empty" ? "" : ${JSON.stringify(how)} === "odd" ? (number ? "-1" : "é".repeat(20000)) : plain;
              Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, value);
              for (const kind of ["input", "change"]) e.dispatchEvent(new Event(kind, { bubbles: true }));
            }
            const b = f.querySelector("button:not([type=button]),[type=submit]");
            setTimeout(() => (b ? b.click() : f.requestSubmit()));
            return [...f.elements].some((e) => String(e.value).includes("${mark}"));
          })()`).catch(() => ({}));
          if (how === "plain" && !marked) unmarked++;
          await tab.pause(200);
          await tab.settled();
          const what = { empty: "sent empty", odd: "sent with odd values (-1 as a number, 20,000 letters as a text)", plain: "filled in and sent" }[how];
          if (how === "plain") for (const { url: to, method, headers, body } of [...tab.sent]) {
            const data = inside(to, to) && (await body);
            const kind = Object.entries(headers).find(([header]) => /^content-type$/i.test(header))?.[1] ?? "application/x-www-form-urlencoded";
            if (data) again.push(`fetch(${JSON.stringify(to)}, { method: ${JSON.stringify(method)}, credentials: "include", headers: { "Content-Type": ${JSON.stringify(kind)} }, body: ${JSON.stringify(data)} }).then((r) => r.text()).then(() => 1, () => 0)`);
          }
          for (const answer of tab.answers) if (answer.status >= 500) found.add(`  the form on ${where}, ${what}: answers ${answer.status}`);
          const ours = ({ id, kind }) => kind === "Document" || tab.sent.some((request) => request.id === id); // not a picture or a counter that the page loads meanwhile
          for (const answer of tab.answers) if (how === "plain" && [404, 405].includes(answer.status) && ours(answer)) found.add(`  the form on ${where}, ${what}: ${address(new URL(answer.url))} answers ${answer.status}`);
          for (const entry of tab.diagnostics) if (entry.kind === "script errors" || (/\(net::/.test(entry.message) && ours({ id: entry.id, kind: entry.type }))) found.add(`  the form on ${where}, ${what}: ${entry.message}`);
        }
      }
    }
    // Where did the words go? They are never a part of the page, and the same request once more adds nothing: an impatient second press, or a phone that tries again.
    const places = async () => {
      const times = new Map();
      if (pages.length) await open(pages[0].url, pages[0].presses); // a message such as "Saved" is shown once and is no entry
      for (const { url, presses, where } of pages) {
        if (!(await open(url, presses)).text) continue;
        const { value } = await tab.run(`({ alive: Boolean(document.getElementById("${mark}")), times: [...document.querySelectorAll("body *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.includes("${mark}"))).length })`);
        if (value?.alive) found.add(`  ${where} runs what a person typed: markup in a field becomes part of the page (escape it when it is shown)`);
        times.set(where, value?.times ?? 0);
      }
      return times;
    };
    const once = await places();
    for (const request of again) await tab.run(request);
    const twice = again.length ? await places() : once;
    const more = [...twice].filter(([where, times]) => times > (once.get(where) ?? 0));
    if (more.length) found.add(`  the same request sent twice was taken twice: ${more.slice(0, 4).map(([where, times]) => `${where} shows the entry ${times} times, not ${once.get(where) ?? 0}`).join("; ")}. An impatient second press or a phone that tries again does that`);
    return [`${name}, forms: ${done.size - passed} sent${passed ? `, ${passed} left out (a password, or a button that does something at once): try them by hand` : ""}${unmarked ? `, ${unmarked} without words that can be found again: send them twice by hand` : ""}`, ...found];
  };
  const known = new Set();
  const all = await Promise.all([...visits].filter(([, { steps }]) => steps.length || visits.size === 1).map(one));
  return all.map((lines) => lines.filter((line) => !known.has(line) && known.add(line)));
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) await trial(process.argv.slice(2));
