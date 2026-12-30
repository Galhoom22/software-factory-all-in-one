#!/usr/bin/env node
/**
 * Codex Stop hook: run delivery + agents + scope checks.
 * Codex requires JSON on stdout for Stop (plain text is rejected). Checks pass:
 * continue. Checks fail: block once so the agent fixes them (decision "block"
 * makes Codex continue with `reason` as the next prompt); if this turn was
 * already continued by Stop, only warn, so the session can always finish.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const notes = [];

const required = [
  "AGENTS.md",
  "docs/AGENT_START.md",
  "docs/DELIVERY.md",
  ".codex/config.toml",
];
for (const rel of required) {
  if (!existsSync(join(root, ...rel.split("/")))) {
    notes.push(`${rel} is missing — restore it before further edits.`);
  }
}

const runCheck = (script) => {
  const path = join(root, "scripts", script);
  if (!existsSync(path)) {
    notes.push(`scripts/${script} is missing.`);
    return;
  }
  const result = spawnSync(process.execPath, [path], {
    cwd: root,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    notes.push(
      `scripts/${script} failed:\n${(result.stderr || result.stdout || "").trim()}`,
    );
  }
};

runCheck("check-todo.mjs");
runCheck("check-current.mjs");
runCheck("check-delivery.mjs");
runCheck("check-agents.mjs");
runCheck("check-scope.mjs");

const readStopHookActive = () => {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}").stop_hook_active === true;
  } catch {
    return false;
  }
};

const stopOutput = (failures, alreadyContinued) => {
  if (failures.length === 0) return { continue: true };
  const message = ["Codex Stop: fix these before claiming done:", ...failures.map((n) => `- ${n}`)].join("\n");
  return alreadyContinued
    ? { continue: true, systemMessage: message }
    : { decision: "block", reason: message };
};

// Self-check of the output contract (runs on every stop; cheap).
console.assert(JSON.stringify(stopOutput([], false)) === '{"continue":true}');
console.assert(stopOutput(["x"], false).decision === "block");
console.assert(stopOutput(["x"], true).decision === undefined);

process.stdout.write(JSON.stringify(stopOutput(notes, readStopHookActive())) + "\n");
process.exit(0);
