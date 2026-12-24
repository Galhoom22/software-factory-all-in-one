#!/usr/bin/env node
/**
 * Fails CI if someone adds real application-stack markers outside project-ui/.
 * This planning repo may only contain the UI prototype under project-ui/, and CI installs, tests, lints and builds a prototype that has a package.json.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { checksOf, folderAt, workflowsOf } from "./workflow-steps.mjs";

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
  }
};

walkBannedNames(root);

if (!existsSync(join(root, "project-ui", "package.json"))) {
  console.log("check-scope: no project-ui/package.json yet — fine until the prototype step (software-factory-all-in-one/01-STEPS.md, Phase 4).");
} else {
  // The steps wait as comments in ci.yml; forgotten there, they would leave every prototype change unchecked.
  const named = /\s(?:--prefix|--dir|--cwd|-C)(?:=|\s+)(?:"([^"]+)"|'([^']+)'|(\S+))/;
  /** The folder whose package.json a command uses: the one it names, or the nearest above the place where it runs. */
  const packageOf = ({ command, cwd }) => {
    const [, ...names] = command.replace(/\s--\s.*$/, "").match(named) ?? [];
    let dir = folderAt(cwd, names.find(Boolean) ?? ".");
    while (dir.includes("/") && !dir.startsWith("/") && !existsSync(join(root, dir, "package.json"))) dir = posix.dirname(dir);
    return dir;
  };
  const steps = workflowsOf(root).map(({ starts, commands }) => ({ starts, commands: commands.filter((one) => packageOf(one) === "project-ui").map(({ command }) => command.replace(named, "")) })).filter(({ commands }) => commands.length);
  if (!steps.length) fail("project-ui/ has a package.json, but no workflow of .github/workflows/ that a pull request or a push to main starts works in it: uncomment the prototype steps at the end of ci.yml");
  let scripts;
  try {
    scripts = JSON.parse(readFileSync(join(root, "project-ui", "package.json"), "utf8")).scripts ?? {};
  } catch (err) {
    fail(`project-ui/package.json cannot be read (${err.message})`);
  }
  const lacking = (running) => {
    const done = running.flatMap(({ commands }) => commands.flatMap((command) => checksOf(command, scripts)));
    return ["install", "test", "lint", "build"].filter((check) => !done.includes(check));
  };
  const lacks = lacking(steps);
  if (lacks.length) fail(`the CI of project-ui/ does not ${lacks.join(", ")}: take the prototype steps at the end of the template's ci.yml, and give project-ui/package.json the scripts they run`);
  if (!["package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb"].some((f) => existsSync(join(root, "project-ui", f)))) fail("project-ui/ has a package.json but no lockfile, so CI may install other versions than you did: commit the lockfile");
  // A workflow with a paths filter checks only what the filter lets through.
  // Every file that git would take counts, an image and a hidden setting too, except what tools write and what only people read.
  const generated = /^(?:node_modules|dist|build|out|coverage|test-results|playwright-report|\.(?:git|next|nuxt|output|svelte-kit|astro|turbo|vercel|netlify|cache|vite|swc|parcel-cache|DS_Store)|Thumbs\.db|\.env(?:\..+)?|.*\.(?:log|tsbuildinfo|md|txt)|LICENSE)$/;
  const onDisk = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).filter((e) => !generated.test(e.name)).flatMap((e) => (e.isDirectory() ? onDisk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const inGit = () => {
    try {
      return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "project-ui"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter((f) => f && !f.split("/").some((name) => generated.test(name)));
    } catch {
      return []; // no git here, or no repository yet
    }
  };
  const files = inGit();
  for (const file of files.length ? files : onDisk("project-ui")) {
    const left = lacking(steps.filter(({ starts }) => starts(file)));
    if (left.length) fail(`a change of ${file} alone starts no workflow that does ${left.join(", ")}: take the paths filter out, or let project-ui/** through`);
  }
}

console.log("check-scope: ok");
