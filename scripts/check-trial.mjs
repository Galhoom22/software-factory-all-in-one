#!/usr/bin/env node
/**
 * Gate: does `trial` (trial.mjs) find what it promises, and only that? A small product runs here twice: once with planted faults, each of which
 * must be named, and once without them, where nothing may be reported. It needs the browser that trial needs; without one it says SKIP.
 */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = join(fileURLToPath(new URL("..", import.meta.url)), "bin", "cli.mjs");
const failures = [];
const fail = (message) => failures.push(message);

const trial = (...args) =>
  new Promise((ok) => {
    const child = spawn(process.execPath, [CLI, "trial", ...args], { timeout: 300_000 });
    let output = "";
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (text) => (output += text));
    child.on("close", (status) => ok({ status, output }));
  });

/** Private notes of two members. `sound` is the product as it should be; otherwise every fault below is in it. */
async function product(sound) {
  const sessions = new Map();
  const notes = [{ by: "anna", text: "Buy bread for anna" }, { by: "bob", text: "Call the bank for bob" }];
  let last = 0;
  let saved = ""; // the message that is shown once after saving; it repeats the words and is no second entry
  const escaped = (text) => String(text).replace(/[<&"]/g, (c) => `&#${c.charCodeAt()};`);
  const shown = (text) => (sound ? escaped(text) : text);
  const button = (words) => `<button style="min-height:30px">${words}</button>`;
  const server = createServer(async (request, response) => {
    let raw = "";
    for await (const part of request) raw += part;
    const form = new URLSearchParams(raw);
    const posted = request.method === "POST";
    const { pathname } = new URL(request.url, "http://localhost");
    const session = /sid=(\w+)/.exec(request.headers.cookie ?? "")?.[1];
    const user = sessions.get(session);
    const go = (location, cookie) => response.writeHead(303, { location, ...(cookie && { "set-cookie": cookie }) }).end();
    const page = (body, status = 200) => {
      const menu = user ? `<a href="/">Home</a> <a href="/new?token=abc123">New note</a> <form method="post" action="/logout">${button("Sign out")}</form>` : `<a href="/login">Sign in</a>`;
      response.writeHead(status, { "content-type": "text/html; charset=utf-8", ...(sound && { "cache-control": "no-store" }) });
      response.end(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><title>Notes</title><body>${menu}${body}`);
    };
    if (pathname === "/login" && posted && form.get("name") === "typed-secret") return page("<h1>This form came from another site: typed-secret</h1>", 403);
    if (pathname === "/login" && posted) {
      sessions.set(`s${++last}`, form.get("name"));
      return go("/", `sid=s${last}; Path=/${sound ? "; HttpOnly" : ""}`);
    }
    if (pathname === "/login") return page(`<h1>Sign in</h1><form method="post"><label>Name <input name="name" style="height:30px"></label>${button("Sign in")}</form>`);
    if (pathname === "/logout") {
      if (sound) sessions.delete(session);
      return go("/login", "sid=; Path=/; Max-Age=0");
    }
    const note = notes[/^\/note\/(\d+)$/.exec(pathname)?.[1]];
    if (note && (!sound || note.by === user)) return page(`<h1>Private note of ${escaped(note.by)}</h1><p>${shown(note.text)}</p><p>Bank account of ${escaped(note.by)}: 12345</p>`);
    if (pathname === "/" && !user) return page("<h1>Notes for you</h1><p>Welcome to the notes.</p>");
    if (!user) return go("/login");
    if (pathname === "/new" && posted) {
      const [text, key] = [form.get("text") ?? "", form.get("key")];
      if (!sound && text.length > 9000) return page("broken", 500);
      if (!text || text.length > 9000) return page("<h1>Please write up to 9000 letters</h1>", 422);
      if (!sound || !notes.some((n) => n.key === key)) notes.push({ by: user, text, key });
      saved = `<p>Saved: ${shown(text)}</p><script>fetch("/counter").catch(() => 0)</script>`; // a counter that is missing is no fault of the form
      return go("/");
    }
    if (pathname === "/new") {
      const field = `<textarea name="text"></textarea>`;
      return page(`<h1>New note</h1><form method="post"><input type="hidden" name="key" value="${++last}">${sound ? `<label>Text ${field}</label>` : field}${button("Save")}</form>${sound ? "" : `<form method="post" action="/nowhere"><label>Wish <input name="wish"></label>${button("Send")}</form>`}`);
    }
    if (pathname === "/") {
      const own = notes.map((n, i) => (n.by === user ? `<li><a href="/note/${i}">${shown(n.text)}</a></li>` : "")).join("");
      const [once, screen] = [saved, `<p>Your notes are kept for a year.</p><p>Written by ${sound ? escaped(user) : "undefined"}</p>`];
      saved = "";
      const details = `<button type="button" style="min-height:30px" onclick="document.querySelector('main').innerHTML = this.dataset.screen" data-screen="${escaped(screen)}">Details</button>`;
      const faults = `<p style="color:#bbb">pale words</p><p>Total: NaN</p><div style="width:600px">wide</div><a href="/gone">Old page</a>`;
      return page(`<h1>Hello ${escaped(user)}</h1>${once}${details}<main>${sound ? "" : faults}<ul>${own}</ul></main>`);
    }
    page("<h1>Not here</h1>", 404);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return server;
}

async function run(sound) {
  const server = await product(sound);
  const signsIn = (name) => [`--as=${name}=location.href='/login'`, `--as=${name}=fill('Name','${name}'); press('Sign in')`];
  const result = await trial(`http://localhost:${server.address().port}`, ...signsIn("anna"), ...signsIn("bob"), "--forms");
  server.close();
  server.closeAllConnections();
  return result;
}

await Promise.all([
  [[], /usage/],
  [["https://example.com"], /only a product that runs on this machine/],
  [["http://localhost.example.com"], /only a product that runs on this machine/],
  [["http://localhost:1", "--wrong"], /not understood: --wrong/],
  [["http://localhost:1", "--as=anna"], /not understood/],
].map(async ([args, why]) => {
  const { status, output } = await trial(...args);
  if (status !== 2 || !why.test(output)) fail(`trial ${args.join(" ")} must be refused (exit ${status}): ${output.slice(0, 200)}`);
}));

async function refused() {
  const server = await product(true);
  const result = await trial(`http://localhost:${server.address().port}`, "--as=anna=location.href='/login'", "--as=anna=fill('Name','typed-secret'); press('Sign in')");
  server.close();
  server.closeAllConnections();
  return result;
}

const [bad, sound, shut] = await Promise.all([run(false), run(true), refused()]);
if (bad.status === 2 && /found no Chrome|needs Node\.js/.test(bad.output)) {
  console.log("SKIP  check-trial: no browser or no Node.js 22 on this machine, so the trial was not proved here");
} else {
  for (const [name, finds] of Object.entries({
    "the open cookie": /no HttpOnly\) — sid/,
    "unfinished text": /unfinished text: Total: NaN — \//,
    "unfinished text on a screen without an address": /unfinished text: .*undefined.* — \/ › Details/,
    "pale words": /too little contrast: 1\.\d “pale words”/,
    "the wide page": /wider than the screen \(\d+ of 390\) — \/ on a phone/,
    "the nameless field": /field without a name: text — \/new/,
    "the dead link": /answers 404, and \/ links to it — \/gone/,
    "the note open to a stranger": /a stranger can also open, by its address, what only anna was led to: \/note\/0/,
    "the note open to another member": /bob can also open, by its address, what only anna was led to: \/note\/0/,
    "the server error": /the form on \/new\?token=…, sent with odd values .*: answers 500/,
    "the form that leads nowhere": /the form on \/new\?token=…, filled in and sent: \/nowhere answers 404/,
    "the running markup": /runs what a person typed/,
    "the double entry": /sent twice was taken twice: \/ shows the entry 2 times, not 1/,
    "the page behind Back": /Back shows \/note\/0 again after signing out/,
    "the living session": /the old session still works after signing out/,
  })) if (!finds.test(bad.output)) fail(`trial did not find ${name}`);
  if (shut.status !== 1 || !/signing in as anna failed: the product answered 403 to \/login\. The page says: “.*another site: …/.test(shut.output) || /typed-secret/.test(shut.output)) fail(`trial did not say that signing in was refused: ${shut.output.slice(0, 300)}`);
  if (bad.status !== 0) fail(`trial ended with ${bad.status}`);
  const told = sound.output.split("\n").filter((line) => /^ {2}|^Who sees what|after signing out/.test(line));
  if (sound.status !== 0 || !/anna: 4 pages/.test(sound.output) || !/anna, forms: 1 sent/.test(sound.output)) fail(`trial did not finish on the sound product (exit ${sound.status})`);
  if (told.length) fail(`trial reported faults that are not there:\n${told.join("\n")}`);
  if (failures.length) console.error(`--- with faults\n${bad.output}\n--- sound\n${sound.output}`);
}

for (const message of failures) console.error(`check-trial: ${message}`);
if (failures.length) process.exit(1);
console.log("check-trial: every planted fault was found, and nothing was reported about the sound product");
