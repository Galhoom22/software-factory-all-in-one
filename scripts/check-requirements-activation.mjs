#!/usr/bin/env node
/**
 * Verifies the kit wires requirements-driven activation + CI automation.
 * Run from a seeded planning repo: node software-factory-all-in-one/scripts/check-requirements-activation.mjs
 * Or from the kit root: node scripts/check-requirements-activation.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const playbookRoot = path.resolve(here, "..");

const required = [
  "00-USAGE.md",
  "examples/my-project-requirements.example.md",
  "templates/AGENTS.template.md",
  "templates/docs/AGENT_START.md",
  "templates/cursor-rules/requirements-activation.mdc",
  "templates/scripts/check-planning-entry.mjs",
  "templates/.github/workflows/ci.yml",
  "scripts/seed.mjs",
  "scripts/check-seed.mjs",
  ".github/workflows/ci.yml",
  "01-STEPS.md",
  "05-PROMPTS.md",
  "09-CI-CD.md",
  "README.md",
];

const needles = {
  "00-USAGE.md": ["my-project-requirements.md", "activation signal", "80/20", "Automation (CI)"],
  "examples/my-project-requirements.example.md": ["Working title", "Must-have features"],
  "templates/AGENTS.template.md": [
    "Requirements-driven activation",
    "my-project-requirements.md",
    "Do **not** overwrite",
  ],
  "templates/docs/AGENT_START.md": [
    "First check — requirements activation",
    "my-project-requirements.md",
    "check-planning-entry",
  ],
  "templates/cursor-rules/requirements-activation.mdc": [
    "activation signal",
    "my-project-requirements.md",
    "alwaysApply: true",
  ],
  "templates/.github/workflows/ci.yml": [
    "check-planning-entry.mjs",
    "check-requirements-activation.mjs",
  ],
  "templates/scripts/check-planning-entry.mjs": ["my-project-requirements.md", "check-planning-entry"],
  "scripts/check-seed.mjs": ["check-planning-entry.mjs", "--in-place", "--update"],
  ".github/workflows/ci.yml": ["check-requirements-activation.mjs", "check-seed.mjs"],
  "01-STEPS.md": ["Requirements-driven path", "0.0 Provide the entry requirements file"],
  "05-PROMPTS.md": ["Requirements-driven activation", "my-project-requirements.md"],
  "09-CI-CD.md": ["check-planning-entry", "check-requirements-activation"],
  "README.md": ["00-USAGE.md", "my-project-requirements.md"],
};

let failed = 0;
// Self-test (SF-15): needles for a file outside `required` would never be checked.
for (const rel of Object.keys(needles)) {
  if (!required.includes(rel)) {
    console.error("SELF-TEST: needles listed for", rel, "which is not in required[] — they never run");
    failed++;
  }
}
for (const rel of required) {
  const full = path.join(playbookRoot, rel);
  if (!fs.existsSync(full)) {
    console.error("MISSING:", rel);
    failed++;
    continue;
  }
  const text = fs.readFileSync(full, "utf8");
  for (const n of needles[rel] || []) {
    if (!text.includes(n)) {
      console.error("MISSING NEEDLE in", rel, "→", n);
      failed++;
    }
  }
}

const example = fs.readFileSync(
  path.join(playbookRoot, "examples/my-project-requirements.example.md"),
  "utf8",
);
if (example.length < 400) {
  console.error("Example requirements file too short to be a useful sample");
  failed++;
}

if (failed) {
  console.error("FAIL:", failed, "check(s)");
  process.exit(1);
}
console.log("OK: requirements-driven activation wiring + CI automation present");
console.log(
  "Scenario: copy examples/my-project-requirements.example.md → root my-project-requirements.md; agent auto-starts; CI enforces wiring via check-planning-entry.",
);
