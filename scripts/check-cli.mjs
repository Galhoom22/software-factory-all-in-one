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

// MCP tools/list framed request
const mcp = path.join(KIT, "mcp", "server.mjs");
const initBody = Buffer.from(
  JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "check-cli", version: "0" },
    },
  }),
  "utf8",
);
const listBody = Buffer.from(
  JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
  "utf8",
);
const payload = Buffer.concat([
  Buffer.from(`Content-Length: ${initBody.length}\r\n\r\n`),
  initBody,
  Buffer.from(`Content-Length: ${listBody.length}\r\n\r\n`),
  listBody,
]);
const mcpRun = spawnSync(process.execPath, [mcp], {
  input: payload,
  encoding: "buffer",
  maxBuffer: 2_000_000,
});
const out = mcpRun.stdout?.toString("utf8") || "";
if (!out.includes("factory_route_task") || !out.includes("factory_get_guide") || !out.includes("factory_check_gate")) {
  fail(`MCP tools/list missing tools:\n${out.slice(0, 500)}`);
}

function routedPaths(task) {
  const call = Buffer.from(
    JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "factory_route_task", arguments: { task_description: task } } }),
    "utf8",
  );
  const run = spawnSync(process.execPath, [mcp], {
    input: Buffer.concat([Buffer.from(`Content-Length: ${initBody.length}\r\n\r\n`), initBody, Buffer.from(`Content-Length: ${call.length}\r\n\r\n`), call]),
    encoding: "buffer",
    maxBuffer: 2_000_000,
  });
  const out = run.stdout?.toString("utf8") || "";
  if (run.status !== 0 || !out.includes('\\"paths\\"')) fail(`route_task failed for "${task}" (status ${run.status}):\nstdout:\n${out.slice(0, 500)}\nstderr:\n${run.stderr?.toString("utf8") || ""}`);
  return out;
}
// Routing matches whole words: a stopword or a short trigger inside a longer word must not displace the right pack.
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
for (const [task, p] of [["debug the failing login handler", "08-IMPLEMENTATION-DAY.md"], ["set up cicd for the backend", "09-CI-CD.md"], ["planning a new product", "00-USAGE.md"], ["project initialization", "00-USAGE.md"]]) {
  if (!routedPaths(task).includes(p)) fail(`route "${task}" lost ${p}`);
}
if (/technologies\/dotnet(-maui)?\/README\.md/.test(routedPaths("point DNS for api.example.net at the new server"))) {
  fail('route "point DNS for api.example.net ..." matched a .NET pack through a domain name');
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
console.log("check-cli: ok (help, init --dry-run, doctor, mcp tools/list, route_task word matching, npm tarball complete)");
