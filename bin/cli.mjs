#!/usr/bin/env node
/**
 * Zero-dependency Software Factory CLI (SF-56).
 * Wraps scripts/seed.mjs for init/update; doctor checks a planning repo or kit root.
 *
 *   npx software-factory-all-in-one@latest init ../acme-planning
 *   sfaio update ../acme-planning
 *   sfaio doctor .
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEED = path.join(KIT, "scripts", "seed.mjs");
const KIT_DIR = "software-factory-all-in-one";

const HARNESS_MARKERS = [
  [".cursor", "cursor"],
  [".claude", "claude-code"],
  [".codex", "openai-codex"],
  [".gemini", "gemini"],
  [".windsurf", "windsurf"],
  [".github/copilot-instructions.md", "github-copilot"],
  [".agent", "trae"],
];

function die(msg) {
  console.error(`sfaio: ${msg}`);
  process.exit(1);
}

function usage() {
  console.log(`Software Factory All-in-One CLI (SF-56)

Usage:
  software-factory-all-in-one <command> [options]
  sfaio <command> [options]

Commands:
  init [target-dir]     Seed a new planning repository (default: copy kit into target)
  init --in-place       Convert a fresh GitHub-template clone into a seeded planning repo
  update <target-dir>   Refresh only the vendored ${KIT_DIR}/ folder
  doctor [target-dir]   Health-check a planning repo or this kit (default: .)
  help                  Show this help

Options:
  --dry-run             Plan only (init/update)
  --harness=<slug>      Hint which agents/<slug> pack applies (printed; templates still seed all)

Install:
  npx software-factory-all-in-one@latest init ../my-planning
  npx software-factory-all-in-one@latest update ../my-planning
  npx software-factory-all-in-one@latest doctor ../my-planning
`);
}

function detectHarnesses(dir) {
  const found = [];
  for (const [rel, slug] of HARNESS_MARKERS) {
    if (fs.existsSync(path.join(dir, rel))) found.push(slug);
  }
  return found;
}

function runSeed(args, seed = SEED) {
  const r = spawnSync(process.execPath, [seed, ...args], {
    stdio: "inherit",
    cwd: path.dirname(path.dirname(seed)),
  });
  process.exit(r.status ?? 1);
}

function cmdInit(argv) {
  const dry = argv.includes("--dry-run");
  const inPlace = argv.includes("--in-place");
  const harnessFlag = argv.find((a) => a.startsWith("--harness="));
  const positional = argv.filter((a) => !a.startsWith("-"));
  const target = positional[0] ? path.resolve(positional[0]) : null;

  if (inPlace) {
    const root = target || process.cwd();
    const detected = detectHarnesses(root);
    const hint = harnessFlag ? harnessFlag.slice("--harness=".length) : null;
    console.log(
      `sfaio: init --in-place at ${root}` +
        (detected.length ? ` · detected harness markers: ${detected.join(", ")}` : " · no harness markers yet") +
        (hint ? ` · --harness=${hint}` : ""),
    );
    // --in-place converts the template clone itself, so run that clone's own seed script, never this CLI's copy.
    const cloneSeed = path.join(root, "scripts", "seed.mjs");
    if (!fs.existsSync(cloneSeed)) die(`${root} is not a fresh clone of the template (scripts/seed.mjs missing)`);
    const args = ["--in-place"];
    if (dry) args.push("--dry-run");
    runSeed(args, cloneSeed);
  }

  if (!target) die("init needs a target directory, or pass --in-place");
  const parent = path.dirname(target);
  const detected = detectHarnesses(parent).concat(detectHarnesses(process.cwd()));
  const unique = [...new Set(detected)];
  const hint = harnessFlag ? harnessFlag.slice("--harness=".length) : null;
  console.log(
    `sfaio: init → ${target}` +
      (unique.length ? ` · nearby harness markers: ${unique.join(", ")}` : "") +
      (hint ? ` · --harness=${hint}` : ""),
  );
  const args = [target];
  if (dry) args.push("--dry-run");
  runSeed(args);
}

function cmdUpdate(argv) {
  const dry = argv.includes("--dry-run");
  const positional = argv.filter((a) => !a.startsWith("-"));
  if (!positional[0]) die("update needs a target planning-repo directory");
  const args = ["--update", path.resolve(positional[0])];
  if (dry) args.push("--dry-run");
  runSeed(args);
}

function resolveDoctorRoot(dir) {
  const abs = path.resolve(dir);
  if (fs.existsSync(path.join(abs, "scripts", "seed.mjs")) && fs.existsSync(path.join(abs, "ARCHITECTURE.md"))) {
    return { kind: "kit", root: abs, vendored: abs };
  }
  const vendored = path.join(abs, KIT_DIR);
  if (fs.existsSync(vendored)) return { kind: "product", root: abs, vendored };
  die(`${abs} is neither the kit root nor a seeded planning repo (${KIT_DIR}/ missing)`);
}

function cmdDoctor(argv) {
  const positional = argv.filter((a) => !a.startsWith("-"));
  const { kind, root, vendored } = resolveDoctorRoot(positional[0] || ".");
  const issues = [];
  const notes = [];

  const spine = ["ARCHITECTURE.md", "00-USAGE.md", "AGENTS.md", "DECISIONS.md"];
  for (const f of spine) {
    if (!fs.existsSync(path.join(vendored, f))) issues.push(`missing kit spine: ${f}`);
  }

  if (kind === "product") {
    for (const f of ["AGENTS.md", "README.md"]) {
      const p = path.join(root, f);
      if (!fs.existsSync(p)) {
        issues.push(`missing product file: ${f}`);
        continue;
      }
      const text = fs.readFileSync(p, "utf8");
      if (/\{\{[A-Z0-9_]+\}\}/.test(text)) {
        issues.push(`${f} still contains {{PLACEHOLDERS}} — replace them`);
      }
    }
    if (!fs.existsSync(path.join(root, ".gitignore"))) {
      issues.push(`missing .gitignore (.env files are not ignored) — run "npx software-factory-all-in-one@latest update ${root}", then copy ${path.join(root, KIT_DIR, "templates", "gitignore.template")} to ${path.join(root, ".gitignore")}`);
    }
    if (!fs.existsSync(path.join(root, "my-project-requirements.md"))) {
      notes.push("my-project-requirements.md not found — create it to activate planning (00-USAGE)");
    }
    const harnesses = detectHarnesses(root);
    if (!harnesses.length) notes.push("no local harness markers (.cursor, .claude, .codex, …)");
    else notes.push(`harness markers: ${harnesses.join(", ")}`);
    if (!fs.existsSync(path.join(root, ".cursor", "rules")) && !fs.existsSync(path.join(root, ".codex"))) {
      notes.push("seeded harness rule folders not found — re-seed templates if this is unexpected");
    }
  } else {
    notes.push("doctor running on kit repository (not a product planning repo)");
  }

  // Kit self-checks when doctor is on kit or when product wants a quick vendored sanity pass
  const checks = ["check-forever-generic.mjs", "check-structure.mjs"];
  for (const script of checks) {
    const scriptPath = path.join(vendored, "scripts", script);
    if (!fs.existsSync(scriptPath)) {
      issues.push(`missing ${script}`);
      continue;
    }
    const r = spawnSync(process.execPath, [scriptPath], {
      cwd: vendored,
      encoding: "utf8",
    });
    if (r.status !== 0) {
      issues.push(`${script} failed:\n${(r.stderr || r.stdout || "").trim().slice(0, 800)}`);
    } else {
      notes.push(`${script}: ok`);
    }
  }

  console.log(`sfaio doctor · ${kind} · ${root}`);
  for (const n of notes) console.log(`  note: ${n}`);
  if (issues.length) {
    for (const i of issues) console.error(`  FAIL: ${i}`);
    process.exit(1);
  }
  console.log("  ok");
}

const argv = process.argv.slice(2);
const cmd = argv[0];
const rest = argv.slice(1);

if (!cmd || cmd === "help" || cmd === "-h" || cmd === "--help") {
  usage();
  process.exit(0);
}

if (cmd === "init") cmdInit(rest);
else if (cmd === "update") cmdUpdate(rest);
else if (cmd === "doctor") cmdDoctor(rest);
else die(`unknown command "${cmd}" — try: sfaio help`);
