#!/usr/bin/env node
/**
 * Fail when core entry files exceed Load-on-Demand token ceilings (SF-58).
 * Estimate: ceil(chars / 4). Thresholds sit above today's lean sizes so CI
 * catches bloat without failing current content.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Soft ceilings — raise deliberately in the same PR that grows the file. */
const BUDGETS = {
  "AGENTS.md": 2000,
  "CLAUDE.md": 1000,
  "00-USAGE.md": 5000,
  "ARCHITECTURE.md": 7000,
};

let failed = false;
for (const [rel, max] of Object.entries(BUDGETS)) {
  const abs = path.join(KIT, rel);
  if (!fs.existsSync(abs)) {
    console.error(`check-token-budget: missing ${rel}`);
    failed = true;
    continue;
  }
  const chars = fs.readFileSync(abs, "utf8").length;
  const tok = Math.ceil(chars / 4);
  const status = tok <= max ? "ok" : "FAIL";
  console.log(`check-token-budget: ${rel} ~${tok} tok (max ${max}) ${status}`);
  if (tok > max) failed = true;
}
if (failed) process.exit(1);
console.log("check-token-budget: ok");
