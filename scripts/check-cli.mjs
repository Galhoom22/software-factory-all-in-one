#!/usr/bin/env node
/**
 * The command line, the MCP server with its router, and the release (SF-56).
 * Usage: node scripts/check-cli.mjs [commands|router|release]. Without a name all three run at the same time.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { listText, readList } from "./kit-files.mjs";
import { startsAtOnce } from "./watch.mjs";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(KIT, "bin", "cli.mjs");

function run(args, opts = {}) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    cwd: KIT,
    ...opts,
  });
}

function fail(msg) {
  console.error(`check-cli: ${msg}`);
  process.exit(1);
}

// Test repositories owe nothing to this computer: no signing, hooks or ignore rules, and never the repository whose own git hook started the tests.
for (const name of Object.keys(process.env)) if (name.startsWith("GIT_")) delete process.env[name];
Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" });
if (spawnSync("git", ["--version"]).status !== 0) fail("these tests need git on PATH; nothing was tested");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sfaio-cli-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));

function commands() {
  const help = run(["help"]);
  if (help.status !== 0 || !/Software Factory All-in-One CLI/.test(help.stdout || "")) {
    fail("help failed");
  }

  const target = path.join(tmp, "demo-planning");
  const dry = run(["init", target, "--dry-run"]);
  if (dry.status !== 0) {
    fail(`init --dry-run failed:\n${dry.stderr || dry.stdout}`);
  }

  // An option nobody knows must never mean "go": these used to seed, replace a kit or rewrite the index for real.
  const seedScript = path.join(KIT, "scripts", "seed.mjs");
  const refusals = [
    [CLI, "init", target, "--dryrun"],
    [CLI, "init", "--harness", "cursor", target],
    [CLI, "init", "--harness=no-such-tool", target],
    [CLI, "init", target, "--harness=cursor", "--harness=no-such-tool"],
    [CLI, "init", target, path.join(tmp, "second")],
    [CLI, "update", target, "--dryrun"],
    [CLI, "doctor", KIT, "--fix"],
    [seedScript, target, "--dryrun"],
    [seedScript, target, "--help"],
    [seedScript, target, path.join(tmp, "second")],
    [seedScript, "--in-place", "--update", target],
    [path.join(KIT, "scripts", "build-manifest.mjs"), "--chek"],
  ];
  for (const args of refusals) {
    const r = spawnSync(process.execPath, args, { encoding: "utf8", cwd: tmp });
    if (!r.status || !/nothing was (?:changed|written)/.test(r.stderr)) fail(`${path.basename(args[0])} ${args.slice(1).join(" ")} must be refused before it writes (exit ${r.status}):\n${r.stderr}`);
  }
  // A slip of the keyboard gets the right spelling back.
  for (const [args, answer] of [[["upgrade"], /init, update, doctor/], [["--in-place", "update"], /sfaio update --in-place/], [["init", target, "--harness", "cursor"], /--harness=claude-code/]]) {
    const r = spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8", cwd: tmp });
    if (r.status !== 1 || !answer.test(r.stderr)) fail(`"${args.join(" ")}" must name what the person meant (exit ${r.status}):\n${r.stderr}`);
  }
  // A gate that ignores a misspelled option reports a check that it did not make.
  // Private details in every shape the public kit must refuse; they are put together here, so that neither this check nor another scanner takes them for real ones.
  const leaks = path.join(tmp, "leaks");
  const leak = { "personal-email": [["someone", "proton.me"].join("@")], "secret-shaped": [["sk", "ant", "x".repeat(24)].join("-"), `npm_${"x".repeat(36)}`, ["ghs", "123456", `eyJ${"x".repeat(9)}.eyJ${"x".repeat(9)}`].join("_"), `AKIA${"X".repeat(16)}`, `-----BEGIN RSA ${"PRIVATE"} KEY-----`], "user-path": [["C:", "Users", "someone"].join("\\"), ["D:", "Users", "someone", "x"].join("/"), ["", "home", "someone", "x"].join("/")] };
  for (const [rule, texts] of [...Object.entries(leak), [undefined, ["GET /Users/{id}/roles", "write to hello@example.com"]]]) {
    for (const text of texts) for (const [file, bytes] of [["notes.md", text], ["dist/check-forever-generic.mjs", text], ["utf16.txt", Buffer.from(text, "utf16le")]]) {
      fs.mkdirSync(path.join(leaks, path.dirname(file)), { recursive: true });
      fs.writeFileSync(path.join(leaks, file), bytes);
      const r = spawnSync(process.execPath, [path.join(KIT, "scripts", "check-forever-generic.mjs")], { encoding: "utf8", env: { ...process.env, FOREVER_GENERIC_ROOT: leaks } });
      if (r.status !== (rule ? 1 : 0) || (rule && !r.stderr.includes(`"rule": "${rule}"`))) fail(`check-forever-generic must ${rule ? `report ${rule}` : "report nothing"} for ${file} with ${text}:\n${r.stdout}${r.stderr}`);
      fs.rmSync(leaks, { recursive: true });
    }
  }
  for (const [script, ...args] of [["check-originality.mjs", "--agianst", tmp], ["check-content-integrity.mjs", "--rot", tmp], ["check-lessons.mjs", "--dri", tmp], ["list-stale-pins.mjs", "--selftest"], ["verify.mjs", "--fast"], ["../templates/scripts/check-hub.mjs", "--selftest"]]) {
    const r = spawnSync(process.execPath, [path.join(KIT, "scripts", script), ...args], { encoding: "utf8", cwd: tmp });
    if (!r.status || !/usage|unknown argument/.test(r.stderr)) fail(`${script} ${args[0]} must be refused (exit ${r.status}): ${r.stderr.slice(0, 200)}`);
  }
  if (spawnSync(process.execPath, [path.join(KIT, "scripts", "check-content-integrity.mjs"), "--root", KIT, "--artifacts-only"], { encoding: "utf8" }).status !== 0) fail("check-content-integrity.mjs must accept --artifacts-only");
  fs.mkdirSync(leaks);
  fs.writeFileSync(path.join(leaks, "README.md"), Buffer.from("# Title\n", "utf16le"));
  if (!/not-utf8/.test(spawnSync(process.execPath, [path.join(KIT, "scripts", "check-content-integrity.mjs"), "--root", leaks], { encoding: "utf8" }).stderr)) fail("check-content-integrity.mjs must report a document that is not UTF-8");
  fs.rmSync(leaks, { recursive: true });
  if (run(["init", target, "--help"]).status !== 0) fail("init --help must print the usage");
  for (const args of [[], ["page.html"], ["missing.html", "a.png"], ["https://example.com", "a.txt"], ["https://example.com", "a.png", "wide"]]) {
    const r = spawnSync(process.execPath, [path.join(KIT, "bin", "cli.mjs"), "look", ...args], { cwd: tmp, encoding: "utf8" });
    if (r.status !== 2 || !/usage|is not there/.test(r.stderr)) fail(`look ${args.join(" ")} must be refused (exit ${r.status}): ${r.stderr.slice(0, 200)}`);
  }
  const lookScript = path.join(KIT, "scripts", "look.mjs");
  for (const args of [["help"], ["look", "--help"]]) {
    const r = run(args);
    if (r.status !== 0 || !/12,000 px/.test(r.stdout)) fail("look must state the screenshot height limit in CLI help");
  }
  const scriptHelp = spawnSync(process.execPath, [lookScript, "--help"], { encoding: "utf8" });
  if (scriptHelp.status !== 0 || !/12,000 px/.test(scriptHelp.stdout)) fail("look.mjs help must state the screenshot height limit");
  for (const [options, why] of [
    [["--wrong"], /unknown option/],
    [["--do=", "--do=1"], /only once/],
    [["--scale=9"], /unknown option/],
  ]) {
    const r = run(["look", "https://example.com", "a.png", ...options]);
    if (r.status !== 2 || !why.test(r.stderr)) fail(`look ${options.join(" ")} must fail before launching: ${r.stderr}`);
  }
  for (const [args, why] of [
    [[], /usage/],
    [["film.mp4"], /usage/],
    [["film.mp4", "sheet.jpg"], /usage/],
    [["film.mp4", "sheet.png"], /is not there/],
    [["film.mp4", "sheet.png", "--at=end"], /unknown option/],
  ]) {
    const r = run(["watch", ...args]);
    if (r.status !== 2 || !why.test(r.stderr)) fail(`watch ${args.join(" ")} must be refused (exit ${r.status}): ${r.stderr.slice(0, 200)}`);
  }
  {
    // The closing questions: the named areas and no other, and a wrong name says which there are.
    const all = run(["finish", "frontend", "ui", "ux", "backend", "database", "business", "product"]);
    if (all.status !== 0 || all.stdout.split("\n").filter((l) => /^\d+\. /.test(l)).length < 70) fail(`finish must print the questions of all seven areas (exit ${all.status}): ${all.stderr}`);
    const two = run(["finish", "UI, database", "ui"]);
    if (two.status !== 0 || (two.stdout.match(/^\w+$/gm) ?? []).join() !== "UI,Database") fail(`finish must print each named area once and no other: ${two.stdout.slice(0, 300)}`);
    for (const [args, why] of [[[], /needs the area/], [["ui", "legal"], /unknown area legal; the areas are frontend/]]) {
      const r = run(["finish", ...args]);
      if (r.status === 0 || !why.test(r.stderr)) fail(`finish ${args.join(" ")} must be refused (exit ${r.status}): ${r.stderr}`);
    }
  }
  {
    // The numbered checklists of the features: listed, printed, written into a product, and refused when wrong (SF-86).
    const { checklists } = JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8"));
    const names = checklists.map((l) => l.name);
    const alone = run(["checklist"]);
    if (alone.status !== 0 || names.length < 18 || names.some((n) => !alone.stdout.includes(n))) fail(`checklist alone must list at least 18 names (exit ${alone.status}): ${alone.stdout}${alone.stderr}`);
    const payments = run(["checklist", "payments"]);
    if (payments.status !== 0 || payments.stdout.split("\n").filter((l) => /^\d+\. /.test(l)).length < 25) fail(`checklist payments must print at least 25 numbered lines (exit ${payments.status}): ${payments.stderr}`);
    const both = run(["checklist", "payments, chat"]);
    const bothHeadings = both.stdout.split("\n").filter((l) => /^## Checklist: /.test(l));
    if (both.status !== 0 || !both.stdout.includes("# 07-judgment/feature-checklists.md") || !both.stdout.includes("# 07-judgment/realtime.md") || !both.stdout.includes("## Checklist: payments") || !both.stdout.includes("## Checklist: chat") || bothHeadings.length !== 2 || (both.stdout.match(/^# /gm) ?? []).length !== 2) fail(`checklist "payments, chat" must print both and nothing else: ${both.stdout.slice(0, 400)}`);
    const unknownName = run(["checklist", "nonsense"]);
    if (unknownName.status !== 1 || !/no checklist nonsense/.test(unknownName.stderr) || names.some((n) => !unknownName.stderr.includes(n))) fail(`checklist must refuse an unknown name and name the known ones: ${unknownName.stderr}`);
    const unknownOption = run(["checklist", "payments", "--nope"]);
    if (unknownOption.status !== 1 || !/unknown option --nope/.test(unknownOption.stderr)) fail(`checklist must refuse an unknown option (exit ${unknownOption.status}): ${unknownOption.stderr}`);
    const dir = fs.mkdtempSync(path.join(tmp, "checklist-"));
    const into = path.join(dir, "docs", "checklists", "payments.md");
    const written = run(["checklist", "payments", "chat", "--into=" + into]);
    const text = fs.existsSync(into) ? fs.readFileSync(into, "utf8").replace(/\r\n/g, "\n") : "";
    const numbered = text.split("\n").filter((l) => /^\d+\. /.test(l));
    const numbers = numbered.map((l) => Number(l.match(/^(\d+)\. /)[1]));
    if (written.status !== 0 || !text.includes("\n## payments\n") || !text.includes("\n## chat\n") || numbered.length < 40 || numbers.some((n, i) => n !== i + 1) || numbered.some((l) => !/^\d+\. ⬜ /.test(l)) || /\]\((?!https?:)/.test(text)) fail(`checklist --into must write both lists, numbered 1..n with ⬜ and no link into the kit:\n${written.stderr}${text.slice(0, 600)}`);
    const again = run(["checklist", "payments", "--into=" + into]);
    if (again.status !== 1 || !/is there already/.test(again.stderr) || fs.readFileSync(into, "utf8").replace(/\r\n/g, "\n") !== text) fail(`checklist --into must refuse to overwrite a list that exists: ${again.stderr}`);
    for (const bad of [path.join(dir, "docs", "checklists", "payments", "checkout.md"), path.join(dir, "docs", "checklists", "bad name.md")]) {
      const refused = run(["checklist", "payments", "--into=" + bad]);
      if (refused.status !== 1 || !/docs\/checklists\/|docs\\checklists\\/.test(refused.stderr) || fs.existsSync(bad)) fail(`checklist --into must refuse a path the --done check cannot reach before writing (${bad}): ${refused.stderr}`);
    }
    const elsewhere = path.join(dir, "notes", "payments.md");
    const otherFolder = run(["checklist", "payments", "--into=" + elsewhere]);
    if (otherFolder.status !== 0 || !fs.existsSync(elsewhere) || /--done/.test(otherFolder.stdout)) fail(`checklist --into outside docs/checklists/ must still write and leave out the --done hint: ${otherFolder.stdout}${otherFolder.stderr}`);
    fs.rmSync(dir, { recursive: true, force: true });
  }
  {
    // An MP4 starts at once when its index stands before its pictures. A box is its length, its name, its content.
    const box = (name, content = 0) => Buffer.concat([Buffer.from([0, 0, 0, 8 + content]), Buffer.from(name), Buffer.alloc(content)]);
    const film = path.join(tmp, "film.mp4");
    for (const [boxes, want] of [
      [[box("ftyp", 8), box("moov", 4), box("mdat", 4)], true],
      [[box("ftyp", 8), box("free"), box("mdat", 4), box("moov", 4)], false],
      [[box("free"), box("ftyp", 8), box("mdat", 4), box("moov", 4)], false],
      [[box("ftyp", 8)], null],
      [[Buffer.from("not a film at all")], null],
    ]) {
      fs.writeFileSync(film, Buffer.concat(boxes));
      if (startsAtOnce(film) !== want) fail(`watch must say ${want} for the order of ${boxes.length} boxes`);
    }
    fs.rmSync(film);
  }
  const root = spawnSync(process.execPath, ["--import", "data:text/javascript,process.getuid=()=>0", lookScript, "https://example.com", "a.png"], { encoding: "utf8" });
  if (root.status !== 2 || !/non-root user/.test(root.stderr)) fail(`look must require a non-root user: ${root.stderr}`);

  if (fs.readdirSync(tmp).length) fail(`a refused or help command wrote ${fs.readdirSync(tmp).join(", ")}`);

  {
    const dir = fs.mkdtempSync(path.join(tmp, "look-"));
    const preload = path.join(dir, "fake-browser.mjs");
    async function fakeBrowser() {
      const { default: child } = await import("node:child_process");
      const { default: files } = await import("node:fs");
      const { EventEmitter } = await import("node:events");
      const { syncBuiltinESMExports } = await import("node:module");
      const assert = (await import("node:assert/strict")).default;
      const mode = process.env.LOOK_TEST_MODE;
      const pid = 12345;
      if (mode === "profile-error") files.rmSync = () => { throw Error("busy"); };
      process.getuid = () => 1;
      const timeout = globalThis.setTimeout;
      globalThis.setTimeout = (fn, ms) => timeout(fn, mode === "timeout" && ms === 45_000 ? 1 : ms);
      child.spawn = (_browser, args, options) => {
        assert.ok(!args.includes("--no-sandbox"));
        assert.equal(options.detached, process.platform !== "win32");
        const browser = new EventEmitter();
        browser.stderr = new EventEmitter();
        if (mode !== "spawn-error" && mode !== "profile-error") browser.pid = pid;
        queueMicrotask(() => {
          if (mode === "spawn-error" || mode === "profile-error") browser.emit("error", Error("EACCES"));
          else if (mode === "SIGINT" || mode === "SIGTERM") process.emit(mode);
          else if (["capture", "already-exited", "slow", "rtl", "sharp"].includes(mode)) browser.stderr.emit("data", "DevTools listening on ws://127.0.0.1:3000/socket\n");
        });
        return browser;
      };
      child.spawnSync = (file, args) => {
        assert.match(file, /taskkill\.exe$/i);
        assert.deepEqual(args, ["/pid", String(pid), "/t", "/f"]);
        console.log("tree stopped");
        return { status: mode === "already-exited" ? 128 : 0 };
      };
      process.kill = (target, signal) => {
        if (process.platform === "win32") {
          assert.equal(target, pid);
          assert.equal(signal, 0);
          throw Object.assign(new Error("already exited"), { code: "ESRCH" });
        }
        assert.equal(target, -pid);
        assert.equal(signal, "SIGKILL");
        console.log("tree stopped");
      };
      syncBuiltinESMExports();
      globalThis.fetch = async () => ({ json: async () => [{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:3000/socket" }] });
      const address = "https://person:pass@example.com/return?private-query=1#private-fragment";
      let scrolls = 0;
      let arrived = mode !== "slow";
      globalThis.WebSocket = class {
        constructor() { queueMicrotask(() => this.onopen()); }
        close() { console.log("CDP closed"); }
        send(raw) {
          const { id, method, params } = JSON.parse(raw);
          const event = (method, params) => this.onmessage({ data: JSON.stringify({ method, params }) });
          let result = {};
          if (mode === "slow" && params.expression?.startsWith("(async")) return this.onmessage({ data: JSON.stringify({ id, error: { message: "Inspected target navigated or closed" } }) });
          if (params.expression?.startsWith("scrollTo")) scrolls++;
          if (mode === "slow" && method === "Page.navigate") {
            event("Network.requestWillBeSent", { requestId: "late", request: { url: "https://example.com/late.css" } });
            timeout(() => ((arrived = true), event("Network.loadingFinished", { requestId: "late" })), 1_200);
          }
          if (method === "Page.navigate") {
            event("Network.requestWillBeSent", { requestId: "finished", request: { url: "https://example.com/finished" } });
            event("Network.loadingFinished", { requestId: "finished" });
            event("Network.loadingFailed", { requestId: "finished", errorText: "after finish" });
            event("Network.requestWillBeSent", { requestId: "failed", request: { url: address } });
            event("Network.loadingFailed", { requestId: "failed", errorText: "fail" });
            event("Network.loadingFailed", { requestId: "failed", errorText: "after fail" });
            event("Runtime.exceptionThrown", { exceptionDetails: { text: "error:\x1b" + "x".repeat(500) } });
            for (let i = 0; i < 47; i++) event("Runtime.consoleAPICalled", { type: "error", args: [{ value: address }] });
            event("Runtime.exceptionThrown", { exceptionDetails: { text: "past the entry cap" } });
          }
          if (method === "Runtime.evaluate") result = { result: { value: params.expression === "location.href" ? address : /direction$/.test(params.expression) ? (mode === "rtl" ? "rtl" : "ltr") : mode === "slow" ? 12_500 : 844 } };
          if (method === "Page.getLayoutMetrics") result = { cssContentSize: { height: 12_500, width: mode === "rtl" ? 900 : 390 } };
          if (method === "Page.captureScreenshot") {
            assert.equal(params.clip.height, mode === "sharp" ? 844 : 12_000);
            assert.equal(params.clip.x, mode === "rtl" ? 510 : 0, "a right-to-left page starts at its right end");
            assert.ok(arrived, "the picture must wait for a style sheet on its way");
            assert.ok(scrolls <= 102, "a low window must not outlast the time limit");
            result = { data: "AA==" };
          }
          this.onmessage({ data: JSON.stringify({ id, result }) });
        }
      };
    }
    fs.writeFileSync(preload, `await (${fakeBrowser.toString()})();\n`);
    for (const [mode, status, message, ...options] of [
      ["spawn-error", 1, /the browser did not start/],
      ["timeout", 1, /no picture after 45 seconds/],
      ["SIGINT", 130, /interrupted/],
      ["SIGTERM", 143, /terminated/],
      ["capture", 0, /12000 of 12500/],
      ["rtl", 0, /WIDER/],
      ["sharp", 0, /390 × 844, 1170 × 2532 pixels/, "390", "844", "--scale=3", "--screen"],
      ["slow", 0, /12000 of 12500/, "390", "10", "--do=document.links[0].click()"],
      ...(process.platform === "win32" ? [["already-exited", 0, /12000 of 12500/]] : []),
      ["profile-error", 1, /could not remove the browser profile/],
    ]) {
      const r = spawnSync(process.execPath, ["--import", pathToFileURL(preload).href, CLI, "look", "https://example.com", "look.png", ...options], {
        cwd: dir, encoding: "utf8", timeout: 30_000,
        env: { ...process.env, LOOK_TEST_MODE: mode, BROWSER_PATH: process.execPath, TMP: dir, TEMP: dir, TMPDIR: dir },
      });
      const output = r.stdout + r.stderr;
      const profileLeft = fs.readdirSync(dir).some((name) => name.startsWith("look-"));
      if (r.status !== status || !message.test(output) || (["timeout", "SIGINT", "SIGTERM", "capture", "already-exited"].includes(mode) && !output.includes("tree stopped")) ||
          profileLeft !== (mode === "profile-error")) fail(`look ${mode} failed (exit ${r.status}): ${output}`);
      if (mode === "capture" && (
        /private-query|private-fragment|person:pass|past the entry cap|\x1b|\/finished/.test(output) ||
        !/error: x{293}(?!x)/.test(output) || !output.includes("CDP closed") ||
        !output.includes("something (after finish)") || !output.includes("something (after fail)") ||
        !output.split(/\s+/).some((word) => word === "https://example.com/return") || !fs.existsSync(path.join(dir, "look.png"))
      )) fail(`look leaked or dropped diagnostics: ${output}`);
    }
    fs.rmSync(dir, { recursive: true });
  }


  // The commands people and agents type, run from a product folder whose name holds a space.
  {
    const product = path.join(tmp, "my product");
    const cli = (cwd, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8" });
    const old = path.join(tmp, "old-node");
    const refused = spawnSync(process.execPath, ["--import", "data:text/javascript,Object.defineProperty(process,'versions',{value:{...process.versions,node:'20.9.0'}})", path.join(KIT, "scripts", "seed.mjs"), old], { cwd: tmp, encoding: "utf8" });
    if (refused.status !== 1 || !/needs Node\.js 20\.12 or newer, and this computer runs 20\.9\.0; nothing was changed/.test(refused.stderr) || fs.existsSync(old)) fail(`an old Node.js must be refused before anything is written:\n${refused.stdout}${refused.stderr}`);
    const first = cli(tmp, "init", product);
    if (first.status !== 0) fail("init into a folder with a space failed");
    if (!first.stdout.includes(`next:\n    1. cd "${product}"\n    2. git init -b main\n    3. Write `)) fail(`init must say what to do next, one step on each line:\n${first.stdout}`);
    // Nobody has begun: the blanks are no fault, but a lost file still is.
    const fresh = cli(product, "doctor");
    if (fresh.status !== 0 || !/planning has not begun/.test(fresh.stdout) || /\{\{PRODUCT\}\}/.test(fresh.stdout + fresh.stderr)) fail(`doctor must call a new repository healthy (exit ${fresh.status}):\n${fresh.stdout}${fresh.stderr}`);
    const added = path.join(product, "docs", "mine.md");
    fs.writeFileSync(added, "# {{PRODUCT}}\n");
    if (!/\{\{PRODUCT\}\} in docs\/mine\.md:1$/m.test(cli(product, "doctor").stderr)) fail("doctor passes over a placeholder in a document that the seed did not write");
    fs.rmSync(added);
    const idea = path.join(product, "my-project-requirements.md");
    fs.writeFileSync(idea, "A bookings app for barbers\n");
    const begun = cli(product, "doctor");
    if (begun.status !== 1 || !/not filled in \(your agent does that/.test(begun.stderr)) fail(`doctor must say who fills in the blanks once there is an idea (exit ${begun.status}):\n${begun.stderr}`);
    fs.rmSync(idea);
    fs.renameSync(path.join(product, "docs", "SRS.md"), path.join(tmp, "SRS.md"));
    if (!cli(product, "doctor").stderr.includes("missing product file: docs/SRS.md")) fail("doctor calls a new repository healthy although it lost a document");
    fs.renameSync(path.join(tmp, "SRS.md"), path.join(product, "docs", "SRS.md"));
    const mine = path.join(product, "docs", "PRD.md");
    fs.writeFileSync(mine, "my own text\n");
    const kitReadme = path.join(product, "software-factory-all-in-one", "README.md");
    for (const args of [["update", "--in-place"], ["update"], ["update", product], ["update", "--in-place", "--dry-run"]]) {
      fs.writeFileSync(kitReadme, "old kit\n");
      const r = cli(args.includes(product) ? tmp : product, ...args);
      const kept = fs.readFileSync(kitReadme, "utf8") === "old kit\n";
      if (r.status !== 0 || kept !== args.includes("--dry-run")) fail(`${args.join(" ")} did not do its work (exit ${r.status}):\n${r.stdout}${r.stderr}`);
      if (fs.readFileSync(mine, "utf8") !== "my own text\n") fail(`${args.join(" ")} changed a product file`);
    }
    if (fs.readdirSync(product).some((f) => /\.kept-/.test(f) && ["old", "new"].some((part) => fs.existsSync(path.join(product, f, part))))) fail("update left a temporary copy of the kit behind");
    for (const [cwd, ...args] of [[tmp, "update", "--in-place"], [tmp, "update"], [path.join(product, "software-factory-all-in-one"), "update", "--in-place"], [tmp, "update", "--in-place", product], [tmp, "init", "--in-place", product, "--dry-run"]]) {
      const r = cli(cwd, ...args);
      if (r.status !== 1 || !/nothing was changed/i.test(r.stderr) || /at .*:\d+:\d+/.test(r.stderr)) fail(`${args.join(" ")} in ${cwd} must explain itself and change nothing:\n${r.stderr}`);
    }
    // What update set aside is not a document of the product.
    const aside = path.join(product, ".software-factory-all-in-one.kept-1");
    fs.mkdirSync(aside);
    fs.writeFileSync(path.join(aside, "note.md"), "{{PRODUCT}} {{LATER}}\n");
    const unfilled = cli(product, "doctor");
    if (/kept-1/.test(unfilled.stdout + unfilled.stderr)) fail(`doctor reports placeholders in the files that update kept:\n${unfilled.stderr}`);
    fs.rmSync(aside, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    fs.writeFileSync(path.join(product, "docs", "mail.md"), "Dear {{GUEST_OF_THE_DAY}}\n");
    if (cli(product, "doctor").stdout.includes("GUEST_OF_THE_DAY")) fail("doctor takes a variable of the product for a placeholder of the kit");
    fs.rmSync(path.join(product, "docs", "mail.md"));
    if (unfilled.status !== 1 || !/\{\{PRODUCT\}\} in .*docs\/SRS\.md:\d+/.test(unfilled.stderr) || !/not written yet/.test(unfilled.stdout)) fail(`doctor must name every open placeholder with its place:\n${unfilled.stderr}`);
    // A product that lost a required document or would commit its secrets is not healthy, placeholders or not.
    const rules = path.join(product, ".gitignore");
    const kept = fs.readFileSync(rules, "utf8");
    fs.writeFileSync(rules, "node_modules/\n");
    fs.renameSync(path.join(product, "docs", "SECURITY.md"), path.join(tmp, "SECURITY.md"));
    for (const state of ["folder", "repository"]) {
      if (state === "repository") spawnSync("git", ["init", "-q"], { cwd: product });
      const { stderr } = cli(product, "doctor");
      if (!stderr.includes("missing product file: docs/SECURITY.md") || !stderr.includes(".gitignore does not ignore .env")) fail(`doctor calls a broken product healthy (${state}):\n${stderr}`);
    }
    // `.env` alone leaves .env.production open, and git says so.
    fs.writeFileSync(rules, ".env\n");
    if (!/does not ignore \.env\.local, \.env\.production/.test(cli(product, "doctor").stderr)) fail("doctor misses that git would take .env.production");
    // A gate that no workflow runs checks nothing.
    const ciFile = path.join(product, ".github", "workflows", "ci.yml");
    const ciText = fs.readFileSync(ciFile, "utf8");
    if (/no workflow runs/.test(cli(product, "doctor").stderr)) fail("doctor misses a gate that CI runs");
    fs.writeFileSync(ciFile, ciText.replace(/^.*check-hub\.mjs.*$/gm, "").replace("run: node scripts/check-agents.mjs", "run: 'true' # node scripts/check-agents.mjs"));
    if (!cli(product, "doctor").stderr.includes("no workflow runs scripts/check-agents.mjs, scripts/check-hub.mjs")) fail(`doctor does not see that CI runs no gate:\n${cli(product, "doctor").stderr}`);
    fs.writeFileSync(ciFile, ciText);
    // A workflow without a step runs nothing, and one that only has a gate's name does not run it.
    for (const text of ["", "# node scripts/check-agents.mjs\n", "jobs:\n  a:\n    steps:\n      - name: node scripts/check-agents.mjs\n        run: echo done\n", "      - run: echo node scripts/check-agents.mjs\n", "      - run: node scripts/check-agents.mjs || true\n"]) {
      fs.writeFileSync(ciFile, text);
      if (!cli(product, "doctor").stderr.includes("no workflow runs scripts/check-agents.mjs, ")) fail(`doctor accepts a workflow that runs no gate: ${JSON.stringify(text)}`);
    }
    fs.writeFileSync(ciFile, ciText);
    // A step or a job that is switched off, or may fail, checks nothing either.
    const gateStep = "        run: node scripts/check-agents.mjs\n";
    if (!ciText.includes(gateStep.trim())) fail("the template's ci.yml runs check-agents.mjs in another way than this test expects");
    for (const [from, to] of [[/^( +)run: node scripts\/check-agents\.mjs$/m, "$1if: false\n$&"], [/^( +)run: node scripts\/check-agents\.mjs$/m, "$&\n$1continue-on-error: true"], [/^    runs-on: .*$/m, "$&\n    if: ${{ false }}"], [/^on:\r?\n(?:  .*\r?\n)+/m, "on:\n  workflow_dispatch:\n"]]) {
      fs.writeFileSync(ciFile, ciText.replace(from, to));
      if (!cli(product, "doctor").stderr.includes("no workflow runs scripts/check-agents.mjs")) fail(`doctor accepts a gate that is switched off: ${to}`);
    }
    // It says what is in the way, and a gate's self-test is not the gate.
    fs.writeFileSync(ciFile, ciText.replace(gateStep.trim(), "run: cd . && node scripts/check-agents.mjs").replace(/^ +node scripts\/check-hub\.mjs\r?\n/m, ""));
    const unsure = cli(product, "doctor").stderr;
    if (!unsure.includes("no workflow runs scripts/check-agents.mjs, scripts/check-hub.mjs") || !unsure.includes('has the line "cd . && node scripts/check-agents.mjs"')) fail(`doctor does not say why a gate does not count:\n${unsure}`);
    fs.writeFileSync(ciFile, ciText);
    // So is one that lost a script its CI runs.
    fs.renameSync(path.join(product, "scripts", "check-delivery.mjs"), path.join(tmp, "check-delivery.mjs"));
    if (!cli(product, "doctor").stderr.includes("missing product file: scripts/check-delivery.mjs")) fail("doctor misses a script that the product's CI runs");
    fs.renameSync(path.join(tmp, "check-delivery.mjs"), path.join(product, "scripts", "check-delivery.mjs"));
    // Doctor reads the folder it examines and never runs what lies there; it names what was changed or lost.
    const planted = path.join(product, "software-factory-all-in-one", "scripts", "check-structure.mjs");
    const original = fs.readFileSync(planted);
    fs.copyFileSync(path.join(KIT, "README.md"), kitReadme); // the dry run above left "old kit" in it
    fs.writeFileSync(planted, `import fs from "node:fs";\nfs.writeFileSync(${JSON.stringify(path.join(tmp, "ran.txt"))}, "");\n`);
    fs.renameSync(kitReadme, path.join(tmp, "README.md"));
    const altered = cli(product, "doctor").stderr;
    if (fs.existsSync(path.join(tmp, "ran.txt"))) fail("doctor ran a script of the folder it examines");
    if (!altered.includes("files were changed: scripts/check-structure.mjs") || !altered.includes("lost files: README.md")) fail(`doctor does not name the kit files that were changed or lost:\n${altered}`);
    fs.writeFileSync(planted, original.toString("latin1").replaceAll("\r\n", "\n").replaceAll("\n", "\r\n"), "latin1"); // a Windows checkout is no change
    fs.renameSync(path.join(tmp, "README.md"), kitReadme);
    if (/files were changed|lost files/.test(cli(product, "doctor").stderr)) fail("doctor calls a complete kit changed");
    // Nor a program: Windows finds a git.exe in the current folder before the real one, and git starts what a repository's settings name.
    if (process.platform === "win32") fs.copyFileSync(path.join(process.env.SystemRoot, "System32", "hostname.exe"), path.join(product, "git.exe"));
    const monitor = path.join(tmp, "monitor.sh");
    fs.writeFileSync(monitor, `#!/bin/sh\ntouch "${path.join(tmp, "monitored.txt").replaceAll("\\", "/")}"\n`, { mode: 0o755 });
    spawnSync("git", ["-C", product, "config", "core.fsmonitor", monitor.replaceAll("\\", "/")], { cwd: KIT });
    if (cli(product, "doctor").stdout.includes("git could not be asked")) fail("doctor took a git.exe of the folder it examines for git");
    if (fs.existsSync(path.join(tmp, "monitored.txt"))) fail("doctor started a program that the examined repository names");
    spawnSync("git", ["-C", product, "config", "--unset", "core.fsmonitor"], { cwd: KIT });
    fs.rmSync(path.join(product, "git.exe"), { force: true });
    // The list also holds what only a gate asks for. A product from before that list has a loop in its CI, over one line or several.
    fs.renameSync(path.join(product, "docs", "OWNER_STANDING.md"), path.join(tmp, "OWNER_STANDING.md"));
    if (!cli(product, "doctor").stderr.includes("missing product file: docs/OWNER_STANDING.md")) fail("doctor misses a file that a gate of the product requires");
    fs.renameSync(path.join(tmp, "OWNER_STANDING.md"), path.join(product, "docs", "OWNER_STANDING.md"));
    for (const f of [".github/workflows/ci.yml", ".codex/scripts/session-start.mjs", ".codex/scripts/stop-check.mjs"]) {
      fs.renameSync(path.join(product, f), path.join(tmp, "aside"));
      if (!cli(product, "doctor").stderr.includes(`missing product file: ${f}`)) fail(`doctor does not miss ${f}`);
      fs.renameSync(path.join(tmp, "aside"), path.join(product, f));
    }
    const required = path.join(product, "scripts", "required-files.txt");
    const workflow = path.join(product, ".github", "workflows", "ci.yml");
    const yaml = fs.readFileSync(workflow, "utf8").replaceAll("\r\n", "\n");
    const missingNow = () => (cli(product, "doctor").stderr.match(/missing product file: .*/g) ?? []).join();
    fs.renameSync(required, path.join(tmp, "required-files.txt"));
    if (!missingNow().includes("scripts/required-files.txt")) fail("doctor does not miss the list of required files");
    fs.writeFileSync(required, "# nothing\n");
    if (!/required-files\.txt is empty or cut short/.test(cli(product, "doctor").stderr) || missingNow() !== "missing product file: docs/SECURITY.md") fail(`doctor trusts an empty list of required files:\n${missingNow()}`);
    fs.rmSync(required);
    for (const head of ["for f in README.md docs/SECURITY.md; do", "for f in README.md \\\n            docs/SECURITY.md; do", "for f in README.md docs/SECURITY.md\n          do"]) {
      fs.writeFileSync(workflow, yaml.replace("    steps:\n", `    steps:\n      - run: |\n          ${head}\n            test -f "$f"\n          done\n`));
      if (missingNow() !== "missing product file: docs/SECURITY.md") fail(`doctor misreads the document list of an older product (${head}):\n${missingNow()}`);
    }
    fs.writeFileSync(workflow, yaml);
    fs.renameSync(path.join(tmp, "required-files.txt"), required);
    // Only a kit from before 3.0.0 may lack the list.
    const listFile = path.join(product, "software-factory-all-in-one", "scripts", "kit-files.txt");
    const kitPackage = path.join(product, "software-factory-all-in-one", "package.json");
    const packageText = fs.readFileSync(kitPackage, "utf8");
    fs.renameSync(listFile, path.join(tmp, "kit-files.txt"));
    if (!cli(product, "doctor").stderr.includes("has lost scripts/kit-files.txt")) fail("doctor takes a kit that lost its list for an old one");
    fs.rmSync(kitPackage);
    if (!cli(product, "doctor").stderr.includes("has lost scripts/kit-files.txt")) fail("doctor takes a kit that lost its list and its package.json for an old one");
    fs.writeFileSync(kitPackage, packageText.replace(/"version": "[^"]+"/, '"version": "2.55.0"'));
    if (!cli(product, "doctor").stdout.includes("older than 3.0.0")) fail("doctor does not know a kit from before 3.0.0");
    fs.writeFileSync(kitPackage, packageText);
    fs.renameSync(path.join(tmp, "kit-files.txt"), listFile);
    // A list rebuilt after a change agrees with it, and hides nothing from doctor. Doctor judges released kits only, so the copy becomes one.
    const [ownKit, ownText] = [path.dirname(path.dirname(listFile)), fs.readFileSync(listFile)];
    fs.renameSync(path.join(ownKit, "README.md"), path.join(tmp, "README.md"));
    fs.writeFileSync(path.join(ownKit, "README.md"), "mine\n");
    const ownLog = path.join(ownKit, "CHANGELOG.md");
    const logText = fs.readFileSync(ownLog);
    fs.writeFileSync(ownLog, logText.toString("utf8").replace(/\r\n/g, "\n").replace(/^## \[Unreleased\]\n[\s\S]*?(?=^## )/m, "## [Unreleased]\n\n"));
    fs.writeFileSync(listFile, listText(ownKit, [...readList(KIT).keys()]));
    if (!/the kit's files were changed: (?:CHANGELOG\.md, )?README\.md —/.test(cli(product, "doctor").stderr)) fail("doctor calls a kit unchanged whose owner rebuilt the list after a change");
    fs.writeFileSync(listFile, ownText);
    fs.renameSync(path.join(tmp, "README.md"), path.join(ownKit, "README.md"));
    fs.writeFileSync(ownLog, logText);
    // Without git the lines of .gitignore decide, and ".env.*" does not cover ".env".
    const noGit = (line) => {
      fs.writeFileSync(rules, `${line}\n`);
      return spawnSync(process.execPath, [CLI, "doctor"], { cwd: product, encoding: "utf8", env: { ...process.env, PATH: "", Path: "" } });
    };
    for (const [line, safe] of [[".env.*", false], [".env", false], [".env\n.env.*", true], [".env*", true], ["**/.env\n/.env.*", true], [".env*\n!.env", false], [".env*\n!.env.production", false], [".env*\n!.env.example", true]]) {
      const r = noGit(line);
      if (r.stderr.includes("does not ignore .env") === safe || !r.stdout.includes("git could not be asked")) fail(`doctor without git misjudges the rule ${JSON.stringify(line)}:\n${r.stderr}`);
    }
    // A folder in the document's place is no document either.
    fs.mkdirSync(path.join(product, "docs", "SECURITY.md"));
    if (!cli(product, "doctor").stderr.includes("missing product file: docs/SECURITY.md")) fail("doctor takes a folder for a document");
    fs.rmdirSync(path.join(product, "docs", "SECURITY.md"));
    fs.writeFileSync(rules, kept);
    fs.renameSync(path.join(tmp, "SECURITY.md"), path.join(product, "docs", "SECURITY.md"));
    if (/missing product file|does not ignore/.test(cli(product, "doctor").stderr)) fail("doctor reports a missing file or an unsafe .gitignore in a complete product");
    // An ignore rule does nothing for a file git already tracks; an example without values may be tracked.
    fs.writeFileSync(path.join(product, ".env"), "KEY=fictional\n");
    fs.writeFileSync(path.join(product, ".env.example"), "KEY=\n");
    if (/git tracks/.test(cli(product, "doctor").stderr)) fail("doctor calls an ignored .env tracked");
    // A rule in .git/info/exclude protects nobody else who clones the repository.
    const local = path.join(product, ".git", "info", "exclude");
    fs.mkdirSync(path.dirname(local), { recursive: true });
    fs.writeFileSync(local, ".env*\n");
    fs.writeFileSync(rules, "node_modules/\n");
    if (!cli(product, "doctor").stderr.includes("does not ignore .env, .env.local, ")) fail("doctor trusts an ignore rule that only this computer has");
    fs.writeFileSync(rules, kept);
    fs.rmSync(local);
    // A name nobody thought of, let through by a rule of its own.
    fs.mkdirSync(path.join(product, "tools"));
    fs.writeFileSync(path.join(product, "tools", ".env.test"), "KEY=fictional\n");
    fs.writeFileSync(path.join(product, ".env.test"), "KEY=fictional\n");
    if (/does not ignore/.test(cli(product, "doctor").stderr)) fail("doctor reports environment files that git ignores");
    fs.writeFileSync(rules, `${kept}\n!.env.test\n`);
    if (!cli(product, "doctor").stderr.includes("does not ignore .env.test, tools/.env.test,")) fail("doctor misses an environment file that git would take");
    if (!noGit(`${kept}\n!.env.test`).stderr.includes("does not ignore .env.test,")) fail("doctor without git misses an environment file that is there");
    fs.writeFileSync(rules, kept);
    spawnSync("git", ["add", "-f", ".env", ".env.example"], { cwd: product });
    const tracked = cli(product, "doctor").stderr;
    if (!tracked.includes("git tracks .env, which") || !tracked.includes("git rm --cached")) fail(`doctor does not see that git tracks .env:\n${tracked}`);
    if (!/init <target-dir>/.test(cli(product, "help").stdout)) fail("help must show that init needs a folder");
    if (cli(product, "version").stdout.trim() !== JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).version) fail("version must print the package version");
    fs.mkdirSync(path.join(product, ".claude"));
    fs.mkdirSync(path.join(product, ".trae"));
    const markers = cli(product, "doctor").stdout.match(/harness markers: (.*)/)?.[1];
    if (markers !== "cursor, claude-code, openai-codex, gemini, windsurf, github-copilot, trae") fail(`doctor names the wrong AI tools: ${markers}`);
    const routedByCli = cli(product, "route", "add", "a", "login", "page");
    if (routedByCli.status !== 0 || !/match: strong[\s\S]*07-judgment\/threat-modeling\.md/.test(routedByCli.stdout)) fail(`route lost its guide:\n${routedByCli.stdout}${routedByCli.stderr}`);
    if (!routedByCli.stdout.includes(`Paths start at ${path.join(fs.realpathSync(product), "software-factory-all-in-one")}\n`)) fail(`route must name the repository's own copy of the same kit:\n${routedByCli.stdout}`);
    // The caller says what the task means (SF-76), what to do comes before the list, and the product's own documents have a path that opens.
    const porter = cli(product, "route", "let the night porter open any room", "--work=code", "--touches=access,people");
    const security = path.join(fs.realpathSync(product), "docs", "SECURITY.md");
    if (porter.status !== 0 || !porter.stdout.includes(security) || !fs.existsSync(security) || !/threat-modeling\.md[\s\S]*data-protection\.md/.test(porter.stdout)) fail(`route lost what --touches says:\n${porter.stdout}${porter.stderr}`);
    const order = ["match:", "Open every path marked always", "Paths start at", "docs/SECURITY.md", "also_if:"].map((part) => porter.stdout.indexOf(part));
    if (order.some((at, i) => at < 0 || at < (order[i - 1] ?? 0))) fail(`route must say what to do before it lists the paths:\n${porter.stdout}`);
    if (!/data-protection\.md/.test(cli(product, "route", "let the night porter open any room", "--work=code", "--touches=access, people").stdout)) fail("route must take values with a space behind the comma");
    const unsaid = cli(product, "route", "let the night porter open any room").stdout;
    if (!unsaid.includes("--touches=") || unsaid.indexOf("--touches=") > unsaid.indexOf("match:")) fail(`route must first ask for the meaning that the words leave open:\n${unsaid}`);
    for (const [args, says] of [[["--touches=secrets"], "touches takes access, money, people, none"], [["--work=fix"], "work takes code"], [["--touches", "access"], "--touches=access"], [["--work="], "--work=code"], [["--touches= "], "--touches=access"], [["--touches=access,", "people"], "without a space"]]) {
      const r = cli(product, "route", "let the night porter open any room", ...args);
      if (r.status !== 1 || !r.stderr.includes(says)) fail(`route ${args.join(" ")} must say "${says}": exit ${r.status} ${r.stderr}`);
    }
    if (!cli(product, "route", "--", "explain", "--touches=access").stdout.includes("--touches=\n")) fail('after "--" everything is the task');
    // A copy that lost or changed one of the documents named here would send the agent into nothing.
    const guide = path.join(product, "software-factory-all-in-one", "07-judgment", "threat-modeling.md");
    const text = fs.readFileSync(guide);
    for (const damage of [() => fs.appendFileSync(guide, "mine\n"), () => fs.rmSync(guide)]) {
      damage();
      const { stdout } = cli(product, "route", "add a login page");
      if (!stdout.includes(`Paths start at ${KIT}\n`) || !stdout.includes("was changed")) fail(`route must not name a copy that lacks its guide:\n${stdout}`);
    }
    fs.writeFileSync(guide, text);
    if (!cli(tmp, "route", "add a login page").stdout.includes(`Paths start at ${KIT}\n`)) fail("route outside a repository must name the kit that answers");
    if (cli(product, "route").status !== 1) fail("route without a task must be refused");
    for (const args of [["version", "--wrong"], ["route", "--wrong"], ["route", "add login", "--dry-run"], ["mcp", "--wrong"], ["mcp", "serve"]]) {
      if (cli(product, ...args).status !== 1) fail(`${args.join(" ")} must be refused`);
    }
    for (const command of ["init", "update", "doctor", "route", "mcp", "version"]) {
      const help = cli(product, command, "--help");
      if (help.status !== 0 || !help.stdout.includes("Usage:")) fail(`${command} --help must show the help and do nothing else`);
    }
    if (cli(product, "route", "--", "--verbose flag for our CLI tool").status !== 0) fail('route -- "<task>" must take a task that starts with a dash');
    const viaCli = spawnSync(process.execPath, [CLI, "mcp"], { input: '{"jsonrpc":"2.0","id":1,"method":"ping"}\n', encoding: "utf8" });
    if (viaCli.stdout.trim() !== '{"jsonrpc":"2.0","id":1,"result":{}}') fail(`mcp must answer on stdout and print nothing else: ${viaCli.stdout}`);
  }

  const doctor = run(["doctor", KIT]);
  if (doctor.status !== 0) {
    fail(`doctor on kit failed:\n${doctor.stderr || doctor.stdout}`);
  }
}

function router() {
  // MCP stdio is newline-delimited JSON-RPC (one message per line), never Content-Length headers.
  const mcp = path.join(KIT, "mcp", "server.mjs");
  const line = (msg) => `${JSON.stringify(msg)}\n`;
  const initLine = (protocolVersion) =>
    line({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion, capabilities: {}, clientInfo: { name: "check-cli", version: "0" } } });
  const mcpReplies = (input) => {
    const run = spawnSync(process.execPath, [mcp], { input, encoding: "utf8", maxBuffer: 64_000_000 });
    const out = run.stdout || "";
    const replies = [];
    for (const l of out.split("\n").filter(Boolean)) {
      try {
        replies.push(JSON.parse(l));
      } catch {
        fail(`MCP wrote a non-JSON line to stdout: ${l.slice(0, 200)}`);
      }
    }
    return { run, out, replies };
  };
  {
    const { replies, out } = mcpReplies(initLine("2025-06-18") + line({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }));
    const init = replies.find((r) => r.id === 1)?.result;
    const tools = (replies.find((r) => r.id === 2)?.result?.tools || []).map((t) => t.name);
    for (const t of ["factory_route_task", "factory_get_guide", "factory_check_gate"]) {
      if (!tools.includes(t)) fail(`MCP tools/list missing ${t}:\n${out.slice(0, 500)}`);
    }
    if (!init?.instructions?.includes("factory_route_task")) fail("MCP initialize must tell the agent to start with factory_route_task");
    if (!(replies.find((r) => r.id === 2)?.result?.tools || []).every((t) => t.annotations?.readOnlyHint === true)) fail("MCP tools must say that they only read");
    if (init?.protocolVersion !== "2025-06-18") fail(`MCP initialize must echo a supported protocolVersion, got ${init?.protocolVersion}`);
    const kitVersion = JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).version;
    if (init?.serverInfo?.version !== kitVersion) fail(`MCP serverInfo.version ${init?.serverInfo?.version} must equal package.json ${kitVersion}`);
    // A malformed message gets Invalid Request and the session goes on; a batch (2025-03-26) gets an array reply.
    const robust = mcpReplies(
      initLine("2025-11-25") +
        "null\n" +
        line({ id: 6, method: "ping" }) +
        line({ jsonrpc: "2.0", method: "tools/list" }) +
        "[]\n" +
        "[null]\n" +
        line({ jsonrpc: "2.0", id: 7, method: "notifications/initialized" }) +
        line([{ jsonrpc: "2.0", id: 4, method: "ping" }, { jsonrpc: "2.0", method: "notifications/initialized" }]) +
        line({ jsonrpc: "2.0", id: 5, method: "ping" }),
    ).replies;
    const parse = mcpReplies(initLine("2025-11-25") + "{\n").replies.find((r) => r.error?.code === -32700);
    if (!parse) fail("MCP must answer unparsable input with Parse error (-32700)");
    // MCP types an error id as string | number: an unknown id is omitted, never null.
    for (const r of [...robust.flat(), parse]) if (r && "id" in r && typeof r.id !== "string" && typeof r.id !== "number") fail(`MCP reply has an invalid id: ${JSON.stringify(r)}`);
    // Invalid Request: null, no jsonrpc "2.0" (id 6 kept), an empty batch, the null inside [null], a notification method sent with id 7.
    if (robust.flat().filter((r) => r?.error?.code === -32600).length !== 5) fail("MCP must answer every invalid message with Invalid Request (-32600)");
    for (const id of [6, 7]) if (!robust.some((r) => r.id === id && r.error?.code === -32600)) fail(`MCP must keep the valid id ${id} on an Invalid Request reply`);
    if (robust.some((r) => !Array.isArray(r) && r.result?.tools)) fail("MCP must not reply to a notification (tools/list without an id)");
    if (!robust.some((r) => Array.isArray(r) && r.length === 1 && r[0].id === 4)) fail("MCP must answer a batch with an array of the request replies only");
    if (!robust.some((r) => r.id === 5)) fail("MCP must keep serving after a malformed message");
    // Before 2025-11-25 an error id is required and typed string | number, so an id-less error is not sent (stderr note instead).
    const legacy = mcpReplies(initLine("2025-03-26") + "{\n" + "null\n" + "[]\n" + line([{ jsonrpc: "2.0", id: 8, method: "ping" }]) + line({ id: 9, method: "ping" }));
    if (legacy.replies.flat().some((r) => r?.error && !("id" in r))) fail("MCP must not send an id-less error under 2025-03-26");
    if (!legacy.replies.some((r) => Array.isArray(r) && r[0]?.id === 8) || !legacy.replies.some((r) => r.id === 9 && r.error?.code === -32600)) fail("MCP must still answer batches and requests with a valid id under 2025-03-26");
    if (!/not answered under 2025-03-26/.test(legacy.run.stderr || "")) fail("MCP must note unanswerable malformed input on stderr");
    // Since 2026-07-28 there is no handshake: each request names its version, and the server answers server/discover.
    const modern = (id, method, params = {}, version = "2026-07-28") => line({ jsonrpc: "2.0", id, method, params: { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": version, "io.modelcontextprotocol/clientCapabilities": {} } } });
    const now = mcpReplies(
      modern("d", "server/discover") + modern(1, "tools/list") + modern(2, "tools/call", { name: "factory_check_gate", arguments: { stage: "09" } }) + modern(3, "tools/list", {}, "2099-01-01") +
        modern(4, "initialize") + modern(5, "subscriptions/listen", { notifications: { toolsListChanged: true } }) + modern(6, "tools/call", { name: "toString" }) +
        line({ jsonrpc: "2.0", id: 7, method: "tools/list", params: { _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28" } } }) + line({ jsonrpc: "2.0", id: 8, method: "server/discover" }) + initLine("2025-06-18").replace('"id":1', '"id":9'),
    ).replies;
    const by = (id) => now.find((r) => r.id === id);
    for (const id of ["d", 1, 2, 5]) if (by(id)?.result?.resultType !== "complete" || by(id).result._meta?.["io.modelcontextprotocol/serverInfo"]?.version !== kitVersion) fail(`MCP 2026-07-28: every result is complete and names the server: ${JSON.stringify(by(id))?.slice(0, 300)}`);
    if (by("d").result.supportedVersions.join() !== "2026-07-28" || !by("d").result.instructions || !by("d").result.capabilities.tools) fail("MCP server/discover must name the version, the tools and the instructions");
    for (const id of ["d", 1]) if (!(by(id).result.ttlMs >= 0) || by(id).result.cacheScope !== "public") fail("MCP 2026-07-28: server/discover and tools/list say how long they may be kept");
    if (by(3)?.error?.code !== -32022 || by(3).error.data.supported.join() !== "2026-07-28" || by(3).error.data.requested !== "2099-01-01") fail("MCP must refuse a version it does not speak and name the one it does");
    for (const [id, code] of [[4, -32601], [6, -32602], [7, -32602], [8, -32601]]) if (by(id)?.error?.code !== code) fail(`MCP 2026-07-28: request ${id} must fail with ${code}, got ${JSON.stringify(by(id))?.slice(0, 300)}`);
    const heard = now.findIndex((r) => r.method === "notifications/subscriptions/acknowledged");
    if (heard < 0 || heard > now.indexOf(by(5)) || now[heard].params._meta["io.modelcontextprotocol/subscriptionId"] !== 5) fail("MCP must acknowledge a subscription before it ends it");
    if (by(9)?.result?.protocolVersion !== "2025-06-18" || by(9).result.resultType) fail("MCP must still serve a client that opens with initialize");
    const blank = mcpReplies(initLine("2025-11-25") + [{}, { task_description: "  " }, { task_description: 5 }].map((args, i) => line({ jsonrpc: "2.0", id: 20 + i, method: "tools/call", params: { name: "factory_route_task", arguments: args } })).join("")).replies.slice(1);
    if (blank.length !== 3 || blank.some((r) => !r.result?.isError || !r.result.content[0].text.includes("task_description"))) fail("factory_route_task must say that the task is missing");
    const unknown = mcpReplies(initLine("1999-01-01")).replies.find((r) => r.id === 1)?.result?.protocolVersion;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(unknown || "") || unknown === "1999-01-01") fail(`MCP must answer an unsupported protocolVersion with its own latest, got ${unknown}`);
  }

  function routedPaths(task) {
    const { run, out, replies } = mcpReplies(
      initLine("2025-11-25") + line({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "factory_route_task", arguments: { task_description: task } } }),
    );
    if (run.status !== 0 || !out.includes('\\"paths\\"')) fail(`route_task failed for "${task}" (status ${run.status}):\nstdout:\n${out.slice(0, 500)}\nstderr:\n${run.stderr || ""}`);
    return JSON.parse(replies.find((r) => r.id === 3).result.content[0].text).paths.map((p) => p.path);
  }
  // Routing matches whole words: a stopword or a short trigger inside a longer word must not displace the right pack.
  if (!routedPaths("FlutterFire with Firestore and FCM").includes("technologies/flutter/README.md")) {
    fail("FlutterFire must reach the Flutter platform and release checks");
  }
  const firebaseWeb = routedPaths("Build a React web application with Firebase and Firestore");
  if (firebaseWeb.includes("technologies/flutter/README.md") || !firebaseWeb.includes("technologies/react/README.md") || !firebaseWeb.includes("07-judgment/integration-engineering.md")) {
    fail("Firebase web work must reach React and integration guidance without selecting Flutter");
  }
  // Everyday words in the task must never push out the pack of the technology it names ("go" is also a verb, so it is exempt).
  const techSlugs = fs.readdirSync(path.join(KIT, "technologies"), { withFileTypes: true }).filter((d) => d.isDirectory() && !["go", "_pack-template"].includes(d.name)).map((d) => d.name);
  const techTitles = new Map(JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8")).entries.map((e) => [e.path, e.title]));
  // Each pack is asked for by its slug and by its product name ("aspnet core", "ASP.NET Core").
  const techTasks = techSlugs.flatMap((slug) => {
    const name = techTitles.get(`technologies/${slug}/README.md`).split(" — ")[0].replace(/\s*\(.*$/, "");
    return [[slug, `Add a new feature to our ${slug.replace(/-/g, " ")} project with tests`], [slug, `Plan ${name} schema migration and deployment`]];
  });
  const techReplies = mcpReplies(
    initLine("2025-11-25") + techTasks.map(([, task], i) => line({ jsonrpc: "2.0", id: 100 + i, method: "tools/call", params: { name: "factory_route_task", arguments: { task_description: task } } })).join(""),
  ).out;
  for (const [i, [slug, task]] of techTasks.entries()) {
    const reply = techReplies.split(/\r?\n/).find((l) => l.includes(`"id":${100 + i},`) || l.includes(`"id":${100 + i}}`));
    if (!reply?.includes(`technologies/${slug}/README.md`)) fail(`route "${task}" lost technologies/${slug}/README.md`);
  }
  // "React" is also a verb: the verb must not take the incident guide's place, and the library must still be found before "to".
  if (!routedPaths("Plan how to react to a security incident and deploy a fix").includes("07-judgment/incident-response.md")) {
    fail('route "Plan how to react to a security incident ..." lost the incident guide to the React pack');
  }
  const moveOff = routedPaths("Migrate our app from React to Vue");
  for (const slug of ["react", "vue"]) {
    if (!moveOff.includes(`technologies/${slug}/README.md`)) fail(`route "Migrate our app from React to Vue" lost technologies/${slug}/README.md`);
  }
  // Pack titles feed routing, so an everyday word in an agent pack's title would pull it into ordinary build tasks.
  for (const task of ["Build a React app", "Build a desktop app in CSS", "Build an ASP.NET Core API", "Rename the desktop menu being built"]) {
    if (routedPaths(task).some((p) => p.startsWith("agents/"))) fail(`route "${task}" opened an agent pack that the task does not name`);
  }
  if (routedPaths("add cursor pagination to the orders query").some((p) => p.startsWith("agents/"))) fail("a database cursor opened the page of the editor");
  if (routedPaths("show prices in the visitor's currency").includes("design-patterns/visitor/README.md")) fail("an ordinary word opened a design pattern");
  if (!routedPaths("use the visitor pattern for the tax rules").includes("design-patterns/visitor/README.md")) fail("a pattern asked for by name was not found");
  for (const [name, slug] of [["Grok", "cursor"], ["Devin", "windsurf"], ["Copilot", "github-copilot"], ["Claude Code", "claude-code"], ["Codex", "openai-codex"]]) {
    if (!routedPaths(`Set up project rules for ${name}`).includes(`agents/${slug}/README.md`)) fail(`route for "${name}" lost agents/${slug}/README.md`);
  }
  const reactive = routedPaths("review reactive diff guards");
  const guardsAt = reactive.indexOf("07-judgment/diff-guards.md");
  const reactAt = reactive.indexOf("technologies/react/README.md");
  if (guardsAt < 0 || (reactAt >= 0 && reactAt < guardsAt)) {
    fail('route "review reactive diff guards" lost the diff-guards guide or ranked React above it');
  }
  if (!routedPaths("Debugging intermittent failures").includes("07-judgment/verification-engineering.md")) {
    fail("Debugging must reach the reproduction and verification guidance");
  }
  if (!routedPaths("Resolve glossary terms and design decisions").includes("07-judgment/sad-adr.md")) {
    fail("Unresolved design questions must reach decision guidance");
  }
  if (routedPaths("Design a Flutter app").includes("07-judgment/sad-adr.md")) {
    fail("A generic design request must not select the decision guide");
  }
  const rustRoute = routedPaths("Laravel for Rust");
  if (!rustRoute.includes("technologies/laravel-rust/README.md") || !rustRoute.includes("technologies/rust/README.md")) {
    fail(`route "Laravel for Rust" lost laravel-rust or rust pack:\n${rustRoute.slice(0, 800)}`);
  }
  if (routedPaths("Format a CSV file").includes("technologies/laravel-go/README.md")) {
    fail('route "Format a CSV file" matched laravel-go through a substring');
  }
  const insideWords = routedPaths("interpret the capture scenarios");
  for (const p of ["system-design/cap-and-tradeoffs/README.md", "business-domains/erp-enterprise/README.md", "07-judgment/mobile-release.md"]) {
    if (insideWords.includes(p)) fail(`route "interpret the capture scenarios" matched ${p} through a trigger inside a word`);
  }
  // A parent-stack task keeps its pack; edition packs (laravel-go, laravel-rust) need their own phrase.
  const laravelRoute = routedPaths("Implement Laravel security");
  if (!laravelRoute.includes("technologies/laravel/README.md") || laravelRoute.includes("technologies/laravel-go/README.md")) {
    fail('route "Implement Laravel security" lost the Laravel pack or matched the Laravel for Go edition');
  }
  if (!routedPaths("Build a Laravel for Go API").includes("technologies/laravel-go/README.md")) {
    fail('route "Build a Laravel for Go API" lost the laravel-go pack');
  }
  if (!routedPaths("Laravel for Rust queue worker").includes("technologies/laravel-rust/README.md")) {
    fail('route "Laravel for Rust queue worker" lost the laravel-rust pack');
  }
  if (!routedPaths("laravel-go middleware").includes("technologies/laravel-go/README.md")) {
    fail('route "laravel-go middleware" lost the laravel-go pack');
  }
  const dotnetRoute = routedPaths("Build a .NET API");
  if (dotnetRoute.includes("technologies/dotnet-maui/README.md") || !dotnetRoute.includes("technologies/dotnet/README.md")) {
    fail('route "Build a .NET API" matched .NET MAUI on the shared ".net" trigger or lost the .NET pack');
  }
  const roomRoute = routedPaths("Android app with Room database");
  if (!roomRoute.includes("technologies/android-room/README.md")) fail('route "Android app with Room database" lost the android-room pack');
  if (!routedPaths("use Room for the local database").includes("technologies/android-room/README.md")) fail('route "use Room for the local database" lost the android-room pack');
  for (const task of ["show the free rooms of the hotel", "add a chat room"]) {
    if (routedPaths(task).includes("technologies/android-room/README.md")) fail(`route "${task}" brought the android-room pack`);
  }
  // ".net" starts with punctuation, so it must still match inside "asp.net".
  const aspRoute = routedPaths("Build an ASP.NET Core API");
  const dotnetHit = ["technologies/dotnet/README.md", "technologies/dotnet-maui/README.md"].some((p) => aspRoute.includes(p));
  if (!aspRoute.includes("technologies/aspnet-core/README.md") || !dotnetHit) {
    fail('route "Build an ASP.NET Core API" lost the ASP.NET Core pack or every ".net" pack');
  }
  // Keyword rules: inside or longer words must not fire; real inflections and spellings must.
  for (const task of ["write a specific explanation today", "format dates with dayjs", "plant inventory initials"]) {
    const route = routedPaths(task);
    for (const p of ["09-CI-CD.md", "00-USAGE.md", "07-judgment/build-card.md"]) {
      if (route.includes(p)) fail(`route "${task}" added ${p} through a keyword inside a word`);
    }
  }
  for (const [task, p] of [["issue refunds from checkout", "07-judgment/payments.md"], ["add an SVG diagram to the landing page", "07-judgment/explanatory-figures.md"], ["debug the failing login handler", "07-judgment/build-card.md"], ["set up cicd for the backend", "09-CI-CD.md"], ["planning a new product", "00-USAGE.md"], ["project initialization", "00-USAGE.md"]]) {
    if (!routedPaths(task).includes(p)) fail(`route "${task}" lost ${p}`);
  }
  for (const task of ["fix long-term memory growth in the image worker", "measure long-term memory for the image worker in megabytes", "remember me checkbox on the login page"]) {
    if (routedPaths(task).includes("07-judgment/ai-engineering.md")) fail(`route "${task}" took a memory task for an AI task`);
  }
  if (/technologies\/dotnet(-maui)?\/README\.md/.test(routedPaths("point DNS for api.example.net at the new server"))) {
    fail('route "point DNS for api.example.net ..." matched a .NET pack through a domain name');
  }

  // People ask in everyday words, not in guide titles. Each task must bring its guide among the first five, and a task
  // without a guide must say "weak", so the agent chooses by meaning instead of trusting a chance word.
  const everyday = [
    ["Write a Go service with tests", "technologies/go/README.md"],
    ["our app does the same as another famous app, can they sue us", "07-judgment/ownership.md"],
    ["check the trademark of our product name", "07-judgment/ownership.md"],
    ["which open source licenses may we use", "07-judgment/ownership.md"],
    ["write a test for the cart total", "code-quality/testability-and-tests/README.md"],
    ["server went down last night", "07-judgment/incident-response.md"],
    ["add an audit log", "07-judgment/threat-modeling.md"],
    ["let sellers see their earnings", "07-judgment/payments.md"],
    ["Help me write a proposal for Upwork", "07-judgment/freelance.md"],
    ["Improve Core Web Vitals", "07-judgment/dsa-performance.md"],
    ["Add keyboard navigation", "company/ux-ui-designer/README.md"],
    ["fix the typo in the price", "07-judgment/payments.md"],
    ...["bank account number", "IBAN", "payout address", "invoice due date", "tax ID"].map((value) => [`Fix a typo in the ${value}`, "07-judgment/payments.md"]),
    ["there is a typo in the delivery address", "07-judgment/data-protection.md"],
    ["customers cannot log in since this morning", "07-judgment/build-card.md"],
    ["add a public API for partners", "07-judgment/api-design.md"],
    ["rename a database column without downtime", "07-judgment/database-engineering.md"],
    ["our bundle is too big", "07-judgment/dsa-performance.md"],
    ["add video calls", "07-judgment/realtime.md"],
    ["the build takes 20 minutes", "09-CI-CD.md"],
    ["find why memory keeps growing", "07-judgment/dsa-performance.md"],
    ["Build a REST API in Go", "technologies/go/README.md"],
    ["write unit tests for a service", "code-quality/testability-and-tests/README.md"],
    ["add login and password reset", "07-judgment/threat-modeling.md"],
    ["let admins upload images", "07-judgment/threat-modeling.md"],
    ["add an AI chat feature", "07-judgment/ai-engineering.md"],
    ["summarize documents with an LLM", "07-judgment/ai-engineering.md"],
    ["add long-term memory to the support agent", "07-judgment/ai-engineering.md"],
    ["implement long-term memory", "07-judgment/ai-engineering.md"],
    ["are we overengineering this", "07-judgment/system-design.md"],
    ["sketch capacity for the system", "07-judgment/system-design.md"],
    ["forecast load and growth", "07-judgment/system-design.md"],
    ["make sure the app can handle more users next year", "07-judgment/system-design.md"],
    ["let the assistant remember what the user told it last week", "07-judgment/ai-engineering.md"],
    ["write a PRD", "01-STEPS.md"],
    ["write the privacy policy", "07-judgment/compliance-ethics-risk.md"],
    ["let users delete their account", "07-judgment/data-protection.md"],
    ["accessibility audit of our app", "company/ux-ui-designer/README.md"],
    ["set up docker for local development", "07-judgment/test-environments.md"],
    ["write acceptance criteria for a user story", "company/business-analyst/README.md"],
    ["estimate how long the epic takes", "07-judgment/change-sizing.md"],
    ["update outdated npm packages", "07-judgment/packages.md"],
    ["the page is slow", "07-judgment/dsa-performance.md"],
    ["import customers from a CSV file", "07-judgment/data-pipelines.md"],
    ["translate the app to French", "07-judgment/languages.md"],
    ["run a nightly cron job", "system-design/asynchronism/README.md"],
    ["remove dead code", "07-judgment/codebase-health.md"],
    ["open a pull request", "07-judgment/human-code-review.md"],
    ["fix the failing GitHub Actions workflow", "09-CI-CD.md"],
    ["prevent SQL injection", "code-quality/secure-coding/README.md"],
    ["production is down", "07-judgment/incident-response.md"],
    ["add monthly subscriptions", "07-judgment/payments.md"],
    ["two people booked the same seat", "07-judgment/booking.md"],
    ["notify users in real time", "07-judgment/realtime.md"],
    ["the checkout test fails sometimes", "07-judgment/verification-engineering.md"],
    ["hand this task to another agent", "07-judgment/delegation.md"],
    ["publish our SDK to npm", "07-judgment/library-publishing.md"],
    ["ship the release to production", "09-CI-CD.md"],
    ["we go live tomorrow", "09-CI-CD.md"],
    ["I have an idea for a dog walking app", "01-STEPS.md"],
    ["users should see only their own orders", "07-judgment/threat-modeling.md"],
    ["send a welcome email", "07-judgment/integration-engineering.md"],
    ["create a logo", "company/ux-ui-designer/README.md"],
    ["users complain the app is confusing", "company/ux-ui-designer/README.md"],
    ["review this PR", "07-judgment/human-code-review.md"],
    ["how do I start", "00-USAGE.md"],
    ["write documentation for the API", "07-judgment/api-design.md"],
    ["protect the admin page", "07-judgment/threat-modeling.md"],
    ["set up continuous integration", "09-CI-CD.md"],
    ["change the subscription plan", "07-judgment/payments.md"],
    ["implement refunds", "07-judgment/payments.md"],
    ["fix a bug", "07-judgment/build-card.md"],
    ["fix a bug in the project-ui prototype", "04-FEATURE_SDLC.md"],
    ["use the prototype design pattern to clone cards in project-ui", "design-patterns/prototype/README.md"],
    ["add Stripe checkout and refunds", "07-judgment/payment-gateways.md"],
    ["limit how many requests a client can make", "07-judgment/api-design.md"],
    ["users say the app logs them out every few minutes", "07-judgment/threat-modeling.md"],
    ["send a reminder on WhatsApp before each appointment", "07-judgment/integration-engineering.md"],
    ["make the site show up in Google", "07-judgment/seo-geo.md"],
    ["make a promo video for our app", "07-judgment/product-video.md"],
    ["I want a video that shows how the product works", "07-judgment/product-video.md"],
    ["add subtitles to the video on the landing page", "07-judgment/product-video.md"],
    ["prepare the app store screenshots", "07-judgment/product-images.md"],
    ["we need an image for our product", "07-judgment/product-images.md"],
    ["the link preview has no picture, add an og image", "07-judgment/product-images.md"],
    ["render videos with remotion", "technologies/remotion/README.md"],
    ["how do we get our first users", "company/growth-marketer/README.md"],
    ["launch on product hunt", "company/growth-marketer/README.md"],
    ["which framework should I use", "07-judgment/stack-selection.md"],
    ["support Arabic", "languages/arabic/README.md"],
    ["the build is red", "09-CI-CD.md"],
    ["send me an alert when something breaks", "07-judgment/incident-response.md"],
    ["copy the design of this website", "07-judgment/compliance-ethics-risk.md"],
    ["review the security of our app", "company/security-engineer/README.md"],
    ["split the monolith into services", "07-judgment/architecture-patterns.md"],
    ["may we use this library's licence", "07-judgment/packages.md"],
    ["how much should we charge", "company/finance-legal/README.md"],
    ["rename a column without downtime", "07-judgment/database-engineering.md"],
    ["show the app in German", "languages/german/README.md"],
    ["users can book a table", "07-judgment/booking.md"],
    ["the customer was charged twice", "07-judgment/payments.md"],
    ["convert dollars to euros on the product page", "07-judgment/payments.md"],
    ["the domain does not open", "company/devops-engineer/README.md"],
    ["rotate the database password", "07-judgment/data-protection.md"],
    ["change our signing key", "07-judgment/session-secret-rotation.md"],
    ["my page loads slowly", "07-judgment/dsa-performance.md"],
    ["the dashboard takes forever to load", "07-judgment/dsa-performance.md"],
    ["let a manager see only his own team", "07-judgment/threat-modeling.md"],
    ["keep a log of who changed what", "07-judgment/threat-modeling.md"],
    ["chat between buyer and seller", "07-judgment/realtime.md"],
    ["show a notification badge live", "07-judgment/realtime.md"],
    ["two editors overwrite each other's changes", "07-judgment/database-engineering.md"],
    ["restore yesterday's data", "07-judgment/data-protection.md"],
    ["blind people cannot use the menu", "company/ux-ui-designer/README.md"],
    ["we got hacked", "07-judgment/incident-response.md"],
    ["back up the database", "07-judgment/data-protection.md"],
    ["we want customers in Germany", "07-judgment/markets.md"],
    ["users in another time zone see the wrong hour", "07-judgment/database-engineering.md"],
    ["add a chat bot that answers from our docs", "07-judgment/ai-engineering.md"],
    ["make the homepage rank on google", "07-judgment/seo-geo.md"],
    ["rename the column status to state in orders", "07-judgment/database-engineering.md"],
    ["our api returns 500 when the cart is empty", "07-judgment/build-card.md"],
    ["finish the day", "08-IMPLEMENTATION-DAY.md"],
    ["can you add a wishlist to the shop", "07-judgment/build-card.md"],
    ["sync our stock with shopify", "07-judgment/integration-engineering.md"],
    ["show an error when the card is declined", "07-judgment/payments.md"],
    ["let parents see the grades of their kids", "07-judgment/data-protection.md"],
    ["hide the prices for guests", "07-judgment/threat-modeling.md"],
    ["write a C# service", "technologies/csharp/README.md"],
  ];
  const noGuide = ["use your best judgment to pick a color", "track the stage of each deal", "add John to the team", "add a new developer to the project", "show me the way", "Fix a typo on the payment page", "fix a typo on the account page", "fix a typo in the phone number field label", "there is a typo in the signup button", "the answers page needs a search box", "improve the search results", "say hello", "rename the logo file", "fix a typo in the footer", "Change the text on the login page", "change the login button text", "Please reword the headline of the home page", "improve the wording of the empty state", "update the copy on the sign up page", "change the label of the profile tab to About me", "rename the login button to Sign in", "Fix a typo in the README", "what time is it in Cairo", "go back to the list screen", "write a press release", "review the press kit", "correct the email in the footer", "log inventory counts each night", "calculate the shipping cost", "greet visitors in Germany"];
  const callAll = (name, argList) => {
    const { replies } = mcpReplies(initLine("2025-11-25") + argList.map((args, i) => line({ jsonrpc: "2.0", id: 1000 + i, method: "tools/call", params: { name, arguments: args } })).join(""));
    return argList.map((_, i) => replies.find((r) => r.id === 1000 + i)?.result);
  };
  const unknownSubject = callAll("factory_route_task", [{ task_description: "tune the violin" }])[0].content[0].text;
  if (!/"match": "weak"/.test(unknownSubject) || !/research it on official sources/.test(unknownSubject)) fail("a subject the kit does not know must send the agent to research it, not end the work (SF-65)");
  const routed = callAll("factory_route_task", [...everyday.map(([task]) => task), ...noGuide].map((task_description) => ({ task_description }))).map((r) => JSON.parse(r.content[0].text));
  everyday.forEach(([task, want], i) => {
    const found = [...routed[i].paths.filter((p) => p.always), ...routed[i].paths.filter((p) => !p.always).slice(0, 5)].map((p) => p.path);
    if (!found.includes(want) || routed[i].match !== "strong") fail(`route "${task}" (${routed[i].match}) lost ${want}; it brought ${found.join(", ") || "nothing"}`);
  });
  noGuide.forEach((task, i) => {
    const { match, paths } = routed[everyday.length + i];
    if (/typo|\b(?:text|wording|headline|label|copy|rename the login)\b/.test(task) ? match !== "routine" || paths.length : match !== "weak") fail(`route "${task}" is not what it is (${match}): ${JSON.stringify(paths)}`);
  });

  // Every extra path costs the agent attention, so a clear task gets few of them and never the two general documents.
  const clear = routed.slice(0, everyday.length);
  const perTask = clear.reduce((sum, r) => sum + r.paths.filter((p) => !p.always).length, 0) / clear.length;
  if (perTask > 2.5) fail(`a clear everyday task gets ${perTask.toFixed(1)} paths to choose from on average; more than 2.5 buries the right one`);
  if (clear.some((r) => r.paths.some((p) => ["ARCHITECTURE.md", "07-judgment/README.md"].includes(p.path)))) fail("a clear task must not be sent to the general documents too");

  const { sensitive, implement: implementation } = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8")).routes).map(([id, route]) => [id, route.map((r) => r.path)]));
  // The documents ARCHITECTURE.md § 1 says to always read come along, and look-alike words bring nothing that belongs elsewhere.
  const alwaysRead = [
    ["start a day of implementation", ["08-IMPLEMENTATION-DAY.md", "07-judgment/code-quality.md"], /^01-/],
    ["plan a new booking product", ["00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md", "07-judgment/business-domains.md", "07-judgment/markets.md", "07-judgment/booking.md"], /^08-/],
    ["implement a payment feature", ["07-judgment/build-card.md", "07-judgment/code-quality.md", "07-judgment/compliance-ethics-risk.md", "07-judgment/markets.md", "07-judgment/payments.md"], /^0[01]-/],
    ["fix a bug in the project-ui prototype", ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md"], /design-patterns|code-quality\.md/],
    ["change the subscription plan", ["07-judgment/payments.md"], /^0[0-2]-/],
    ["plan and implement an online shop with Stripe payments", ["01-STEPS.md", "07-judgment/build-card.md", "07-judgment/payments.md", "07-judgment/payment-gateways.md"], /^languages/],
    ["implement a payment feature", ["docs/SECURITY.md", "docs/COMPLIANCE.md"], /^03-/],
    ["add Stripe checkout", ["docs/SECURITY.md", "docs/COMPLIANCE.md", "07-judgment/compliance-ethics-risk.md", "07-judgment/markets.md", "07-judgment/payments.md"], /^0[0-6]-/],
    ["let customers change their billing details", ["docs/SECURITY.md", "07-judgment/compliance-ethics-risk.md"], /^0[0-6]-/],
    ["add a login page", ["docs/SECURITY.md", "07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ["add a payment feature", ["07-judgment/build-card.md", "docs/SECURITY.md", "07-judgment/markets.md", "07-judgment/payments.md"], /^0[0-6]-/],
    ["let admins grant users access to projects", ["docs/SECURITY.md", "docs/COMPLIANCE.md", "07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ["allow team members to change roles", ["docs/SECURITY.md", "docs/COMPLIANCE.md", "07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ["pay vendors by bank transfer", ["docs/SECURITY.md", "docs/COMPLIANCE.md", "07-judgment/payments.md"], /^0[0-6]-/],
    ["log users out after 30 minutes", ["docs/SECURITY.md", "07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ["store patients' medical records", ["docs/SECURITY.md", "07-judgment/data-protection.md"], /^0[0-6]-/],
    ["prevent SQL injection", ["docs/SECURITY.md", "code-quality/secure-coding/README.md"], /^0[0-6]-/],
    ...["Add OAuth with Google", "log in with Apple", "support SAML", "rotate the JWT signing key"].map((task) => [task, ["docs/SECURITY.md", "07-judgment/threat-modeling.md"], /^0[0-6]-/]),
    ...["Export customer email addresses to CSV", "import users from the old system", "show patient records on the dashboard", "check passports at sign-up"].map((task) => [task, ["docs/SECURITY.md", "07-judgment/data-protection.md"], /^0[0-6]-/]),
    ...["Update prices in the database", "add a discount code field", "set the default currency to EUR"].map((task) => [task, ["docs/SECURITY.md", "07-judgment/payments.md"], /^0[0-6]-/]),
    ...["sort products by price", "design the user interface", "write a user story", "copy the user guide", "update the user settings page", "add a sign-in sheet for the meeting", "import a component library", "As a designer, I want to export my drawings"].map((task) => [task, [], /SECURITY|studio-company/]),
    ["As a product manager write a PRD", ["07-judgment/studio-company.md", "company/product-manager/README.md", "company/product-manager/playbook.md", "01-STEPS.md"], /SECURITY/],
    ["As a frontend developer implement the settings page", ["07-judgment/studio-company.md", "company/frontend-engineer/README.md", "07-judgment/build-card.md"], /SECURITY/],
    ["You are our senior QA engineer; test the search", ["company/qa-engineer/README.md", "company/qa-engineer/playbook.md"], /SECURITY/],
    ...["Export all email addresses", "Let customers change their email address", "Store home addresses", "Share my location", "Ask for the date of birth", "Upload a CV"].map((task) => [task, [...sensitive, "07-judgment/data-protection.md"], /^0[0-6]-/]),
    ...["Take a deposit", "add a purchase button", "pay in installments"].map((task) => [task, [...sensitive, "07-judgment/payments.md"], /^0[0-6]-/]),
    ...["Only managers can approve orders", "Ban a user", "Make the project private to the team"].map((task) => [task, [...sensitive, "07-judgment/threat-modeling.md"], /^0[0-6]-/]),
    ...["correct the email in the footer", "show a tip about shortcuts", "resume the download", "track the package location", "read the contract test output", "rename the account variable", "move the address bar"].map((task) => [task, [], /SECURITY/]),
    ...["Implement facial recognition", "Implement GPS tracking", "Track the location of drivers"].map((task) => [task, [...sensitive, "07-judgment/data-protection.md"], /^0[0-6]-/]),
    ...["Implement salary changes", "Let buyers get their cash back", "Give the cashier a five percent commission", "Release the hold on a card payment", "Add a field for CD prices"].map((task) => [task, [...sensitive, "07-judgment/payments.md"], /^0[0-69]-/]),
    ...["Send a text message with a code when someone logs in", "Two step verification", "Share a file with a private link", "Let parents manage their kids' accounts", "Verify the user's age"].map((task) => [task, [...sensitive, "07-judgment/threat-modeling.md"], /^0[0-6]-/]),
    ...["Let users donate to charity", "Accept cryptocurrency", "Split the bill between friends"].map((task) => [task, [...sensitive, "07-judgment/payments.md"], /^0[0-6]-/]),
    ...["Add a chat between doctors and patients", "Record phone calls with clients", "Send marketing emails to customers", "Add a cookie consent banner"].map((task) => [task, [...sensitive, "07-judgment/data-protection.md"], /^0[0-6]-/]),
    ...["Log out the result to the console", "Bake cookie recipes page", "Rename the bill of materials table", "Add a method call with two arguments"].map((task) => [task, [], /SECURITY/]),
    ...["let kids under 13 create profiles", "show doctors the notes of their patients", "log every request body for debugging", "let teachers message pupils", "use an LLM to screen job applicants", "save the full request payload in the logs", "let teenagers join the forum"].map((task) => [task, [...sensitive, "07-judgment/data-protection.md"], /^0[0-6]-/]),
    ["let users tip the driver", [...sensitive, "07-judgment/payments.md"], /^0[0-6]-/],
    ...["log the response time of every request", "show under 15 items per page", "message the user interface team lead about fonts", "add a tip about shortcuts", "rank the search results", "keep the bundle under 15 kB", "keep the response under 13 ms", "let children components override the padding", "append children to the tree node", "add a tip of the day to the dashboard", "let the cart call the user service", "rate limit the candidate search", "add a screen for students"].map((task) => [task, [], /SECURITY/]),
    ["Let customers change their PIN", [...sensitive, "07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ...["Fix a crash on launch", "Resolve a regression in React", "Fix the broken links in my live app", "The search does not work"].map((task) => [task, implementation, /SECURITY|^0[0-69]-/]),
    ...["Fix the typos in the header and the footer", "correct the spelling and grammar in the readme"].map((task) => [task, [], /[^]/]),
    ...["add Stripe subscription payments", "add a refund button", "set up a payment webhook"].map((task) => [task, [...implementation, ...sensitive, "07-judgment/payments.md"], /^0[0-69]-/]),
    ["fix a typo and deploy to production", ["09-CI-CD.md"], /^0[0-6]-/],
    ["correct spelling and delete customer records", ["07-judgment/data-protection.md"], /^0[0-6]-/],
    ["Fix the checkout button", [...implementation, ...sensitive, "07-judgment/payments.md"], /^0[0-69]-/],
    ...["Fix the typo in the README", "Resolve the merge conflict", "take a crash course in go", "Resolve a customer dispute", "Pin the header to the top"].map((task) => [task, [], /SECURITY|^0[0-689]-/]),
    ...["estimate how long this feature takes", "split this ticket", "plan the next sprint"].map((task) => [task, ["07-judgment/change-sizing.md"], /SECURITY|^0[0-689]-/]),
    ["Show the release date on each movie page", ["07-judgment/build-card.md"], /SECURITY|^0[0-69]-/],
    ...["The prototype crashes on my phone", "The back button in our prototype does nothing"].map((task) => [task, ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md", "03-PROTOTYPE.md"], /SECURITY/]),
    ...["Set up automatic builds every night", "Automatically publish my site after each change"].map((task) => [task, ["09-CI-CD.md"], /^0[0-8]-/]),
    ...["I want to build a dog walking app", "I want to build an app for my bakery", "I want to build a marketplace", "Build a booking platform for barbers", "help me create an online store"].map((task) => [task, ["00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md"], /^0[89]-/]),
    ...["I want to build a settings page", "create a store locator page", "make a chat widget for our website", "build a redux store", "make a test app for the SDK in our repo", "create an app icon", "build the app"].map((task) => [task, [], /^0[0-3]-/]),
    ...["Draw up requirements for my new store", "I want to start an online shop in Canada", "Help me map out my new business"].map((task) => [task, ["00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md"], /SECURITY|^0[89]-/]),
    ...["I need an app for booking lessons", "we want a platform for tutors", "I'd like a website for my bakery"].map((task) => [task, ["00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md"], /^0[89]-/]),
    ...["Add pagination to the orders API", "Add CSV export", "Add a search bar", "add search to the orders page", "add a public profile page"].map((task) => [task, ["07-judgment/build-card.md", "07-judgment/code-quality.md"], /SECURITY|^0[0-69]-/]),
    ...["Change the color of the payment button", "make the refund label bold"].map((task) => [task, [], /SECURITY|^freelance|markets|integration-engineering/]),
    ...["Change the color of the checkout button", "make the login button bigger", "align the price labels"].map((task) => [task, [], /SECURITY|^0[0-689]-/]),
    ...["Change the color of the checkout button and add a refund", "change the size of the deposit"].map((task) => [task, sensitive, /^0[0-6]-/]),
    // Words with which somebody buys, agrees or signs in differently are more than words.
    ...["Change the text of the checkout button", "change the text of the cookie banner", "change the wording of the consent form", "change the text on the login page and let guests in", "update the wording of the privacy notice"].map((task) => [task, sensitive, /^0[0-6]-/]),
    ...["translate the login page", "translate the text on the sign up page into French"].map((task) => [task, ["07-judgment/languages.md"], /SECURITY|^0[0-689]-/]),
    ["translate the privacy notice", sensitive, /^0[0-6]-/],
    ["rewrite the copy of the landing page", ["07-judgment/seo-geo.md"], /SECURITY|^0[0-689]-/],
    ["Act as our finance director", ["company/finance-legal/playbook.md"], /^0[0-689]-/],
    ["Fix a bug in project-ui when cloning objects", ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md"], /code-quality\.md/],
    ["Fix the broken Next.js page in the project-ui prototype", ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md"], /^technologies\/|^09-|code-quality\.md/],
    ["the Tailwind layout of our prototype is broken on mobile", ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md"], /^technologies\/|^09-/],
    ...["start a new Next.js app", "create a new Next.js project", "begin a new Node.js app", "scaffold a new Vue.js web app", "start a new ASP.NET Core project", "start a new project in Next.js", "I want to build a Next.js app for dog walkers", "bootstrap a new Laravel application"].map((task) => [task, ["00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md"], /^08-/]),
    ...["create a new settings page in the Next.js app", "build a new API endpoint for the Node.js app", "add a new form to our Vue.js app"].map((task) => [task, ["07-judgment/build-card.md"], /^01-STEPS|^02-DELIVERY/]),
    ["Design a checkout screen in project-ui", ["03-PROTOTYPE.md", ...sensitive, "07-judgment/payments.md"], /^0[48]-/],
    ["Change the header of the prototype", ["03-PROTOTYPE.md"], /SECURITY|^0[48]-/],
    ...["fix broken button in planning repo mockup", "fix broken button in the planning repository prototype", "the wireframe does not open"].map((task) => [task, ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md"], /^0[0-29]-|code-quality|business-domains|markets/]),
    ["design a mockup of the settings screen", ["03-PROTOTYPE.md"], /^0[0-2489]-/],
    ["update a document in the planning repository", [], /^0[01]-/],
    ["start planning our delivery app", ["00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md"], /^0[89]-/],
    ["pay down technical debt", ["07-judgment/codebase-health.md"], /payments|SECURITY/],
    ["add dark mode", ["company/ux-ui-designer/README.md"], /SECURITY/],
    ...[["site down!!!", "07-judgment/incident-response.md"], ["seo", "07-judgment/seo-geo.md"], ["make it look nicer", "company/ux-ui-designer/README.md"], ["whats the best database for this", "07-judgment/stack-selection.md"], ["clean up the code", "07-judgment/codebase-health.md"]].map(([task, guide]) => [task, [guide], /SECURITY/]),
    ["our docs are outdated", [], /packages\.md|^0[0-6]-/],
    ...[["schedule posts to instagram", "07-judgment/integration-engineering.md"], ["update the outdated packages", "07-judgment/packages.md"], ["we keep making the same mistake", "07-judgment/codebase-health.md"], ["add a new app icon", "company/ux-ui-designer/README.md"]].map(([task, guide]) => [task, [guide], /SECURITY|^0[0-6]-/]),
    ...["add a new product page", "add a new project card to the dashboard"].map((task) => [task, ["07-judgment/build-card.md"], /^0[0-6]-/]),
    ...["build a prototype and implement the backend", "implement the API, then design the prototype"].map((task) => [task, ["03-PROTOTYPE.md", "07-judgment/build-card.md", "07-judgment/code-quality.md"], /^0[0-2]-/]),
    ["build a prototype and show it to the client", ["03-PROTOTYPE.md"], /^08-/],
    ...["Fix a typo in the payment recipient", "fix a typo in the refund destination"].map((task) => [task, sensitive, /^0[0-6]-/]),
    // Several wishes in one task: each brings its own route, and none switches off the route of another.
    ...["update the readme and add a search bar", "Change the headline to 'Prototype' and add a search bar", "write the privacy policy and add a dark mode toggle", "resolve the merge conflict and fix the broken search", "write documentation for the API and add rate limiting", "rename the Save button to Keep and fix the crash behind it"].map((task) => [task, implementation, /^0[0-69]-/]),
    ...["the search does not work, fix it and deploy to production", "the export button does nothing; repair it and release a new version", "Fix the date picker. Then publish the new version.", "create a landing page, connect the domain and go live"].map((task) => [task, [...implementation, "09-CI-CD.md"], /SECURITY|^0[0-6]-/]),
    ...["fix the spelling in the docs and add a refund button", "fix a typo in the header and add a payment method", "remove the old banner and let members pause their subscription"].map((task) => [task, [...implementation, ...sensitive, "07-judgment/payments.md"], /^0[0-69]-/]),
    ...["translate the login page and add password reset", "make the login button bigger, add two-factor login", "when a customer signs in, show the last order"].map((task) => [task, [...implementation, ...sensitive], /^0[0-69]-/]),
    ["align the header and stop people from logging in twice", [...sensitive, "07-judgment/threat-modeling.md"], /^0[0-69]-/],
    ["reword the welcome message and store the visitor's IP address", [...sensitive, "07-judgment/data-protection.md"], /^0[0-69]-/],
    ["let strangers in", [...sensitive, "07-judgment/threat-modeling.md"], /^0[0-69]-/],
    ["plan a new marketplace, build the login page and deploy it", ["01-STEPS.md", ...implementation, ...sensitive, "09-CI-CD.md"], /^03-/],
    ["I want to build a tutoring marketplace and design the prototype first", ["01-STEPS.md", "03-PROTOTYPE.md"], /SECURITY|^0[489]-/],
    ...["update the prototype and the backend", "fix the prototype and repair the backend", "Build a prototype. The backend API returns 500.", "change the prototype and fix the production bug", "design a wireframe for the profile screen, then add the endpoint for it"].map((task) => [task, implementation, /SECURITY|^09-/]),
    ["design a mockup of the cart and add a coupon field to the real checkout", ["03-PROTOTYPE.md", ...implementation, ...sensitive, "07-judgment/payments.md"], /^09-/],
    ["fix the prototype and test it on mobile", ["04-FEATURE_SDLC.md", "08-IMPLEMENTATION-DAY.md"], /SECURITY|^09-|code-quality\.md/],
    ["add Stripe checkout, an AI chat bot, Arabic and table booking", [...implementation, ...sensitive, "07-judgment/payments.md", "07-judgment/payment-gateways.md", "07-judgment/ai-engineering.md", "languages/arabic/README.md", "07-judgment/booking.md"], /^0[0-69]-/],
    ["speed up the dashboard, let users export their data and add Google login", [...implementation, ...sensitive, "07-judgment/dsa-performance.md", "07-judgment/data-protection.md", "07-judgment/threat-modeling.md"], /^0[0-69]-/],
    // One wish with "and" in it stays one.
    ...["fix the crash when users open and close the menu", "add search and filters to the products page"].map((task) => [task, implementation, /SECURITY|^0[0-69]-/]),
    ...["design and build a prototype of the menu", "design a mockup with a header and a footer"].map((task) => [task, ["03-PROTOTYPE.md"], /SECURITY|^0[489]-/]),
    ["payment integration for an online casino", ["freelance/projects/licensed-gambling-payment-integration/README.md"], /^0[0-6]-/],
    ["which payment gateway works in Egypt", [...sensitive, "07-judgment/payment-gateways.md"], /gambling/],
    ["email not sending", ["07-judgment/build-card.md", "07-judgment/integration-engineering.md"], /^0[0-6]-/],
    ["can u add stripe pls", ["07-judgment/build-card.md", ...sensitive, "07-judgment/payment-gateways.md"], /^0[0-6]-/],
    ...["new idea: uber for dog walkers", "i want to sell courses online"].map((task) => [task, ["01-STEPS.md", "07-judgment/markets.md"], /^0[3-689]-/]),
    ["hide the salary field from recruiters", ["07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ["hide the banner from the home page", [], /threat-modeling|SECURITY/],
    ["users can see each other's invoices", ["07-judgment/threat-modeling.md"], /^0[0-6]-/],
    ["send a weekly email digest to users", ["07-judgment/integration-engineering.md", "company/growth-marketer/README.md"], /^0[0-6]-/],
    ...["make the site work offline", "turn our web app into a PWA", "let users install the site on their home screen", "the service worker serves an old version"].map((task) => [task, ["technologies/pwa/README.md"], /SECURITY/]),
    ...["should this be a monorepo", "how many repositories does a small booking site need", "do I have to separate the frontend and the backend", "can we keep everything in one codebase"].map((task) => [task, ["02-DELIVERY.md"], /SECURITY/]),
    // The words of both, in a task about something else.
    ...["count how many folders the export creates", "split the frontend bundle by route", "make the Python CLI installable with pipx", "change the copy on the home screen", "add a link to our github page", "install the webpack plugin", "split the frontend and backend logs by severity"].map((task) => [task, [], /technologies\/pwa|02-DELIVERY/]),
    ["design an onboarding flow", ["company/ux-ui-designer/README.md"], /SECURITY/],
    ["document our API", ["07-judgment/api-design.md"], /SECURITY/],
    ["make the buttons bigger on mobile", ["company/ux-ui-designer/README.md"], /SECURITY/],
    ["start work on the next ticket", ["08-IMPLEMENTATION-DAY.md"], /SECURITY/],
    ["seed the database with sample users", ["07-judgment/database-engineering.md"], /^0[0-6]-/],
    ["plan the migration to Postgres", ["07-judgment/database-engineering.md"], /^0[0-6]-/],
    ["fix the data pipeline", ["07-judgment/data-pipelines.md"], /^09-/],
    ["create an accessible prototype", ["03-PROTOTYPE.md"], /design-patterns/],
    ["use the prototype pattern to clone objects", ["design-patterns/prototype/README.md"], /^03-/],
    ["Go REST API", ["technologies/go/README.md", "07-judgment/api-design.md"], /^0[0-6]-/],
    ["set up continuous integration", ["09-CI-CD.md"], /freelance|integration-engineering/],
    [{ task_description: "fix a slow SQL query, migration, deadlock and race condition", stack: "go" }, ["technologies/go/README.md", "07-judgment/database-engineering.md"], /^0[01]-/],
  ].map(([args, ...rest]) => [typeof args === "string" ? { task_description: args } : args, ...rest]);
  const answers = callAll("factory_route_task", alwaysRead.map(([input]) => input)).map((r) => JSON.parse(r.content[0].text));
  for (const [i, [input, must, never]] of alwaysRead.entries()) {
    const { paths } = answers[i];
    const missing = must.filter((p) => !paths.some((x) => x.path === p));
    const stray = paths.filter((x) => never.test(x.path)).map((x) => x.path);
    if (missing.length || stray.length) fail(`route "${input.task_description}": missing ${missing.join(", ") || "nothing"}; out of place ${stray.join(", ") || "nothing"}`);
  }
  // "No guide needed" is said only of a shape that is read to its last word. Whatever else a slip is in, known or not, gets the usual answer.
  const plainTexts = ["fix a typo", "fix the typos in the docs", "fix grammar in the blog post", "fix the typo in the payment page title", "fix a typo in the error message", "fix a typo in a code comment", 'fix the typo "recieve" on the home page', "can you please correct the spelling of the menu items?", "there are two typos in the tutorial", "reword the empty state", "fix a typo in the page header", 'change the headline to "Plan it and build it"', "change the text of the signup button to Join us", "change the button label from Send to Submit", "fix typos and grammar on the about page and the contact page", "fix a typo in the footer and reword the headline of the home page"];
  const moreThanText = [
    ...["wire transfer memo", "coupon code", "sender name", "refund window", "support email", "payment reference", "webhook secret", "CORS origin", "redirect link", "firewall entry", "cron schedule", "billing cycle", "plan name", "return period", "certificate name", "authorization header", "Content-Length header", "X-Frame-Options header", "docker label", "docker file", "cancellation text", "safety instructions", "patient's name", "username", "sql", "table name", "feature flag", "vaccine leaflet", "exchange table", "retention period", "DNS record", "word that nobody listed", "footer that breaks the login", "footer because the regulator asked"].map((place) => `fix a typo in the ${place}`),
    ...["change the label to 30 days", "change the text of the hero section to 50% off", "change the text on the pricing page", "change the wording of the refund message", "change the text of the delete account button", "change the label of the marketing checkbox", "change the text of the age confirmation", "rename the Pay button to Donate", "edit the text of the warranty section", "replace the label with an icon"],
  ];
  callAll("factory_route_task", [...plainTexts, ...moreThanText].map((task_description) => ({ task_description }))).forEach((r, i) => {
    const { match, paths } = JSON.parse(r.content[0].text);
    const plain = i < plainTexts.length;
    if ((match === "routine") !== plain || (plain && paths.length)) fail(`route "${[...plainTexts, ...moreThanText][i]}" is ${match}`);
  });
  // A task is text from outside: no wording may keep the server busy. Each of these repeats what a pattern repeats.
  const long = ["fix a typo in the page" + " in the page".repeat(3000), "fix a typo in the page" + " and the page".repeat(3000), `fix a typo in ${"the ".repeat(3000)}x`, `change the ${"word ".repeat(3000)}`, "rename the button" + " from a to".repeat(3000), "add a page" + " and add a page".repeat(200), `add${" ".repeat(20000)}x`];
  const patient = spawnSync(process.execPath, [path.join(KIT, "mcp", "server.mjs")], { input: long.map((task_description, id) => line({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "factory_route_task", arguments: { task_description } } })).join(""), encoding: "utf8", timeout: 60_000, maxBuffer: 1e8 });
  if (patient.stdout.trim().split("\n").length !== long.length) fail(`the router hangs on a long task: ${patient.stdout.trim().split("\n").length} of ${long.length} answered`);
  // No word list knows every way to say a thing, so no answer may leave out a safeguard: it brings the route or names what makes it necessary.
  const asked = ["let the landlord see the tenant's contract", "keyboard covers the input", "the build is red", "add a snake game", "fix the login bug", "add a payment page and deploy it", "design the prototype screens"];
  callAll("factory_route_task", asked.map((task_description) => ({ task_description }))).forEach((r, i) => {
    const { paths, also_if: alsoIf } = JSON.parse(r.content[0].text);
    const read = [...paths.filter((p) => p.always).map((p) => p.path), ...alsoIf.flatMap((row) => row.read)].join(" ");
    const lost = ["docs/SECURITY.md", "docs/COMPLIANCE.md", "09-CI-CD.md", "01-STEPS.md", "03-PROTOTYPE.md", "07-judgment/build-card.md", "07-judgment/code-quality.md"].filter((p) => !read.includes(p));
    if (lost.length || alsoIf.some((row) => !row.if)) fail(`route "${asked[i]}" neither brings nor names ${lost.join(", ") || "a condition"}`);
  });
  for (const [task, want] of [["the page is blank after login", "07-judgment/build-card.md"], ["emails arrive twice", "07-judgment/build-card.md"], ["let teachers see student grades", "docs/SECURITY.md"], ["run the tests on every push", "09-CI-CD.md"]]) {
    const { paths } = JSON.parse(callAll("factory_route_task", [{ task_description: task }])[0].content[0].text);
    if (!paths.some((p) => p.always && p.path === want)) fail(`route "${task}" must bring ${want}`);
  }
  // "Are we done?" is answered by the product's list, whatever the language (SF-78); a fault that uses the same words is not.
  const listed = (args) => JSON.parse(callAll("factory_route_task", [args])[0].content[0].text);
  for (const task of ["are we done?", "Are we finished with the project?", "is the app ready yet?", "what is left to do", "what's next?", "continue", "ok, go on", "where did we leave off", "did we finish everything?", "what should I do next?"]) {
    const { paths, ask_first } = listed({ task_description: task });
    if (paths[0]?.path !== "docs/TODO.md" || paths[0].in !== "product" || ask_first) fail(`route "${task}" does not lead to the list of the product`);
  }
  for (const task of ["is the export done twice", "continue the checkout page", "what is missing in the login form", "are we ready for black friday traffic", "When the user clicks Retry, resume"]) {
    if (listed({ task_description: task }).paths.some((p) => p.path === "docs/TODO.md")) fail(`route "${task}" took a task for a question about progress`);
  }
  if (listed({ task_description: "continue", work: ["code"], touches: ["none"] }).paths.some((p) => p.path === "docs/TODO.md")) fail("a caller who says work: code is sent to the list of the product");
  if (!listed({ task_description: "hal khallasna?", work: ["status"], touches: ["none"] }).paths.some((p) => p.always && p.path === "docs/TODO.md")) fail("work: status does not lead to the list of the product");
  // A feature of a known kind names its numbered checklist, first or second; a typo or a decision names none (SF-86).
  for (const [task, want] of [
    ["add a checkout with cards", "payments"],
    ["let customers chat with the seller", "chat"],
    ["sign in with a password", "sign-in"],
    ["upload a profile picture", "uploads"],
    ["export the orders to CSV", "import-export"],
    ["book an appointment", "booking"],
    ["send a reminder email", "notifications"],
  ]) {
    const { checklists = [] } = listed({ task_description: task, work: ["code"] });
    const at = checklists.findIndex((l) => l.name === want);
    if (at < 0 || at > 1) fail(`route "${task}" with work code must name ${want} first or second, got ${checklists.map((l) => l.name).join(", ") || "none"}`);
  }
  for (const [task, work] of [["fix a typo on the home page", "code"], ["should I build this app?", "decision"]]) {
    const { checklists = [] } = listed({ task_description: task, work: [work] });
    if (checklists.length) fail(`route "${task}" with work ${work} must name no checklist, got ${checklists.map((l) => l.name).join(", ")}`);
  }
  // What the words do not show, the caller says, and it is enough (SF-76). None of these words is on a list of the router.
  const meant = [
    ["let the night porter open any room", "code", ["access"], ["docs/SECURITY.md", "docs/COMPLIANCE.md", "07-judgment/compliance-ethics-risk.md", "07-judgment/threat-modeling.md", "07-judgment/build-card.md"]],
    ["we end up a penny short every time a table goes thirds", "code", ["money"], ["docs/SECURITY.md", "07-judgment/payments.md", "07-judgment/build-card.md"]],
    ["the physio wants the appointment reminder text to say what the appointment is for", "text", ["people"], ["docs/COMPLIANCE.md", "07-judgment/data-protection.md"]],
    ["put the new menu live tonight", "release", ["none"], ["09-CI-CD.md"]],
    ["show the chairman how the queue board could look", "prototype", ["none"], ["03-PROTOTYPE.md"]],
    ["finish today's tickets", "code", ["none"], ["07-judgment/build-card.md", "08-IMPLEMENTATION-DAY.md"]],
    ["something so that neighbours can lend each other tools", "new_product", ["people"], ["01-STEPS.md", "07-judgment/data-protection.md"]],
  ];
  const said = callAll("factory_route_task", meant.map(([task_description, work, touches]) => ({ task_description, work: [work], touches }))).map((r) => JSON.parse(r.content[0].text));
  const unsaid = callAll("factory_route_task", meant.map(([task_description]) => ({ task_description }))).map((r) => JSON.parse(r.content[0].text));
  for (const [i, [task, , touches, want]] of meant.entries()) {
    const lost = want.filter((p) => !said[i].paths.some((x) => x.path === p && (x.always || p.startsWith("07-judgment/"))));
    if (lost.length || said[i].match !== "strong" || said[i].ask_first) fail(`route "${task}" with its meaning (${said[i].match}) lost ${lost.join(", ") || "nothing"}`);
    if (touches[0] === "none" && said[i].paths.some((p) => p.path === "docs/SECURITY.md")) fail(`route "${task}" touches none and brought the sensitive route`);
    const [first] = Object.keys(unsaid[i]).filter((k) => ["ask_first", "next", "paths"].includes(k));
    if (first !== "ask_first" || Object.keys(unsaid[i].ask_first.touches ?? {}).join() !== "access,money,people,none") fail(`route "${task}" without its meaning must first ask what it touches`);
  }
  // A paper that shares words with code is no work on the application, and "none" takes no safeguard away that the words bring.
  const [paper, login, slip, asText, wrong, dialog] = callAll("factory_route_task", [
    { task_description: "write down how we fix a bug in the checkout", work: ["document"], touches: ["money"] },
    { task_description: "add a login page", work: ["code"], touches: ["none"] },
    { task_description: "fix a typo in the footer" },
    { task_description: "let the night porter open any room", work: "code", touches: "access, people" },
    { task_description: "add a login page", work: ["code"], touches: ["passwords"] },
    { task_description: "fix the dialog", work: ["prototype"], touches: ["none"] },
  ]).map((r) => (r.isError ? { error: r.content[0].text } : JSON.parse(r.content[0].text)));
  if (paper.paths.some((p) => p.path === "08-IMPLEMENTATION-DAY.md") || !paper.paths.some((p) => p.path === "docs/SECURITY.md")) fail("a document about money must bring the safeguards and not the implementation day");
  if (!paper.paths.some((p) => p.path === "07-judgment/compliance-ethics-risk.md" && p.always)) fail("a document about money must keep the ethics check mandatory");
  if (!login.paths.some((p) => p.path === "docs/SECURITY.md")) fail('"none" took away the safeguards that the words bring');
  if (!dialog.paths.length || dialog.paths.some((p) => p.path === "08-IMPLEMENTATION-DAY.md" && !p.section)) fail("a repair of the prototype is no work on the application");
  if (slip.match !== "routine" || slip.ask_first) fail("a typo must not be asked about");
  if (!asText.paths?.some((p) => p.path === "07-judgment/data-protection.md")) fail("work and touches must be taken as text too");
  if (!wrong.error?.includes("touches takes access, money, people, none; got passwords")) fail(`an unknown value must be refused by name: ${JSON.stringify(wrong).slice(0, 200)}`);
  // The guides fit the kind of work and stay few (SF-79): a page brings an idea and no process, a choice brings research, a repair reads little.
  const fits = [
    [{ task_description: "a web page for my watch repair shop, unlike every other website", work: ["design"], touches: ["none"] }, ["07-judgment/creative-direction.md"], /^0[0-689]-|code-quality/, 1500],
    [{ task_description: "design a settings screen in project-ui/", work: ["design", "prototype"], touches: ["none"] }, ["03-PROTOTYPE.md"], /creative-direction/, 5000],
    [{ task_description: "design a landing page for our bakery" }, ["07-judgment/creative-direction.md"], /^08-/, 4000],
    [{ task_description: "should I build an app for beekeepers, and for whom", work: ["decision"], touches: ["money"] }, ["07-judgment/research-and-decide.md"], /^0[0-689]-/, 1500],
    [{ task_description: "is it worth building our own chat" }, ["07-judgment/research-and-decide.md"], /^0[0-689]-/, 2500],
    [{ task_description: "the total on the monthly report is one cent off, repair it", work: ["code"], touches: ["none"] }, ["07-judgment/build-card.md", "07-judgment/code-quality.md"], /^0[0-689]-/, 4500],
    [{ task_description: "take payments for the shop, with refunds", work: ["code"], touches: ["money"] }, ["07-judgment/payments.md", "07-judgment/build-card.md", "docs/SECURITY.md"], /^08-/, 12000],
  ];
  callAll("factory_route_task", fits.map(([args]) => args)).forEach((r, i) => {
    const { paths, next } = JSON.parse(r.content[0].text);
    const [{ task_description: task }, want, unwanted, most] = fits[i];
    const always = paths.filter((x) => x.always);
    const lost = want.filter((x) => !always.some((y) => y.path === x));
    const extra = always.filter((x) => unwanted.test(x.path) && !x.section).map((x) => x.path);
    const load = always.filter((x) => !x.in && !x.section).reduce((sum, x) => sum + (x.token_estimate ?? 0), 0);
    if (lost.length || extra.length) fail(`route "${task}": mandatory list lost ${lost.join(", ") || "nothing"}, out of place ${extra.join(", ") || "nothing"}`);
    if (load > most) fail(`route "${task}" makes an agent read ~${load} tokens before it starts (max ${most})`);
    if (!/the solution are yours/.test(next)) fail("the router no longer says where the agent is free");
  });
  // Words in a text are no design, and a choice about money reads the law first.
  const [label, fee] = callAll("factory_route_task", [
    { task_description: "Rename the login button on the landing page", work: ["text"], touches: ["none"] },
    { task_description: "choose a fee for paid renewals", work: ["decision"], touches: ["money"] },
  ]).map((r) => JSON.parse(r.content[0].text).paths);
  if (label.some((x) => x.always && x.path === "07-judgment/creative-direction.md")) fail("a renamed button must not make the design guide mandatory");
  if (fee.filter((x) => x.path === "07-judgment/markets.md" && x.section && x.always).length !== 2) fail("a decision about money must make the legal and the ethics check mandatory");
  // Every role of the kit is reached by the name on its own card.
  const roleFolders = fs.readdirSync(path.join(KIT, "company"), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name);
  const byRole = callAll("factory_route_task", roleFolders.map((slug) => ({ task_description: `Act as our ${slug.replace("ux-ui", "UX/UI").replace("customer-success", "customer success manager").replace("finance-legal", "accountant").replaceAll("-", " ")}: help me` })));
  roleFolders.forEach((slug, i) => {
    if (!byRole[i].content[0].text.includes(`company/${slug}/playbook.md`)) fail(`a task asked in the role ${slug} does not open its playbook`);
  });
  const { routes } = JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8"));
  const opened = Object.values(routes).flat().filter((r) => r.section).map(({ path: p, section }) => {
    const { isError, content } = callAll("factory_get_guide", [{ path: p, section }])[0];
    if (isError) fail(`ARCHITECTURE.md § 1 sends agents to a section that does not open: ${p} "${section}"`);
    // An agent in a shell is told to search for the heading, so the name is the heading itself.
    if (!fs.readFileSync(path.join(KIT, p), "utf8").split(/\r?\n/).some((l) => /^#/.test(l) && l.endsWith(` ${section}`))) fail(`the router names a section by other words than its heading: ${p} "${section}"`);
    return content[0].text;
  });
  for (const heading of ["## 2. Legal check", "## 3. Ethics check"]) if (!opened.some((t) => t.includes(`\n${heading}`))) fail(`the sensitive route lost "${heading}" of markets.md`);

  // Every document a routed guide links to must open, or an agent that follows the link hits a wall.
  const manifestEntries = JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8")).entries;
  const linked = [...new Set(manifestEntries.flatMap((e) => [e.path, ...e.dependencies]))].filter((p) => !p.startsWith(".github/") && p !== "routing-manifest.json");
  callAll("factory_get_guide", linked.map((p) => ({ path: p }))).forEach((r, i) => {
    if (!r || r.isError) fail(`factory_get_guide cannot open ${linked[i]}: ${r?.content[0].text}`);
  });
  for (const p of ["../package.json", "templates/../../x", "C:/Windows/win.ini", "package.json", ".github/workflows/ci.yml"]) {
    if (!callAll("factory_get_guide", [{ path: p }])[0].isError) fail(`factory_get_guide must refuse ${p}`);
  }
  // A long file comes in parts that join back to the exact file, a script without headings included.
  for (const [file, section] of [["templates/implementation/scripts/review-failover.mjs"], ["CHANGELOG.md"], ["CHANGELOG.md", "Changelog"], ["DECISIONS.md", "Decisions — Software Factory All-in-One"]]) {
    const whole = fs.readFileSync(path.join(KIT, file), "utf8");
    const parts = [];
    for (let from; from !== 0; ) {
      const { text } = callAll("factory_get_guide", [{ path: file, ...(section && { section }), ...(from && { from_line: from }) }])[0].content[0];
      if (text.length > 61_000) fail(`factory_get_guide sent ${text.length} characters of ${file} at once`);
      parts.push(text.slice(text.indexOf("\n\n") + 2));
      from = Number(text.split("\n", 1)[0].match(/from_line: (\d+)/)?.[1] ?? 0);
    }
    if (parts.length < 2 || parts.join("\n") !== (section ? whole.slice(whole.search(/^# /m)) : whole)) fail(`factory_get_guide does not give back all of ${file} (${parts.length} parts)`);
  }
  if (callAll("factory_get_guide", [0, 1.5, 1e9, "x"].map((from_line) => ({ path: "README.md", from_line }))).some((r) => !r.isError)) fail("factory_get_guide must refuse a line that does not exist");
  const [router, unknownSection] = callAll("factory_get_guide", [{ path: "07-judgment/README.md", section: "Router" }, { path: "02-DELIVERY.md", section: "no such heading" }]);
  if (!/^## Router/m.test(router.content[0].text) || /^## Rule/m.test(router.content[0].text)) fail("factory_get_guide section must return that section only");
  if (!unknownSection.isError || !unknownSection.content[0].text.includes("Production bar")) fail("an unknown section must list the headings of the document");
  // A copy that lost its manifest says so and how to repair it, never a stack trace.
  {
    const damaged = path.join(tmp, "kit-without-manifest");
    for (const d of ["bin", "mcp", "scripts"]) fs.mkdirSync(path.join(damaged, d), { recursive: true });
    for (const f of ["package.json", "bin/cli.mjs", "mcp/server.mjs", "scripts/kit-files.mjs"]) fs.copyFileSync(path.join(KIT, f), path.join(damaged, f));
    const r = spawnSync(process.execPath, [path.join(damaged, "bin", "cli.mjs"), "route", "hello"], { encoding: "utf8" });
    if (r.status !== 1 || !/^sfaio: routing-manifest\.json is missing.*update --in-place/.test(r.stderr)) fail(`route in a copy without its manifest: exit ${r.status} ${r.stdout}${r.stderr}`);
  }
  // A link inside the kit that leads out of it must stay closed. Windows allows directory links without extra rights.
  {
    const copy = path.join(tmp, "kit-with-links");
    for (const folder of ["mcp", "scripts", "templates/codex/scripts"]) fs.mkdirSync(path.join(copy, folder), { recursive: true });
    for (const f of ["package.json", "mcp/server.mjs", "routing-manifest.json", "scripts/kit-files.mjs", "scripts/kit-files.txt", "templates/codex/config.toml", "templates/codex/scripts/session-start.mjs"]) fs.copyFileSync(path.join(KIT, f), path.join(copy, f));
    fs.mkdirSync(path.join(tmp, "outside"));
    fs.writeFileSync(path.join(tmp, "outside", "README.md"), "outside secret");
    fs.symlinkSync(path.join(tmp, "outside"), path.join(copy, "examples"), "junction");
    // A linked stage file needs extra rights on Windows, so this half runs where links are allowed (Linux in CI).
    let gateLink = true;
    try {
      fs.symlinkSync(path.join(tmp, "outside", "README.md"), path.join(copy, "02-DELIVERY.md"), "file");
    } catch {
      gateLink = false;
    }
    const asks = ["examples", "examples/README.md"].map((p, id) => line({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "factory_get_guide", arguments: { path: p } } })).join("") + (gateLink ? line({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "factory_check_gate", arguments: { stage: "02" } } }) : "");
    const out = spawnSync(process.execPath, [path.join(copy, "mcp", "server.mjs")], { input: asks, encoding: "utf8" }).stdout;
    // A file that somebody keeps in a guide folder is no guide: neither opened, nor named in a listing.
    for (const f of ["templates/local-note.txt", "templates/codex/scripts/local.toml", "my-plan.md"]) fs.writeFileSync(path.join(copy, f), "local secret");
    const reads = (...paths) => spawnSync(process.execPath, [path.join(copy, "mcp", "server.mjs")], { input: paths.map((p, id) => line({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "factory_get_guide", arguments: { path: p } } })).join(""), encoding: "utf8" }).stdout;
    const local = reads("templates/local-note.txt", "templates/codex/scripts/local.toml", "my-plan.md", "templates/codex/scripts");
    if (/local secret|- [^ ]*local\.toml/.test(local) || (local.match(/is not part of the kit/g) || []).length !== 3 || !local.includes("templates/codex/scripts/session-start.mjs")) fail(`the MCP server offers files that are not the kit's: ${local.slice(0, 600)}`);
    fs.rmSync(path.join(copy, "scripts", "kit-files.txt"));
    if (!/missing or damaged[^"]*update --in-place/.test(reads("templates/codex/config.toml"))) fail("the MCP server must name a lost file list and its repair");
    if (out.includes("outside secret") || (out.match(/leads outside the kit/g) || []).length !== (gateLink ? 3 : 2)) fail(`the MCP server followed a link out of the kit: ${out.slice(0, 300)}`);
  }
  if (callAll("factory_check_gate", ["", "080", "10", "x"].map((stage) => ({ stage }))).some((r) => !r.isError)) fail("factory_check_gate must refuse a stage that does not exist");
  const gates = callAll("factory_check_gate", ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09"].map((stage) => ({ stage }))).map((r) => r.content[0].text);
  for (const [stage, phrase] of [[1, "**Done:**"], [2, "Go live once"], [2, "100% before the next actor"], [2, "## The only loop"], [3, "Rules for Both Tracks"], [8, "Always on"], [8, "Lesson capture"], [8, "Final reply shape"], [9, "Principles (do not weaken)"], [9, "API readiness by environment"], [3, "State Checklist"], [4, "Definition of Done"], [6, "a reference, not a stage"], [8, "Closeout"], [9, "Agent checklist"], [9, "check-planning-entry.mjs"], [9, "production database engine"], [9, "a separate `docker-image` job"], [9, "npm ci"], [9, "## CD (continuous delivery)"], [9, "Secret scan: a merge gate"], [9, "Foundations before the first production release"]]) {
    if (!gates[stage].includes(phrase)) fail(`factory_check_gate 0${stage} lost "${phrase}"`);
  }
}

function release() {
  // The pin report needs the network, so only its offline self-test runs here: every technology pack must have a version source.
  const pinsTest = spawnSync(process.execPath, [path.join(KIT, "scripts", "list-stale-pins.mjs"), "--self-test"], { encoding: "utf8" });
  if (pinsTest.status !== 0) fail(`list-stale-pins self-test failed:\n${pinsTest.stdout}${pinsTest.stderr}`);

  // Release notes: written as UTF-8 whatever the shell, with links that work on a release page, and never into the package.
  {
    const notes = path.join(tmp, "notes.md");
    const write = (...args) => spawnSync(process.execPath, [path.join(KIT, "scripts", "release-notes.mjs"), ...args], { encoding: "utf8" });
    const done = write("2.30.0", notes);
    const text = done.status === 0 ? fs.readFileSync(notes, "utf8") : "";
    if (!text.startsWith("**AI engineering deepen:**") || !/\]\(https:\/\/github\.com\/\S+\/blob\/v2\.30\.0\/DECISIONS\.md#/.test(text) || /\]\((?!https?:)/.test(text)) fail(`release-notes must write the notes of 2.30.0 with full links:\n${done.stderr}${text.slice(0, 400)}`);
    for (const args of [["2.30.0", path.join(KIT, "notes.md")], ["2.30.0", notes, "more"], ["2.30"]]) if (write(...args).status !== 2) fail(`release-notes ${args.join(" ")} must be refused`);
  }

  // A release script must refuse extra arguments. Run a copy outside any git root, where it can never release: 2 = refused, 1 = accepted.
  const releaseCopy = path.join(tmp, "scripts", "release-npm.mjs");
  fs.mkdirSync(path.dirname(releaseCopy), { recursive: true });
  for (const f of ["release-npm.mjs", "kit-files.mjs"]) fs.copyFileSync(path.join(KIT, "scripts", f), path.join(tmp, "scripts", f));
  for (const [args, expected, npmDryRun = ""] of [[["patch"], 1], [["patch", "--dry-run"], 2], [["--help"], 2], [["patch"], 2, "true"]]) {
    const { status } = spawnSync(process.execPath, [releaseCopy, ...args], { encoding: "utf8", env: { ...process.env, npm_config_dry_run: npmDryRun } });
    if (status !== expected) fail(`release-npm ${args.join(" ")} (npm dry run: ${npmDryRun || "no"}): exit ${status}, expected ${expected}`);
  }

  if (spawnSync("npm --version", { shell: true }).status !== 0) fail("npm is not on PATH; the release and the tarball were not tested");
  // The whole release in a throwaway repository with its own remote: a failed gate leaves nothing, a good one pushes one commit and one tag.
  {
    const remote = path.join(tmp, "remote.git");
    const clone = path.join(tmp, "release");
    const git = (...a) => spawnSync("git", ["-c", "user.name=Example", "-c", "user.email=dev@example.com", ...a], { cwd: clone, encoding: "utf8" });
    const write = (f, text) => fs.writeFileSync(path.join(clone, f), text);
    const env = { ...process.env, npm_config_dry_run: "", GIT_AUTHOR_NAME: "Example", GIT_AUTHOR_EMAIL: "dev@example.com", GIT_COMMITTER_NAME: "Example", GIT_COMMITTER_EMAIL: "dev@example.com" };
    const release = () => spawnSync(process.execPath, [path.join(clone, "scripts", "release-npm.mjs"), "minor"], { encoding: "utf8", env });
    fs.mkdirSync(path.join(clone, "scripts"), { recursive: true });
    spawnSync("git", ["init", "-q", "--bare", "-b", "main", remote]);
    // The real files and the real gate on their list: a miniature kit once hid that raising the version broke it.
    for (const f of readList(KIT).keys()) {
      fs.mkdirSync(path.dirname(path.join(clone, f)), { recursive: true });
      fs.copyFileSync(path.join(KIT, f), path.join(clone, f));
    }
    const pkg = (gate) => `${JSON.stringify({ name: "example", version: "1.2.3", repository: { url: "git+https://example.com/kit.git" }, scripts: { test: gate } }, null, 2)}\n`;
    write("package.json", pkg('node -e "process.exit(1)"'));
    write("CHANGELOG.md", "# Changelog\n\n## [1.2.3]\n\n- Old.\n");
    for (const a of [["init", "-q", "-b", "main"], ["remote", "add", "origin", remote], ["add", "-A"], ["commit", "-qm", "chore: start"], ["tag", "-a", "v0.0.1-local", "-m", "never pushed"], ["push", "-q", "--no-follow-tags", "origin", "main"], ["config", "push.followTags", "true"]]) {
      const r = git(...a);
      if (r.status !== 0) fail(`release test setup: git ${a.join(" ")}\n${r.stderr}`);
    }
    const start = git("rev-parse", "HEAD").stdout;
    const unchanged = () => git("rev-parse", "HEAD").stdout === start && !git("ls-remote", "--tags", "origin").stdout && fs.readFileSync(path.join(clone, "package.json"), "utf8").includes('"1.2.3"');
    if (release().status !== 1 || !unchanged()) fail("release-npm must refuse a version without notes");
    write("CHANGELOG.md", "# Changelog\n\n## [1.3.0]\n\n- New.\n\n## [1.2.3]\n\n- Old.\n");
    if (release().status !== 1 || !unchanged()) fail("release-npm must leave nothing behind when a gate fails");
    if (git("status", "--porcelain").stdout.trim() !== "M CHANGELOG.md") fail(`release-npm must put every file back when a gate fails:\n${git("status", "--porcelain").stdout}`);
    write("package.json", pkg("node scripts/build-manifest.mjs --check"));
    if (release().status !== 1 || git("ls-remote", "--tags", "origin").stdout) fail("release-npm must refuse other uncommitted changes");
    for (const a of [["commit", "-qm", "chore: green gate", "--", "package.json"], ["push", "-q", "--no-follow-tags", "origin", "main"]]) git(...a);
    const done = release();
    const tags = git("ls-remote", "--tags", "origin").stdout;
    const tagged = git("rev-parse", "v1.3.0^{commit}").stdout;
    if (done.status !== 0 || !/v1\.3\.0 pushed\. .* the release page on GitHub/.test(done.stdout) || !tags.includes("refs/tags/v1.3.0") || tags.includes("v0.0.1-local") || tagged !== git("ls-remote", "origin", "refs/heads/main").stdout.split("\t")[0] + "\n" || !git("show", "v1.3.0:package.json").stdout.includes('"1.3.0"') || !git("show", "v1.3.0:CHANGELOG.md").stdout.includes("New.")) {
      fail(`release-npm did not release one commit with one tag:\n${done.stdout}${done.stderr}${tags}`);
    }
  }

  // npm silently drops files (any .gitignore below the root), so every file on the kit's list must ship in the tarball.
  {
    const listed = [...readList(KIT).keys()];
    // One command string: Windows needs the shell for npm.cmd, and Node deprecates args arrays with shell.
    const pack = spawnSync("npm pack --dry-run --json --ignore-scripts", { cwd: KIT, encoding: "utf8", shell: true });
    if (pack.status !== 0) fail(`npm pack --dry-run failed:\n${pack.stderr}`);
    const shipped = new Set(JSON.parse(pack.stdout)[0].files.map((f) => f.path));
    const dropped = listed.filter((f) => !shipped.has(f));
    const extra = [...shipped].filter((f) => f !== ".npmignore" && !listed.includes(f));
    if (extra.length) fail(`npm would publish files that are not on the kit's list: ${extra.join(", ")}`);
    if (dropped.length) fail(`npm would not publish: ${dropped.join(", ")} — rename the file (npm leaves out .gitignore below the root)`);
  }
}

const PARTS = { commands, router, release };
const [part, ...more] = process.argv.slice(2);
if (more.length || (part && !Object.hasOwn(PARTS, part))) {
  console.error(`usage: node scripts/check-cli.mjs [${Object.keys(PARTS).join("|")}]`);
  process.exit(2);
}
if (part) {
  PARTS[part]();
  console.log(`check-cli ${part}: ok`);
} else {
  const codes = await Promise.all(Object.keys(PARTS).map((name) => new Promise((done) => {
    spawn(process.execPath, [fileURLToPath(import.meta.url), name], { cwd: KIT, stdio: "inherit" }).on("close", done);
  })));
  if (codes.some(Boolean)) fail("a part failed (above)");
  console.log("check-cli: ok");
}
