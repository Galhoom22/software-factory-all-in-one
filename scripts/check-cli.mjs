#!/usr/bin/env node
/**
 * CLI smoke (SF-56): help, dry-run init, doctor on kit root.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

const help = run(["help"]);
if (help.status !== 0 || !/Software Factory All-in-One CLI/.test(help.stdout || "")) {
  fail("help failed");
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sfaio-cli-"));
const target = path.join(tmp, "demo-planning");
const dry = run(["init", target, "--dry-run"]);
if (dry.status !== 0) {
  fail(`init --dry-run failed:\n${dry.stderr || dry.stdout}`);
}

const doctor = run(["doctor", KIT]);
if (doctor.status !== 0) {
  fail(`doctor on kit failed:\n${doctor.stderr || doctor.stdout}`);
}

// MCP stdio is newline-delimited JSON-RPC (one message per line), never Content-Length headers.
const mcp = path.join(KIT, "mcp", "server.mjs");
const line = (msg) => `${JSON.stringify(msg)}\n`;
const initLine = (protocolVersion) =>
  line({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion, capabilities: {}, clientInfo: { name: "check-cli", version: "0" } } });
const mcpReplies = (input) => {
  const run = spawnSync(process.execPath, [mcp], { input, encoding: "utf8", maxBuffer: 2_000_000 });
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
  const unknown = mcpReplies(initLine("1999-01-01")).replies.find((r) => r.id === 1)?.result?.protocolVersion;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(unknown || "") || unknown === "1999-01-01") fail(`MCP must answer an unsupported protocolVersion with its own latest, got ${unknown}`);
}

function routedPaths(task) {
  const { run, out } = mcpReplies(
    initLine("2025-11-25") + line({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "factory_route_task", arguments: { task_description: task } } }),
  );
  if (run.status !== 0 || !out.includes('\\"paths\\"')) fail(`route_task failed for "${task}" (status ${run.status}):\nstdout:\n${out.slice(0, 500)}\nstderr:\n${run.stderr || ""}`);
  return out;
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
  if (routedPaths(task).includes("agents/")) fail(`route "${task}" opened an agent pack that the task does not name`);
}
for (const [name, slug] of [["Grok", "cursor"], ["Devin", "windsurf"]]) {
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
// ".net" starts with punctuation, so it must still match inside "asp.net".
const aspRoute = routedPaths("Build an ASP.NET Core API");
const dotnetHit = ["technologies/dotnet/README.md", "technologies/dotnet-maui/README.md"].some((p) => aspRoute.includes(p));
if (!aspRoute.includes("technologies/aspnet-core/README.md") || !dotnetHit) {
  fail('route "Build an ASP.NET Core API" lost the ASP.NET Core pack or every ".net" pack');
}
// Keyword rules: inside or longer words must not fire; real inflections and spellings must.
for (const task of ["write a specific explanation today", "format dates with dayjs", "plant inventory initials"]) {
  const route = routedPaths(task);
  for (const p of ["09-CI-CD.md", "00-USAGE.md", "08-IMPLEMENTATION-DAY.md"]) {
    if (route.includes(p)) fail(`route "${task}" added ${p} through a keyword inside a word`);
  }
}
for (const [task, p] of [["issue refunds from checkout", "07-judgment/payments.md"], ["add an SVG diagram to the landing page", "07-judgment/explanatory-figures.md"], ["debug the failing login handler", "08-IMPLEMENTATION-DAY.md"], ["set up cicd for the backend", "09-CI-CD.md"], ["planning a new product", "00-USAGE.md"], ["project initialization", "00-USAGE.md"]]) {
  if (!routedPaths(task).includes(p)) fail(`route "${task}" lost ${p}`);
}
if (/technologies\/dotnet(-maui)?\/README\.md/.test(routedPaths("point DNS for api.example.net at the new server"))) {
  fail('route "point DNS for api.example.net ..." matched a .NET pack through a domain name');
}

// The pin report needs the network, so only its offline self-test runs here: every technology pack must have a version source.
const pinsTest = spawnSync(process.execPath, [path.join(KIT, "scripts", "list-stale-pins.mjs"), "--self-test"], { encoding: "utf8" });
if (pinsTest.status !== 0) fail(`list-stale-pins self-test failed:\n${pinsTest.stdout}${pinsTest.stderr}`);

// A release script must refuse extra arguments. Run a copy outside any git root, where it can never release: 2 = refused, 1 = accepted.
const releaseCopy = path.join(tmp, "scripts", "release-npm.mjs");
fs.mkdirSync(path.dirname(releaseCopy), { recursive: true });
fs.copyFileSync(path.join(KIT, "scripts", "release-npm.mjs"), releaseCopy);
for (const [args, expected, npmDryRun = ""] of [[["patch"], 1], [["patch", "--dry-run"], 2], [["--help"], 2], [["patch"], 2, "true"]]) {
  const { status } = spawnSync(process.execPath, [releaseCopy, ...args], { encoding: "utf8", env: { ...process.env, npm_config_dry_run: npmDryRun } });
  if (status !== expected) fail(`release-npm ${args.join(" ")} (npm dry run: ${npmDryRun || "no"}): exit ${status}, expected ${expected}`);
}

// npm silently drops files (any .gitignore below the root), so every tracked file must ship in the tarball.
const tracked = spawnSync("git", ["ls-files"], { cwd: KIT, encoding: "utf8" });
if (tracked.status === 0 && tracked.stdout.trim()) {
  // One command string: Windows needs the shell for npm.cmd, and Node deprecates args arrays with shell.
  const pack = spawnSync("npm pack --dry-run --json --ignore-scripts", { cwd: KIT, encoding: "utf8", shell: true });
  if (pack.status !== 0) fail(`npm pack --dry-run failed:\n${pack.stderr}`);
  const shipped = new Set(JSON.parse(pack.stdout)[0].files.map((f) => f.path));
  const dropped = tracked.stdout.trim().split("\n").filter((f) => !shipped.has(f));
  if (dropped.length) fail(`npm would not publish: ${dropped.join(", ")} — rename the file (npm never ships .gitignore below the root)`);
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log("check-cli: ok (help, init --dry-run, doctor, mcp tools/list, route_task word matching, pin sources, release arguments, npm tarball complete)");
