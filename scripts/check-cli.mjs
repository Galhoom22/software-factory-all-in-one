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

fs.rmSync(tmp, { recursive: true, force: true });
console.log("check-cli: ok (help, init --dry-run, doctor, mcp tools/list)");
