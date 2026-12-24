#!/usr/bin/env node
/**
 * Verifies this repo is ready for OpenAI Codex CLI (also covers extension/app
 * sharing the same .codex/ layer). Exit 0 = ready enough to start `codex`.
 *
 * Usage:
 *   node scripts/verify-codex-cli.mjs          # includes ~/.codex trust check
 *   node scripts/verify-codex-cli.mjs --ci     # repo files only (for GitHub Actions)
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const ci = args.join() === "--ci";
const fail = (msg) => {
  console.error(`verify-codex-cli: FAIL — ${msg}`);
  process.exit(1);
};
const warn = (msg) => console.warn(`verify-codex-cli: WARN — ${msg}`);
const ok = (msg) => console.log(`verify-codex-cli: ok — ${msg}`);

if (args.length && !ci) fail(`usage: verify-codex-cli.mjs [--ci], got ${args.join(" ")}`);

const required = [
  "AGENTS.md",
  "docs/AGENT_START.md",
  "docs/DELIVERY.md",
  ".codex/config.toml",
  ".codex/hooks.json",
  ".codex/CLI.md",
  ".codex/README.md",
  ".codex/scripts/session-start.mjs",
  ".codex/scripts/stop-check.mjs",
];

for (const rel of required) {
  if (!existsSync(join(root, ...rel.split("/")))) fail(`missing ${rel}`);
}

// A setting in a comment is not set.
const config = readFileSync(join(root, ".codex", "config.toml"), "utf8").replace(/^\s*#.*$/gm, "");
for (const phrase of [
  "There is no MVP delivery mode",
  "AGENTS.md",
  "docs/AGENT_START.md",
  "project-ui",
  "[features]",
]) {
  if (!config.includes(phrase)) fail(`.codex/config.toml must contain: ${phrase}`);
}
if (!/^\[features\][^[]*^hooks\s*=\s*true\b/m.test(config)) fail(".codex/config.toml must set hooks = true under [features]");

const { hooks = {} } = JSON.parse(readFileSync(join(root, ".codex", "hooks.json"), "utf8"));
const runs = (event, script) => (hooks[event] ?? []).some((group) => group.hooks?.some((hook) => hook.command?.includes(script)));
if (!runs("SessionStart", "session-start.mjs")) {
  fail(".codex/hooks.json must wire SessionStart → session-start.mjs");
}
if (!runs("Stop", "stop-check.mjs")) {
  fail(".codex/hooks.json must wire Stop → stop-check.mjs");
}

const runNode = (rel) => {
  const result = spawnSync(process.execPath, [join(root, ...rel.split("/"))], {
    cwd: root,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    fail(`${rel} exited ${result.status}: ${(result.stderr || result.stdout || "").trim()}`);
  }
  return result.stdout;
};

// Codex rejects a Stop hook that prints plain text ("invalid stop hook JSON output"); hooks must print JSON.
const runHook = (rel) => {
  const stdout = runNode(rel);
  try {
    JSON.parse(stdout);
  } catch {
    fail(`${rel} must print JSON on stdout, got: ${stdout.trim().slice(0, 120)}`);
  }
};

runHook(".codex/scripts/session-start.mjs");
// Prefer direct gates over stop-check alone: stop-check always exits 0 and only
// reports. check-agents does not call this script (no recursion).
runNode("scripts/check-delivery.mjs");
runNode("scripts/check-agents.mjs");
runNode("scripts/check-scope.mjs");
runHook(".codex/scripts/stop-check.mjs");

ok("repo .codex/ + AGENTS.md + delivery/agents/scope checks");

if (!ci) {
  const userConfig = join(homedir(), ".codex", "config.toml");
  if (!existsSync(userConfig)) {
    warn(`no ${userConfig} — start \`codex\` once and trust this project`);
  } else {
    const text = readFileSync(userConfig, "utf8");
    // One spelling for both quote styles, both slashes, and the \\?\ that Windows puts before a long path.
    const norm = (s) => s.replace(/[\\/]+/g, "/").replace(/^\/\?\//, "").replace(/\/$/, "").toLowerCase();
    const trusted = [...text.matchAll(/^\[projects\.(?:'([^'\n]+)'|"([^"\n]+)")\][^[]*?^trust_level\s*=\s*"trusted"/gm)].some((m) => norm(m[1] ?? m[2]) === norm(root));
    if (trusted) {
      ok("project is trusted in ~/.codex/config.toml");
    } else {
      warn(
        "project trust not found in ~/.codex/config.toml — run `codex` from this root and trust the project so AGENTS.md + .codex/ load",
      );
    }
  }

  const which = spawnSync(process.platform === "win32" ? "where" : "which", ["codex"], { encoding: "utf8" });
  if ((which.status ?? 1) !== 0) {
    warn("`codex` not on PATH — install with: npm install -g @openai/codex");
  } else {
    ok(`codex on PATH`);
  }

  console.log("");
  console.log("Next (CLI):");
  console.log("  1. cd to repo root");
  console.log("  2. codex");
  console.log("  3. /hooks  → trust project SessionStart + Stop hooks");
  console.log("  4. Read docs/AGENT_START.md then AGENTS.md");
}

ok("Codex CLI wiring ready");
