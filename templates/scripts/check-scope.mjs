#!/usr/bin/env node
/**
 * Fails CI if someone adds real application-stack markers outside project-ui/.
 * This planning repo may only contain the UI prototype under project-ui/, and CI installs, tests, lints and builds a prototype that has a package.json.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { SHAPE, checksOf, workflowsOf } from "./workflow-steps.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (msg) => {
  console.error(`check-scope: ${msg}`);
  process.exit(1);
};

/** Paths relative to repo root that must never appear (implementation apps). */
const bannedExact = [
  "package.json",
  "composer.json",
  "artisan",
  "Cargo.toml",
  "go.mod",
  "Gemfile",
  "pom.xml",
  "build.gradle",
  "build.gradle.kts",
  "pyproject.toml",
  "requirements.txt",
  "Pipfile",
  "setup.py",
  "manage.py",
  "pubspec.yaml",
  "Package.swift",
  "deno.json",
  "deno.jsonc",
  "mix.exs",
];
/** Projects named after themselves: .NET and Xcode (a folder). */
const bannedKinds = /\.(?:csproj|fsproj|vbproj|sln|slnx|xcodeproj)$/i;

/** Directory names that signal a second app tree at the repo root. */
const bannedRootDirs = ["app/Http", "app/Models", "database/migrations", "resources/views"];

for (const rel of bannedRootDirs) {
  if (existsSync(join(root, rel))) {
    fail(`forbidden backend tree at repo root: ${rel}/`);
  }
}

/** The two folders of the root that are not searched: the prototype, the only app here, and the vendored kit. */
const allowedRoots = ["project-ui", "software-factory-all-in-one"].map((name) => join(root, name));

/** Folders of git, editors, agents and package managers: their plugins and caches are not this product's application. */
const toolDirs = /^\.(?:git|github|gitlab|husky|vscode|idea|fleet|zed|cursor|claude|codex|gemini|windsurf|devin|agents?|grok|trae|lingma|kiro|qoder|roo|cline|continue|aider|augment|junie|factory|amp|opencode|openhands|codebuddy|qwen|impeccable|specify|venv|cache|npm|yarn|pnpm-store|next|turbo|terraform|tox|software-factory-all-in-one\.kept-\w+)$/;

/** Code of an application needs no manifest to be one. Scripts of this repository stand in scripts/, samples in docs/ and the hub, and a tool's settings at the root. */
const codeFile = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|php|py|rb|go|rs|java|kt|swift|dart|cs|fs|vb|scala|exs?|cpp|cc)$/i;
const isCode = (rel) => codeFile.test(rel) && !/^(?:scripts|docs|engineering-execution-hub|venv)\//.test(rel) && !/^(?:\.[^/]+|[^/]+\.config)\.[cm]?[jt]s$/i.test(rel);

const walkBannedNames = (dir) => {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (name === "node_modules" || name === "vendor" || toolDirs.test(name) || allowedRoots.includes(full)) continue;
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory() && !bannedKinds.test(name)) {
      walkBannedNames(full);
      continue;
    }
    if (bannedExact.includes(name) || bannedKinds.test(name)) {
      fail(`forbidden file outside project-ui/: ${relative(root, full)} (keep apps out of this planning repo)`);
    }
    if (isCode(relative(root, full).replaceAll("\\", "/"))) {
      fail(`application code outside project-ui/: ${relative(root, full)} (it belongs in an implementation repository; a script of this planning repo stands in scripts/, a sample in docs/)`);
    }
  }
};

walkBannedNames(root);

if (!existsSync(join(root, "project-ui", "package.json"))) {
  console.log("check-scope: no project-ui/package.json yet — fine until the prototype step (software-factory-all-in-one/01-STEPS.md, Phase 4).");
} else {
  let scripts;
  try {
    scripts = JSON.parse(readFileSync(join(root, "project-ui", "package.json"), "utf8")).scripts ?? {};
  } catch (err) {
    fail(`project-ui/package.json cannot be read (${err.message})`);
  }
  // The steps wait as comments in ci.yml; forgotten there, they would leave every prototype change unchecked.
  const workflows = workflowsOf(root, "project-ui");
  const commands = workflows.flatMap(({ file, commands }) => commands.map((one) => ({ ...one, file })));
  const found = commands.filter(({ cwd }) => cwd === "project-ui").map(({ file, command, events }) => ({ file, events, ...checksOf(command, scripts) }));
  // One event has to bring all four: tests on a pull request and the build on a push leave each of them half checked.
  const [lacks] = ["pull_request to main", "push to main", "pull_request to master", "push to master"].map((event) => ["install", "test", "lint", "build"].filter((check) => !found.some(({ checks, events }) => events.includes(event) && checks.includes(check)))).sort((a, b) => a.length - b.length);
  if (lacks.length) {
    const passedOver = workflows.flatMap((workflow) => workflow.passedOver).filter(({ text }) => text === null || text.includes("project-ui"));
    const elsewhere = commands.filter(({ command, cwd }) => cwd !== "project-ui" && command.includes("project-ui")).map(({ file, command, cwd }) => `${file}: "${command}" runs in "${cwd}": name the folder in working-directory`);
    const apart = lacks.some((check) => found.some(({ checks }) => checks.includes(check)))
      ? [`the checks are split between events or branches: ${[...new Set(found.filter(({ checks }) => checks.length).map(({ file, events }) => `${file} runs on ${events.join(", ")}`))].join("; ")}`]
      : [];
    const reasons = [...new Set([...apart, ...passedOver.map(({ why }) => why), ...elsewhere, ...found.filter(({ why }) => why).map(({ file, why }) => `${file}: ${why}`)])];
    fail([
      `project-ui/ has a package.json, and no workflow is sure to ${lacks.join(", ")} it whenever a pull request, or whenever a push, changes one of its files.`,
      ...(reasons.length ? ["What does not count:", ...reasons.map((why) => `  - ${why}`)] : []),
      "Uncomment the prototype steps at the end of the template's ci.yml and give project-ui/package.json the scripts they run. Steps of your own count in this shape:",
      SHAPE,
    ].join("\n"));
  }
  if (!["package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb"].some((f) => existsSync(join(root, "project-ui", f)))) fail("project-ui/ has a package.json but no lockfile, so CI may install other versions than you did: commit the lockfile");
}

console.log("check-scope: ok");
