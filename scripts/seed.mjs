#!/usr/bin/env node
/**
 * Seed a product planning repository from this kit (zero dependencies).
 *
 *   node scripts/seed.mjs <target-dir> [--dry-run]
 *       From a clone of this kit: creates <target-dir> (or fills an empty one) with the vendored kit in
 *       <target>/software-factory-all-in-one/ and templates/ instantiated at the product root.
 *   node scripts/seed.mjs --in-place [<repository>] [--dry-run]
 *       Inside a repository (default: the one this script is in) created with GitHub "Use this template": moves the kit into
 *       software-factory-all-in-one/ (.git and an existing my-project-requirements.md stay at the root)
 *       and instantiates templates/ at the root.
 *   node scripts/seed.mjs --update <target-dir> [--dry-run]
 *       Replaces <target>/software-factory-all-in-one/ with this kit version. Product files are never
 *       touched; compare software-factory-all-in-one/templates/ with your product files (see CHANGELOG.md).
 *
 * Never overwrites an existing product file: conflicts are listed and nothing is written.
 * Template mapping: AGENTS.template.md → AGENTS.md · LICENSE.template → LICENSE · cursor-rules/ → .cursor/rules/ ·
 * codex/ → .codex/ · agent-discovery/* → root (its README stays in the kit) · implementation/ stays in the kit
 * (copy those workflows into implementation repositories when you create them — see 09-CI-CD.md).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LIST, PRIVATE, RECORDS, fingerprint, isWholeRecord, kitVersion, placedPrint, publishedPrints, readList, templateTarget } from "./kit-files.mjs";

const KIT_DIR = "software-factory-all-in-one";
const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const positional = args.filter((a) => !a.startsWith("-"));
const mode = args.includes("--in-place") ? "in-place" : args.includes("--update") ? "update" : "seed";
const SKIP = new Set([".git", "node_modules"]);
const KEEP_AT_ROOT = new Set([".git", "my-project-requirements.md"]);
// The kit's own top-level entries — the only things --in-place moves. check-structure.mjs keeps this list exact.
const KIT_TOP = new Set([
  ".github", ".gitattributes", ".gitignore", "AGENTS.md", "CHANGELOG.md", "ARCHITECTURE.md", "CLAUDE.md", "DECISIONS.md", "00-USAGE.md", "01-STEPS.md", "02-DELIVERY.md", "03-PROTOTYPE.md", "04-FEATURE_SDLC.md",
  "05-PROMPTS.md", "06-LESSONS.md", "07-judgment", "08-IMPLEMENTATION-DAY.md", "09-CI-CD.md", "CODE_OF_CONDUCT.md",
  "CONTRIBUTING.md", "EXCELLENCE.md", "LICENSE", "llms.txt", "README.md", "SECURITY.md", "agents", "assets", "architecture-patterns", "business-domains", "code-quality", "company", "coverage", "design-patterns", "freelance", "languages", "markets", "system-design",
  "examples", "scripts", "technologies", "templates",
  "package.json", "bin", "mcp", "routing-manifest.json",
]);

function die(msg) {
  console.error(`seed: ${msg}`);
  process.exit(1);
}
// An ignored option would write for real ("--dryrun"), so anything unknown stops here.
const unknown = args.filter((a) => a.startsWith("-") && !["--dry-run", "--in-place", "--update"].includes(a));
if (unknown.length) die(`unknown option ${unknown.join(", ")}; nothing was changed`);
if (args.includes("--in-place") && args.includes("--update")) die("--in-place and --update do not go together; nothing was changed");
if (positional.length > 1) die(`unexpected argument ${positional.at(-1)}; nothing was changed`);
const real = (p) => {
  // Resolve symlinks for the deepest existing ancestor so aliases of the kit are recognised.
  let base = path.resolve(p);
  const rest = [];
  while (!fs.existsSync(base) && path.dirname(base) !== base) {
    rest.unshift(path.basename(base));
    base = path.dirname(base);
  }
  return path.join(fs.existsSync(base) ? fs.realpathSync(base) : base, ...rest);
};
const inside = (parent, child) => {
  const rel = path.relative(real(parent), real(child));
  return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
};
/** A destination conflicts if it exists or if any ancestor under root exists as a non-directory. */
function conflictAt(root, rel) {
  const parts = rel.split("/");
  let cur = root;
  for (let i = 0; i < parts.length; i++) {
    cur = path.join(cur, parts[i]);
    let st;
    try {
      st = fs.lstatSync(cur); // lstat: dangling links count as present
    } catch {
      return null;
    }
    if (st.isSymbolicLink()) return `${parts.slice(0, i + 1).join("/")} (a symbolic link — the seed never writes through links)`;
    if (i < parts.length - 1 && !st.isDirectory()) return `${parts.slice(0, i + 1).join("/")} (a file where a folder is needed)`;
  }
  return rel;
}

function listFiles(dir, base = dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) listFiles(p, base, out);
    else if (ent.isFile()) out.push(path.relative(base, p).split(path.sep).join("/"));
  }
  return out;
}

/**
 * Everything under dir that isKits does not call the kit's own, for the moves that must not carry or delete what a person put there:
 * links count, and so does a folder such as node_modules/, which listFiles leaves out.
 */
function strangersIn(dir, isKits, base = dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    const rel = path.relative(base, p).split(path.sep).join("/");
    if (ent.isDirectory() && !SKIP.has(ent.name)) strangersIn(p, isKits, base, out);
    else if (!SYSTEM.test(rel) && !(ent.isFile() && isKits(rel, p))) out.push(ent.isDirectory() ? `${rel}/` : rel);
  }
  return out;
}
const few = (names) => `${names.slice(0, 10).join(", ")}${names.length > 10 ? ` and ${names.length - 10} more` : ""}`;

// npm installs the kit's own .gitignore under the name .npmignore; the vendored copy gets its real name back.
const vendoredName = (rel) => (rel === ".npmignore" ? ".gitignore" : rel);
const SYSTEM = /(^|\/)(\.DS_Store|Thumbs\.db)$/;
/** The command that brings a complete copy, for what was asked here. */
const again = () => mode === "in-place" ? "Clone the template again" : `Use a complete copy: npx software-factory-all-in-one@latest ${mode === "update" ? "update" : "init"} "${positional[0]}"`;
/**
 * The files of the kit itself: exactly those on the list it ships (scripts/build-manifest.mjs writes it from git).
 * Never "everything here", and never git's own answer: a file you committed beside the kit is still yours.
 */
function kitInventory(root = KIT) {
  let shipped;
  try {
    shipped = readList(root);
  } catch (err) {
    die(`this copy of the kit is incomplete, so nothing was changed: ${err.message}. ${again()}`);
  }
  if (!shipped) die(`${LIST} is missing, so the kit's files cannot be told from yours. Nothing was changed. ${again()}`);
  // Beside a real .gitignore, an .npmignore is somebody's own file.
  const packed = !fs.existsSync(path.join(root, ".gitignore"));
  const files = listFiles(root).filter((rel) => (rel === ".npmignore" ? packed : shipped.has(rel)));
  const here = new Set(files.map(vendoredName));
  const missing = [...shipped.keys()].filter((rel) => !here.has(rel));
  if (missing.length) die(`this copy of the kit is incomplete, so nothing was changed. Missing: ${few(missing)}. ${again()}`);
  // Text that somebody wrote into a kit file would travel into the product with it.
  const changed = files.filter((rel) => vendoredName(rel) !== LIST && fingerprint(path.join(root, rel)) !== shipped.get(vendoredName(rel)));
  if (changed.length) die(`these files of the kit were changed, so nothing was written: ${few(changed)}. ${again()} (in your own fork, record a deliberate change first: node scripts/build-manifest.mjs)`);
  return files;
}

/** A new repository starts on a Node.js that its checks run on; npx only warns about an older one, in words few people read. */
function needSupportedNode() {
  const least = JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).engines.node.replace(">=", "");
  const { node } = process.versions;
  if (node.localeCompare(least, "en", { numeric: true }) < 0) die(`this needs Node.js ${least} or newer, and this computer runs ${node}; nothing was changed. Install the current LTS from https://nodejs.org/, open a new terminal and run it again`);
}

function planTemplates(kitRoot, files = listFiles(path.join(kitRoot, "templates"))) {
  return files
    .filter((rel) => !PRIVATE.test(rel))
    .map((rel) => ({ from: path.join(kitRoot, "templates", rel), dest: templateTarget(rel) }))
    .filter((p) => p.dest);
}


function copy(from, to) {
  if (DRY) return;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

/** Windows refuses a rename for a moment while an editor, a virus scanner or an agent reads the folder. */
function rename(from, to) {
  for (let attempt = 1; ; attempt++) {
    try {
      return fs.renameSync(from, to);
    } catch (err) {
      if (attempt === 10 || !["EPERM", "EACCES", "EBUSY"].includes(err.code)) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100 * attempt);
    }
  }
}

/** Two updates at once would take the kit folder from each other, so each first makes this empty folder, which only one can. */
function claim(repo) {
  const mark = path.join(repo, `.${KIT_DIR}.kept-updating`);
  try {
    fs.mkdirSync(mark);
  } catch (err) {
    if (err.code !== "EEXIST") return; // no such repository, or no right to write there: the steps after this one say so
    die(`another update of ${repo} is running, so this one changed nothing. If none is running, because one was stopped halfway, delete ${mark} and run it again`);
  }
  process.on("exit", () => fs.rmSync(mark, { recursive: true, force: true }));
}

/** The person writes one file; the agent does the rest (00-USAGE § Step 2). */
function nextSteps(repo) {
  const steps = [
    ...(mode === "in-place" ? [] : [`cd "${repo}"`]),
    ...(fs.existsSync(path.join(repo, ".git")) ? [] : ["git init -b main"]),
    ...(fs.existsSync(path.join(repo, "my-project-requirements.md")) ? [] : [`Write what you want to build in a new file here, my-project-requirements.md: your own words, any language, rough is fine (an example: ${KIT_DIR}/examples/my-project-requirements.example.md)`]),
    "Open this folder in your AI agent (Cursor, Codex, Claude Code, ...) and say hello. It plans from that file, fills in the {{PLACEHOLDERS}} and can make the first commit",
  ];
  return `next:\n${steps.map((step, i) => `    ${i + 1}. ${step}`).join("\n")}\n  Your idea is in this repository, so make its online copy private before you push`;
}

function report(lines) {
  console.log((DRY ? "[dry run] " : "") + lines.join("\n  "));
}

{
  // The work takes seconds, and stopped halfway it would leave half a kit, so Ctrl-C lets it finish.
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {});
  if (mode === "seed") {
    if (!positional[0]) die("usage: node scripts/seed.mjs <target-dir> [--dry-run]");
    const target = path.resolve(positional[0]);
    if (inside(KIT, target)) die("the target must be outside this kit folder");
    if (fs.existsSync(target) && !fs.statSync(target).isDirectory()) die(`${target} is a file, not a folder; nothing was changed`);
    const vendored = path.join(target, KIT_DIR);
    if (fs.existsSync(vendored)) die(`${vendored} already exists, so this is a product already. To bring its kit up to date: npx software-factory-all-in-one@latest update "${target}"`);
    const kitFiles = kitInventory();
    needSupportedNode();
    const plan = planTemplates(KIT, kitFiles.filter((rel) => rel.startsWith("templates/")).map((rel) => rel.slice("templates/".length)));
    const conflicts = [...new Set([...plan.map((p) => conflictAt(target, p.dest)), conflictAt(target, `${KIT_DIR}/README.md`)].filter(Boolean))];
    if (conflicts.length) die(`refusing to overwrite existing files in ${target}:\n  - ${conflicts.join("\n  - ")}`);
    try {
      if (!DRY) {
        fs.mkdirSync(target, { recursive: true });
        fs.mkdirSync(vendored); // of two seeds at once, only one gets past this line
      }
    } catch (err) {
      die(`could not start in ${target} (${err.message}); nothing was seeded`);
    }
    // Nothing here existed before (the conflicts above), so a failed seed takes back exactly what it wrote.
    const written = [];
    try {
      for (const p of plan) {
        written.push(path.join(target, p.dest));
        copy(p.from, written.at(-1));
      }
      for (const rel of kitFiles) copy(path.join(KIT, rel), path.join(vendored, vendoredName(rel)));
    } catch (err) {
      for (const f of [...written, vendored]) fs.rmSync(f, { recursive: true, force: true });
      die(`could not write to ${target} (${err.message}); the files written so far were removed again`);
    }
    report([
      `seeded ${target}`,
      `vendored kit: ${KIT_DIR}/ (${kitVersion(KIT)}, ${kitFiles.length} files — read-only; improve it upstream with a pull request)`,
      `templates:    ${plan.length} files at the product root`,
      nextSteps(target),
    ]);
  } else if (mode === "in-place") {
    const root = positional[0] ? path.resolve(positional[0]) : KIT;
    if (!fs.existsSync(path.join(root, ".git"))) die(`${root} is not the root of a git repository created from the template; nothing was changed`);
    if (fs.existsSync(path.join(root, KIT_DIR))) die(`${KIT_DIR}/ already exists — this repository is already seeded`);
    let name;
    try {
      name = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).name;
    } catch {}
    if (name !== KIT_DIR || !fs.existsSync(path.join(root, "ARCHITECTURE.md"))) die(`${root} is not a fresh clone of the template; nothing was changed. To start in a new folder: npx software-factory-all-in-one@latest init <target-dir>`);
    const vendored = path.join(root, KIT_DIR);
    const plan = planTemplates(root);
    const conflicts = plan.filter((p) => KEEP_AT_ROOT.has(p.dest.split("/")[0])).map((p) => p.dest);
    if (conflicts.length) die(`template files would overwrite kept root files: ${conflicts.join(", ")}`);
    const unknown = fs.readdirSync(root).filter((e) => !KEEP_AT_ROOT.has(e) && !KIT_TOP.has(e));
    if (unknown.length) {
      die(`not a fresh repository from the template — unexpected root entries: ${unknown.join(", ")}. Move them away, or seed a new directory: node scripts/seed.mjs <target-dir>`);
    }
    // A file of yours inside a kit folder would land in the product with the templates, so it stops the move.
    const shipped = new Set(kitInventory(root));
    needSupportedNode();
    const strangers = strangersIn(root, (rel) => shipped.has(rel)).filter((rel) => KIT_TOP.has(rel.split("/")[0]));
    if (strangers.length) die(`these files are not part of the kit, so nothing was moved: ${few(strangers)}. Move them out of the kit's folders, then run it again`);
    const entries = fs.readdirSync(root).filter((e) => KIT_TOP.has(e));
    if (!DRY) {
      fs.mkdirSync(vendored);
      const done = [];
      const written = [];
      try {
        for (const e of entries) {
          rename(path.join(root, e), path.join(vendored, e));
          done.push(e);
        }
        for (const p of planTemplates(vendored)) {
          written.push(path.join(root, p.dest));
          copy(p.from, written.at(-1));
        }
      } catch (err) {
        for (const top of new Set(written.map((f) => path.relative(root, f).split(path.sep)[0]))) fs.rmSync(path.join(root, top), { recursive: true, force: true });
        for (const e of done) rename(path.join(vendored, e), path.join(root, e));
        fs.rmdirSync(vendored);
        die(`could not move the kit (${err.message}); everything is back in its place. Close the programs and terminals that use this folder, then run it again`);
      }
    }
    report([
      `seeded in place: ${root}`,
      `moved ${entries.length} kit entries (${kitVersion(DRY ? root : vendored)}) into ${KIT_DIR}/ (read-only; improve it upstream with a pull request)`,
      `templates: ${plan.length} files at the repository root`,
      nextSteps(root),
    ]);
  } else {
    if (!positional[0]) die("usage: node scripts/seed.mjs --update <product-repo> [--dry-run]");
    const vendored = path.join(path.resolve(positional[0]), KIT_DIR);
    if (!DRY) claim(path.dirname(vendored));
    if (!fs.existsSync(vendored)) die(`${vendored} not found — seed the repository first`);
    if (!fs.lstatSync(vendored).isDirectory() ||
        !["ARCHITECTURE.md", "scripts/seed.mjs"].every((file) => fs.lstatSync(path.join(vendored, file), { throwIfNoEntry: false })?.isFile())) {
      die(`refusing to replace ${vendored}: not a vendored kit`);
    }
    if (!fs.existsSync(path.join(path.dirname(vendored), "AGENTS.md"))) die(`refusing to replace ${vendored}: ${path.dirname(vendored)} has no AGENTS.md, so it is not a repository seeded from the kit`);
    if (inside(vendored, KIT) || inside(KIT, vendored)) die("cannot update the kit from itself");
    if (fs.existsSync(path.join(vendored, ".git"))) die(`refusing to replace ${vendored}: it is a git repository of its own; update it with git pull`);
    const kitFiles = kitInventory();
    const fromVersion = kitVersion(vendored);
    // What a person put into the kit folder, or changed in it, is kept beside the new kit instead of deleted.
    // Neither a name nor a content proves it alone: a file is the kit's own only when a kit published exactly this at this place.
    const published = publishedPrints(KIT);
    const current = readList(KIT);
    const theirs = strangersIn(vendored, (rel, file) => {
      if (RECORDS.includes(rel)) return isWholeRecord(vendored, rel, KIT);
      const print = fingerprint(file);
      return current.get(rel) === print || published.has(placedPrint(rel, print));
    });
    // One folder beside the kit holds the new copy, the old one and what is theirs. Git ignores it whole, so a log or a key that
    // the kit's .gitignore hid stays hidden; its name starts with a dot, so the product's own checks pass it by.
    let work = path.join(path.dirname(vendored), `.${KIT_DIR}.kept-`);
    try {
      if (!DRY) work = fs.mkdtempSync(work); // always a new folder, so whatever is removed below is this run's own
    } catch (err) {
      die(`could not stage the new kit (${err.message}); the installed kit is unchanged`);
    }
    const [staged, backup, kept] = ["new", "old", "yours"].map((name) => path.join(work, name));
    if (!DRY) {
      const discard = () => fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
      // Stage the new copy, swap, and keep the old copy until the swap succeeded.
      try {
        fs.writeFileSync(path.join(work, ".gitignore"), "*\n");
        for (const rel of kitFiles) copy(path.join(KIT, rel), path.join(staged, vendoredName(rel)));
        if (listFiles(staged).length !== kitFiles.length) throw new Error("not every file arrived");
        readList(staged);
      } catch (err) {
        discard();
        die(`could not stage the new kit (${err.message}); the installed kit is unchanged`);
      }
      try {
        rename(vendored, backup);
      } catch (err) {
        discard();
        die(`could not replace ${vendored} (${err.message}); the installed kit is unchanged. Close the programs and terminals that use this folder, then run the update again`);
      }
      try {
        rename(staged, vendored);
      } catch (err) {
        try {
          rename(backup, vendored);
        } catch (again) {
          die(`could not swap in the new kit (${err.message}) or put the installed one back (${again.message}). It is whole in ${backup}: close the programs that use the folder, move it to ${vendored} and run the update again`);
        }
        discard();
        die(`could not swap in the new kit (${err.message}); the installed kit was restored`);
      }
      let moved = 0;
      try {
        // Moved, never copied or written to: a link stays a link, and what it points to is not touched.
        for (const rel of theirs) {
          fs.mkdirSync(path.dirname(path.join(kept, rel)), { recursive: true });
          rename(path.join(backup, rel), path.join(kept, rel));
          moved++;
        }
        fs.rmSync(theirs.length ? backup : work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
      } catch (err) {
        theirs.length = moved; // the report names only what really is in the kept folder
        console.error(`seed: the kit is updated, but the old copy was not removed (${err.message}). It is in ${backup}: take any file of yours from it, then delete ${work}`);
      }
    }
    report([
      `updated ${vendored}: ${fromVersion === kitVersion(KIT) ? `already ${fromVersion}, its files renewed` : `${fromVersion} → ${kitVersion(KIT)}`} (${kitFiles.length} files)`,
      ...(theirs.length ? [`kept what is not the kit's own, or was changed in it, in ${kept}: ${few(theirs)}. Git ignores that folder: move yours into your product's own folders, then delete ${work}`] : []),
      `product files untouched — compare ${KIT_DIR}/templates/ with your product files (see ${KIT_DIR}/CHANGELOG.md)`,
    ]);
  }
}
