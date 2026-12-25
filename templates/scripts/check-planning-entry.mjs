#!/usr/bin/env node
/**
 * Automates the requirements-driven entry gate (seeded planning repos).
 *
 * - If root `my-project-requirements.md` is absent: exit 0 (no bootstrap requested).
 * - If present: fail when agent activation wiring is missing or the entry file is empty;
 *   print a progress report of derived planning docs (CI checks required files separately), and whether
 *   the entry file changed since requirements.md was last reconciled with it, so a session need not reread it.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// This script lives in the product repository's scripts/ folder, so the repository root is its parent.
// No folder-name heuristics: the verdict must not depend on what the checkout directory is called.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const entryRel = "my-project-requirements.md";

function fail(msg) {
  console.error(`check-planning-entry: ${msg}`);
  process.exit(1);
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

if (!exists(entryRel)) {
  console.log(
    "check-planning-entry: no root my-project-requirements.md — skip (no activation requested).",
  );
  process.exit(0);
}

const entry = read(entryRel).trim();
// What a reader of the page sees: an HTML comment hides its text, up to the end of the file when nothing closes it.
// Inside a code block or a code span, "<!--" is text like any other. A backslash in front of a sign makes it plain text.
const shown = (entry.match(/(?<![^\n]) {0,3}(`{3,}(?![^\n]*`)|~{3,})[\s\S]*?(?:\n {0,3}\1[`~]*[ \t]*(?![^\r\n])|$)|\\[^\w\s]|(?<!`)(`+)(?!`)(?:(?!\n\s*\n)[\s\S])*?(?<!`)\2(?!`)|<!--[\s\S]*?(?:-->|$)|[\s\S]/g) ?? []).map((part) => (part.startsWith("<!--") ? " " : part)).join("");
// One sentence is an idea to plan from; what is missing in it, the agent asks.
if (!/\p{L}/u.test(shown)) {
  fail(`${entryRel} exists but says nothing yet. Write your idea into it, in any language; one sentence is enough. Text behind <!-- does not count, up to the --> or the end of the file.`);
}

const requiredWhenActivated = [
  ["AGENTS.md", ["my-project-requirements.md", "Requirements-driven activation"]],
  ["docs/AGENT_START.md", ["my-project-requirements.md", "requirements activation"]],
  [
    ".cursor/rules/requirements-activation.mdc",
    ["my-project-requirements.md"],
  ],
];

for (const [rel, needles] of requiredWhenActivated) {
  if (!exists(rel)) fail(`activation requires ${rel}`);
  const text = read(rel);
  for (const n of needles) {
    if (!text.toLowerCase().includes(n.toLowerCase())) {
      fail(`${rel} must mention: ${n}`);
    }
  }
}

if (!/^alwaysApply: true\s*$/m.test(read(".cursor/rules/requirements-activation.mdc").split(/^---\s*$/m)[1] ?? "")) {
  fail(".cursor/rules/requirements-activation.mdc must be alwaysApply: true");
}

const progress = [
  "requirements.md",
  "docs/DELIVERY.md",
  "docs/BRD.md",
  "docs/PRD.md",
  "docs/SRS.md",
  "docs/API_CONTRACT.md",
  "docs/SECURITY.md",
  "docs/COMPLIANCE.md",
  "docs/DECISIONS.md",
  "project-ui/README.md",
];

// The same for LF and CRLF checkouts.
const version = createHash("sha256").update(read(entryRel).replaceAll("\r\n", "\n")).digest("hex").slice(0, 12);
const mark = `Reconciled with ${entryRel}: ${version}`;
const reconciled = exists("requirements.md") && read("requirements.md").includes(mark);

const present = [];
const unwritten = []; // still the template, at least in part
const missing = [];
for (const rel of progress) {
  (!exists(rel) ? missing : /\{\{[A-Z][A-Z0-9_]*\}\}/.test(read(rel)) ? unwritten : present).push(rel);
}

console.log("check-planning-entry: activation OK (entry file present + agent wiring).");
console.log(`  entry: ${entryRel} (${entry.length} chars)`);
console.log(`  derived present (${present.length}): ${present.join(", ") || "(none)"}`);
if (unwritten.length) {
  console.log(`  with template placeholders still to fill in (${unwritten.length}): ${unwritten.join(", ")}`);
}
if (missing.length) {
  console.log(
    `  derived not yet (${missing.length}): ${missing.join(", ")} — planning CI checks required files separately.`,
  );
}
console.log(
  reconciled
    ? "  the entry file is unchanged since requirements.md was reconciled with it"
    : `  the entry file is new or changed: reconcile the derived docs with it, then put this line in requirements.md in place of the old one: ${mark}`,
);
process.exit(0);
