#!/usr/bin/env node
/**
 * Fail when core entry files exceed Load-on-Demand token ceilings (SF-58), or when a route makes an agent read more
 * than its kind of work deserves (SF-79): long instructions in front of a task make the result worse.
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

/** What each route may make mandatory, all its kit documents together. A new "always" document has to push another one out. */
const ROUTE_BUDGETS = {
  plan: 20000,
  prototype: 5000,
  prototype_bug: 2500,
  implement: 4000,
  day: 10000,
  design: 1300,
  decide: 1000,
  sensitive: 4000,
  cicd: 6000,
  role: 1000,
  status: 1000,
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
/** The section a route names, up to the next heading of its own level or above. */
function part(text, section) {
  if (!section) return text;
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => /^#+ /.test(l) && l.endsWith(` ${section}`));
  if (start < 0) return text;
  const level = lines[start].match(/^#+/)[0].length;
  const length = lines.slice(start + 1).findIndex((l) => /^#+ /.test(l) && l.match(/^#+/)[0].length <= level);
  return lines.slice(start, length < 0 ? undefined : start + 1 + length).join("\n");
}
const { routes } = JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8"));
for (const [id, documents] of Object.entries(routes)) {
  const tok = documents.filter((d) => !d.in).reduce((sum, d) => sum + Math.ceil(part(fs.readFileSync(path.join(KIT, d.path), "utf8"), d.section).length / 4), 0);
  const max = ROUTE_BUDGETS[id];
  const ok = tok <= max;
  console.log(`check-token-budget: route ${id} ~${tok} tok mandatory (max ${max ?? "none set"}) ${ok ? "ok" : "FAIL"}`);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
console.log("check-token-budget: ok");
