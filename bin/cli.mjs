#!/usr/bin/env node
/**
 * Zero-dependency Software Factory CLI (SF-56).
 * Wraps scripts/seed.mjs for init/update; doctor checks a planning repo or kit root.
 *
 *   npx software-factory-all-in-one@latest init ../acme-planning
 *   npx software-factory-all-in-one@latest update --in-place
 *   sfaio doctor .
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LIST, RECORDS, fingerprint, kitVersion, placedPrint, publishedPrints, readList, templateTarget } from "../scripts/kit-files.mjs";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEED = path.join(KIT, "scripts", "seed.mjs");
const KIT_DIR = "software-factory-all-in-one";

const HARNESS_MARKERS = [
  [".cursor", "cursor"],
  ["CLAUDE.md", "claude-code"],
  [".claude", "claude-code"],
  [".codex", "openai-codex"],
  [".gemini", "gemini"],
  [".windsurf", "windsurf"],
  [".github/copilot-instructions.md", "github-copilot"],
  [".trae", "trae"],
  [".lingma", "tongyi-lingma"],
  ["opencode.json", "opencode"],
  ["opencode.jsonc", "opencode"],
];

function die(msg) {
  console.error(`sfaio: ${msg}`);
  process.exit(1);
}

/** What a list rebuilt after a change hides: files that no kit up to this one ever published. A newer or unreleased copy is not this one's to judge. */
function neverPublished(vendored, list) {
  const version = kitVersion(vendored);
  if (vendored === KIT || !/^v[\d.]+$/.test(version) || version.localeCompare(kitVersion(KIT), "en", { numeric: true }) > 0) return [];
  const [published, current] = [publishedPrints(KIT), readList(KIT)];
  return [...list].filter(([f, print]) => !RECORDS.includes(f) && current.get(f) !== print && !published.has(placedPrint(f, print))).map(([f]) => f);
}

function usage() {
  console.log(`Software Factory All-in-One CLI (SF-56)

Usage:
  software-factory-all-in-one <command> [options]
  sfaio <command> [options]

Commands:
  init <target-dir>     Seed a new planning repository in that folder
  init --in-place       Convert a fresh GitHub-template clone into a seeded planning repo
  update [target-dir]   Refresh only the vendored ${KIT_DIR}/ folder (default: the current directory)
  update --in-place     The same, for the repository you are in (without a folder name)
  doctor [target-dir]   Health-check a planning repo or this kit (default: .)
  route '<task>'        Which kit documents to open for a task, in plain words (for agents).
                        Say what it means as well: --work=code|design|decision|text|prototype|new_product|release|document|status
                        and --touches=access|money|people|none, several with a comma, no space
  look <page> <picture.png> [width] [height] [--do="<JavaScript>"] [--scale=<1-4>] [--screen]
    Captures up to 12,000 px tall; --scale=3 is sharp enough for a store or a film, --screen leaves out what is below the screen.
                        A picture of a whole page (a file or an address), for an agent that has to see what it made
                        --do="fill('Email','anna@example.com'); press('Sign in')" uses the page first, as a person does
  trial <http://localhost:3000> [--as="<name>=<how to sign in>"]… [--pages=</a,/b>] [--forms] [--out=<folder>]
                        Uses a running web product as each kind of person and says what is wrong: dead links, script errors, who can open
                        whose pages, broken forms, double entries, signing out. --forms only where the data may be spoilt
  watch <video> <picture.png> [--at=<seconds>]
                        The frames of a video in one picture, how loud it is, and where it is empty, frozen, silent or flashing
  checklist [<feature>…] [--into=docs/checklists/<name>.md]
                        The numbered list for a kind of feature: what must hold, the usual mistake, the proof. Without a name it lists them:
                        payments, sign-in, uploads, chat, booking, shop, ui-ux and others. --into writes it as the product's own list, to be ticked ✅
  finish <area> [<area>…]
                        The questions to ask of finished work just before you hand it over: frontend, ui, ux, backend, database, business, product
  mcp                   Start the kit's MCP server on stdin/stdout (for agents)
  version               Show the version of this kit
  help                  Show this help

Options:
  --dry-run             Plan only (init/update)
  --harness=<slug>      Name your AI tool and see which agents/<slug> page it reads (the templates serve every tool)

Install:
  npx software-factory-all-in-one@latest init ../my-planning
  npx software-factory-all-in-one@latest update --in-place      (inside your planning repository)
  npx software-factory-all-in-one@latest update ../my-planning
  npx software-factory-all-in-one@latest doctor ../my-planning
`);
}

/** Splits a command's arguments. An ignored option would run for real ("--dryrun"), so anything unknown stops here. */
function parseArgs(argv, options = []) {
  if (argv.some((a) => a === "--help" || a === "-h")) {
    usage();
    process.exit(0);
  }
  const unknown = argv.filter((a) => a.startsWith("-") && !options.some((o) => (o.endsWith("=") ? a.startsWith(o) && a.length > o.length : a === o)));
  const cut = options.find((o) => unknown.some((a) => o === `${a}=` || o === a)); // "--harness claude"
  if (cut) die(`${cut} takes its value directly behind the equals sign, for example ${cut}claude-code; nothing was changed`);
  if (unknown.length) die(`unknown option ${unknown.join(", ")}; nothing was changed. Try: sfaio help`);
  const twice = options.find((o) => o.endsWith("=") && argv.filter((a) => a.startsWith(o)).length > 1);
  if (twice) die(`${twice} is given more than once; nothing was changed`);
  const positional = argv.filter((a) => !a.startsWith("-"));
  if (argv.includes("--in-place") && positional.length) die(`--in-place works in the folder you are in, and you named ${positional[0]}; nothing was changed. Leave out one of the two, or go to that folder first`);
  if (positional.length > 1) die(`one directory expected, got: ${positional.join(", ")}; nothing was changed`);
  return positional[0];
}

function detectHarnesses(dir) {
  return [...new Set(HARNESS_MARKERS.filter(([rel]) => fs.existsSync(path.join(dir, rel))).map(([, slug]) => slug))];
}

function runSeed(args, seed = SEED) {
  const r = spawnSync(process.execPath, [seed, ...args], {
    stdio: "inherit",
    cwd: path.dirname(path.dirname(seed)),
  });
  process.exit(r.status ?? 1);
}

/** Where the tool named with --harness= finds its page; a tool without one is refused before anything is written. */
function harnessPage(argv) {
  const slug = argv.find((a) => a.startsWith("--harness="))?.slice("--harness=".length);
  if (!slug) return "";
  const known = fs.readdirSync(path.join(KIT, "agents"), { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name);
  if (!known.includes(slug)) die(`the kit has no page for --harness=${slug}; nothing was changed. It has: ${known.join(", ")}. Every other tool starts at AGENTS.md and needs no option`);
  return ` · ${slug} reads ${KIT_DIR}/agents/${slug}/README.md`;
}

function cmdInit(argv) {
  const dir = parseArgs(argv, ["--dry-run", "--in-place", "--harness="]);
  const page = harnessPage(argv);
  const dry = argv.includes("--dry-run");
  const inPlace = argv.includes("--in-place");
  const target = dir ? path.resolve(dir) : null;

  if (inPlace) {
    const root = process.cwd();
    const detected = detectHarnesses(root);
    console.log(
      `sfaio: init --in-place at ${root}` +
        (detected.length ? ` · detected harness markers: ${detected.join(", ")}` : " · no harness markers yet") +
        page,
    );
    // Our own seed script converts the clone and first checks what it is: a script found in that folder is never run.
    const args = ["--in-place", root];
    if (dry) args.push("--dry-run");
    runSeed(args);
  }

  if (!target) die("init needs a target directory, for example: init ../my-planning (or, in a clone of the template, init --in-place)");
  const parent = path.dirname(target);
  const detected = detectHarnesses(parent).concat(detectHarnesses(process.cwd()));
  const unique = [...new Set(detected)];
  console.log(
    `sfaio: init → ${target}` +
      (unique.length ? ` · nearby harness markers: ${unique.join(", ")}` : "") +
      page,
  );
  const args = [target];
  if (dry) args.push("--dry-run");
  runSeed(args);
}

function cmdUpdate(argv) {
  const root = path.resolve(parseArgs(argv, ["--dry-run", "--in-place"]) || ".");
  const dry = argv.includes("--dry-run");
  if (!fs.existsSync(path.join(root, KIT_DIR))) {
    if (path.basename(root) === KIT_DIR) die(`${root} is the kit folder itself; run the update one folder up, at the root of your repository. Nothing was changed`);
    die(`no ${KIT_DIR}/ folder in ${root}; run the update at the root of a seeded repository, or name it: update <dir>. Nothing was changed`);
  }
  const args = ["--update", root];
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

/** Placeholders left in the product's files, but for those named in passOver: facts asked for in the two files every agent opens first, and content of later documents. */
function openPlaceholders(root, vendored, passOver) {
  const PLACEHOLDER = /\{\{[A-Z0-9_]+\}\}/g;
  const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");
  // Double braces with another name belong to the product or to a tool in it, such as the variables of a mail text.
  const templates = path.join(vendored, "templates");
  const names = new Set((fs.existsSync(templates) ? fs.readdirSync(templates, { recursive: true }) : []).flatMap((f) => (isFile(path.join(templates, f)) ? read(path.join(templates, f)).match(PLACEHOLDER) || [] : [])));
  const factNames = new Set(["AGENTS.template.md", "README.md"].flatMap((f) => read(path.join(vendored, "templates", f)).match(PLACEHOLDER) || []));
  const skip = new Set([".git", "node_modules", ".next", "dist", "vendor", KIT_DIR]);
  const factPlaces = new Map();
  const content = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory() && !skip.has(ent.name) && !ent.name.startsWith(`.${KIT_DIR}.kept-`)) walk(p);
      if (!ent.isFile() || !/(\.(md|mdc|txt|json|ya?ml|toml|mjs)|LICENSE|CODEOWNERS)$/.test(ent.name)) continue;
      const rel = path.relative(root, p).split(path.sep).join("/");
      if (passOver.has(rel)) continue;
      const open = new Map();
      // The decision log ends with an empty entry, the shape to copy; its lines are the template's own.
      const shape = new Set(rel === "docs/DECISIONS.md" ? read(path.join(vendored, "templates", rel)).split(/\r?\n/).slice(3).filter((l) => l.includes("{{")) : []);
      read(p).split(/\r?\n/).forEach((line, i) => {
        const found = shape.has(line) ? [] : (line.match(PLACEHOLDER) || []).filter((n) => names.has(n));
        for (const name of new Set(found.filter((n) => factNames.has(n)))) {
          factPlaces.set(name, [...(factPlaces.get(name) || []), `${rel}:${i + 1}`]);
        }
        for (const name of new Set(found.filter((n) => !factNames.has(n)))) open.set(name, [...(open.get(name) || []), i + 1]);
      });
      if (open.size) content.push(`${rel}: ${[...open].map(([name, lines]) => `${name} ${lines.join(",")}`).join(" · ")}`);
    }
  };
  walk(root);
  return { facts: [...factPlaces].map(([name, places]) => `${name} in ${places.join(", ")}`), content };
}

/** A folder or a dead link in a document's place is no document. */
const isFile = (p) => fs.statSync(p, { throwIfNoEntry: false })?.isFile() ?? false;

/** Git about an examined folder. Windows looks for git.exe in cwd first, and a repository's own settings can start a program (fsmonitor): neither may run. */
const gitAbout = (root, ...args) => spawnSync("git", ["-c", "core.fsmonitor=false", "-C", root, ...args], { cwd: KIT, encoding: "utf8", maxBuffer: 1 << 26 });

/** The names that hold real values on somebody's machine: `.env` alone in .gitignore leaves the others open. */
const ENV_FILES = [".env", ".env.local", ".env.production", ".env.staging", ".env.development.local"];

/** The files that the seed wrote, if every one is still as it wrote it: then nobody has begun, and their blanks are no fault. */
function untouchedSeed(root, vendored) {
  let list;
  try {
    list = readList(vendored);
  } catch {} // a damaged list is reported where the kit is compared with it
  const seeded = [...(list?.keys() ?? [])].filter((f) => f.startsWith("templates/")).map((f) => [f, templateTarget(f.slice("templates/".length))]).filter(([, target]) => target);
  return new Set(seeded.every(([f, target]) => isFile(path.join(root, target)) && fingerprint(path.join(root, target)) === list.get(f)) ? seeded.map(([, target]) => target) : []);
}

/** An environment file with values; an example without them may be in git. */
const isEnvFile = (f) => /(^|\/)\.env(\.[^/]+)?$/i.test(f) && !/\.(example|sample|template|dist)$/i.test(f);

/** Those git would take into a commit, the usual names and every one that is there: git's own answer; without git, the last line of .gitignore that names each. */
function openEnvFiles(root, notes) {
  const { status, stdout } = gitAbout(root, "check-ignore", "--no-index", "--verbose", ...ENV_FILES);
  if (status === 0 || status === 1) {
    // "<file with the rule>:<line>:<rule>\t<name>". A rule outside the repository's .gitignore files protects only this computer.
    const shared = new Set(stdout.split(/\r?\n/).filter((l) => /^(?![a-z]:|\/|~)(?:[^:]*\/)?\.gitignore:\d+:(?!!)/i.test(l)).map((l) => l.split("\t")[1]));
    return [...new Set([...ENV_FILES.filter((f) => !shared.has(f)), ...envFilesGitSees(root, "--others", "--exclude-per-directory=.gitignore")])];
  }
  notes.push("git could not be asked here (no git, or no repository yet), so .env files were judged by the lines of .gitignore alone, and files already in git were not checked. Run doctor again after git init");
  const lines = fs.readFileSync(path.join(root, ".gitignore"), "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => /^!?(?:(?:\*\*)?\/)?[\w.*-]+$/.test(l));
  const names = (line, file) => new RegExp(`^${line.replace(/^!?(?:(?:\*\*)?\/)?/, "").replaceAll(".", "\\.").replace(/\*+/g, ".*")}$`).test(file);
  const there = fs.readdirSync(root).filter(isEnvFile);
  return [...new Set([...ENV_FILES, ...there])].filter((file) => lines.filter((l) => names(l, file)).at(-1)?.startsWith("!") !== false);
}

/** Environment files among those git lists: the tracked ones, for which an ignore rule does nothing, or the ones its options ask for. */
function envFilesGitSees(root, ...options) {
  const { status, stdout } = gitAbout(root, "ls-files", "-z", ...options);
  return status === 0 ? stdout.split("\0").filter(isEnvFile) : [];
}

async function cmdDoctor(argv) {
  const { kind, root, vendored } = resolveDoctorRoot(parseArgs(argv) || ".");
  const issues = [];
  const notes = [];

  const spine = ["ARCHITECTURE.md", "00-USAGE.md", "AGENTS.md", "DECISIONS.md"];
  for (const f of spine) {
    if (!isFile(path.join(vendored, f))) issues.push(`missing kit spine: ${f}`);
  }

  if (kind === "product") {
    // The product's own list names what it cannot do without. One seeded before that list existed has a loop in its CI instead; without either, the template's list counts.
    const workflow = path.join(root, ".github", "workflows", "ci.yml");
    const ci = isFile(workflow) ? fs.readFileSync(workflow, "utf8").replace(/^\s*#.*$/gm, "").replace(/\\\r?\n\s*/g, " ") : "";
    const listed = (dir) => {
      const file = path.join(dir, "scripts", "required-files.txt");
      return isFile(file) ? fs.readFileSync(file, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")) : null;
    };
    const own = listed(root);
    const whole = !own || ["AGENTS.md", "docs/AGENT_START.md", "docs/OWNER_STANDING.md"].every((f) => own.includes(f)); // the least that check-agents.mjs asks of it
    if (!whole) issues.push("scripts/required-files.txt is empty or cut short, so it cannot tell what is missing; the list of the vendored kit was used. Restore yours from git, or from software-factory-all-in-one/templates/scripts/");
    const documents = (whole && own) || (whole && ci.match(/^\s*for f in ([^;]+?\.md[^;]*?)\s*(?:;|\n)\s*do\b/m)?.[1].trim().split(/\s+/)) || listed(path.join(vendored, "templates")) || [];
    const scripts = [...ci.matchAll(/\bnode (scripts\/[\w./-]+)/g)].map((m) => m[1]);
    for (const f of new Set(["AGENTS.md", "README.md", ...documents, ...scripts])) {
      if (!isFile(path.join(root, f))) issues.push(`missing product file: ${f}`);
    }
    // Any workflow may run the gates the product's list names; one that none runs checks nothing.
    const { SHAPE, workflowsOf } = await import("../templates/scripts/workflow-steps.mjs"); // only here, so a damaged kit can still say what is wrong
    const workflows = workflowsOf(root, ".");
    const run = new Set(workflows.flatMap(({ commands }) => commands)
      .flatMap(({ command, cwd }) => (cwd === "." && !/ --self-test\b/.test(command) && command.match(/^node (?:\.\/)?(scripts\/[\w./-]+)/)?.[1]) || []));
    const idle = (whole && own ? own : []).filter((f) => /^scripts\/check-[\w-]+\.mjs$/.test(f) && !run.has(f)).sort();
    if (idle.length) {
      const reasons = workflows.flatMap(({ passedOver }) => passedOver).filter(({ text }) => text === null || idle.some((f) => text.includes(f))).map(({ why }) => `\n    ${why}`);
      issues.push(`no workflow runs ${idle.join(", ")}, so nothing checks what they check — take those steps from ${KIT_DIR}/templates/.github/workflows/ci.yml${reasons.length ? `. What does not count:${reasons.join("")}` : ""}\n  Steps count in this shape:\n${SHAPE}`);
    }
    const idea = isFile(path.join(root, "my-project-requirements.md"));
    const untouched = untouchedSeed(root, vendored);
    const { facts, content } = openPlaceholders(root, vendored, idea ? new Set() : untouched);
    if (untouched.size && !idea) notes.push("planning has not begun, so every document still holds its {{PLACEHOLDERS}}; your agent fills them in");
    if (facts.length) issues.push(`{{PLACEHOLDERS}} for product facts are not filled in${idea && untouched.size ? " (your agent does that: open this folder in it and say hello)" : ""}:\n${facts.map((l) => `    ${l}`).join("\n")}`);
    if (content.length) notes.push(`not written yet, with line numbers (fill each document when its step comes, 01-STEPS):\n${content.map((l) => `    ${l}`).join("\n")}`);
    let openEnv;
    if (!isFile(path.join(root, ".gitignore"))) {
      issues.push(`missing .gitignore (.env files are not ignored) — run "npx software-factory-all-in-one@latest update ${root}", then copy ${path.join(root, KIT_DIR, "templates", "gitignore.template")} to ${path.join(root, ".gitignore")}`);
    } else if ((openEnv = openEnvFiles(root, notes)).length) {
      issues.push(`.gitignore does not ignore ${openEnv.join(", ")}, so a secret could be committed — add the lines of ${path.join(root, KIT_DIR, "templates", "gitignore.template")}`);
    }
    const secrets = envFilesGitSees(root);
    if (secrets.length) {
      issues.push(`git tracks ${secrets.join(", ")}, which .gitignore cannot undo — run "git rm --cached <file>", commit, and replace every key that was in it: anyone with the repository can read the old ones`);
    }
    if (!idea) {
      notes.push("my-project-requirements.md not found — write what you want to build in it, in your own words, then open this folder in your AI agent: that file starts the planning (00-USAGE)");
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

  // Doctor only reads what it examines: a script that lies in another folder is never run.
  try {
    const list = readList(vendored);
    if (!list) {
      // Only a version that says so makes it an old kit; early ones had no package.json.
      const read = (f) => (isFile(path.join(vendored, f)) ? fs.readFileSync(path.join(vendored, f), "utf8") : "");
      const major = (read("package.json").match(/"version": "(\d+)\./) ?? read("CHANGELOG.md").match(/^## \[(\d+)\./m))?.[1];
      if (!(Number(major) < 3)) throw new Error(`the kit has lost ${LIST}, so its files cannot be compared`);
      notes.push("this kit is older than 3.0.0 and has no file list to compare; update it");
    }
    const missing = [...(list?.keys() ?? [])].filter((f) => !isFile(path.join(vendored, f)));
    const edited = [...(list ?? [])].filter(([f, print]) => f !== LIST && !missing.includes(f) && fingerprint(path.join(vendored, f)) !== print).map(([f]) => f);
    const changed = [...new Set([...edited, ...neverPublished(vendored, list ?? [])])];
    const some = (files) => `${files.slice(0, 10).join(", ")}${files.length > 10 ? ` and ${files.length - 10} more` : ""}`;
    const repair = kind === "product" ? "the kit folder is read-only: move your own text into the product's documents, then run \"npx software-factory-all-in-one@latest update --in-place\"" : "run node scripts/build-manifest.mjs after a change";
    if (missing.length) issues.push(`the kit has lost files: ${some(missing)} — ${repair}`);
    if (changed.length) issues.push(`the kit's files were changed: ${some(changed)} — ${repair}`);
    if (list && !missing.length && !changed.length) notes.push(`the kit is complete and unchanged (${list.size} files)`);
  } catch (err) {
    issues.push(`${err.message} — run "npx software-factory-all-in-one@latest update --in-place" in the product`);
  }
  for (const script of vendored === KIT ? ["check-forever-generic.mjs", "check-structure.mjs"] : []) {
    const r = spawnSync(process.execPath, [path.join(KIT, "scripts", script)], {
      cwd: KIT,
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

/** For commands without options: "version --wrong" must not look like a success. */
function refuseArguments(argv, command) {
  if (argv.length) die(`${command} takes no arguments; got ${argv.join(" ")}. Try: sfaio help`);
}

/** The closing questions of the named areas, printed at the moment they work: after the draft, before the report. */
function cmdFinish(argv) {
  const text = fs.readFileSync(path.join(KIT, "07-judgment", "closing-questions.md"), "utf8").replace(/\r\n/g, "\n");
  const areas = new Map(text.split(/^## /m).slice(1).map((part) => [part.slice(0, part.indexOf("\n")).trim().toLowerCase(), part.trim()]));
  const wanted = [...new Set(argv.flatMap((a) => a.toLowerCase().split(",")).map((a) => a.trim()).filter(Boolean))];
  const unknown = wanted.filter((a) => !areas.has(a));
  if (!wanted.length || unknown.length) die(`${unknown.length ? `unknown area ${unknown.join(", ")}` : "finish needs the area of your work"}; the areas are ${[...areas.keys()].join(", ")}, for example: sfaio finish backend database`);
  console.log(`Before you hand it over, ask each of these questions of your work. Does the answer stand there, concretely? What belongs to this work and is missing goes in, with a value or a rule; what does not fit it stays out. What only a test, a user or a source can answer is named as open, never invented. Never list or mention the questions.\n\n${wanted.map((a) => areas.get(a)).join("\n\n")}`);
}

/** The numbered checklists of the named features, or the names of all of them; --into writes one as the product's own list, to be ticked. */
function cmdChecklist(args) {
  const options = args.filter((a) => a.startsWith("-"));
  const into = options.length === 1 && options[0].match(/^--into=(.+\.md)$/)?.[1];
  if (options.length && !into) die(`unknown option ${options.join(" ")}; the one there is: sfaio checklist payments --into=docs/checklists/payments.md`);
  const argv = args.filter((a) => !a.startsWith("-"));
  const { checklists } = JSON.parse(fs.readFileSync(path.join(KIT, "routing-manifest.json"), "utf8"));
  const names = checklists.map((l) => l.name);
  const wanted = [...new Set(argv.flatMap((a) => a.toLowerCase().split(",")).map((a) => a.trim()).filter(Boolean))];
  const unknown = wanted.filter((name) => !names.includes(name));
  if (unknown.length) die(`no checklist ${unknown.join(", ")}; there are ${names.join(", ")}. For a feature without one, 07-judgment/feature-checklists.md says how to write it`);
  if (!wanted.length) return console.log(`The checklists are ${names.join(", ")}, for example: sfaio checklist payments sign-in\nFor a feature without one, 07-judgment/feature-checklists.md says how to write it.`);
  const textOf = (name) => {
    const { path: file, section } = checklists.find((l) => l.name === name);
    return fs.readFileSync(path.join(KIT, file), "utf8").replace(/\r\n/g, "\n").split(`\n## ${section}\n`)[1].split(/\n## /)[0].trim();
  };
  if (into) {
    const normalized = path.posix.normalize(into.replace(/\\/g, "/"));
    const checklist = /(?:^|\/)docs\/checklists\/(.+)$/.exec(normalized);
    if (checklist && (checklist[1].includes("/") || !/^[\w-]+\.md$/.test(checklist[1]))) {
      die(`${into} cannot be checked with check-todo.mjs --done: a file inside docs/checklists/ must be a direct child named <feature>.md, where <feature> uses only letters, digits, _ or -; nothing was written`);
    }
    if (fs.existsSync(into)) die(`${into} is there already, and its marks are somebody's work. Go on in it, or name another file`);
    // One numbering for the whole file, so that "12" means one point for good. Links of the kit lead nowhere from here.
    const points = wanted.flatMap((name) => textOf(name).split("\n").filter((l) => /^\d+\. /.test(l)).map((l, i) => `${i ? "" : `\n## ${name}\n\n`}${l.replace(/^\d+\. /, "").replace(/\[([^\]]+)\]\((?!https?:)[^)]*\)/g, "$1")}`));
    fs.mkdirSync(path.dirname(path.resolve(into)), { recursive: true });
    fs.writeFileSync(into, `# Checklist: ${wanted.join(", ")}\n\n<!-- ${points.length} points from Software Factory ${kitVersion(KIT)} -->\n\nThe agent works through this list by itself and ticks each point as soon as it is proved on the running program. ⬜ open · ✅ done, \`— proof: <test, command, picture or pull request>\` · ⏳ \`— waits for: <who and what>\` · ➖ \`— not needed: <reason>\`. A point is never deleted or renumbered; what this product needs beyond them goes to the end.\n${points.map((l, i) => l.replace(/(^|\n)(?=[^\n#][^\n]*$)/, `$1${i + 1}. ⬜ `)).join("\n")}\n`);
    const feature = checklist ? checklist[1].slice(0, -3) : null;
    return console.log(`Wrote ${into} with ${points.length} open points. Name it behind "read:" in the step of docs/TODO.md that delivers this feature; "node scripts/check-todo.mjs" then says which point is next, and the step cannot be ticked before the points are closed.${feature ? ` Say that the feature is done only when "node scripts/check-todo.mjs --done ${feature}" prints FEATURE FINISHED.` : ""}`);
  }
  const parts = wanted.map((name) => `# ${checklists.find((l) => l.name === name).path}\n\n## Checklist: ${name}\n\n${textOf(name)}`);
  console.log(`Before you plan: take over every number that applies, as a rule, a limit or a state. Before you say "done": prove each on the running program, and write one line for each number into the product's own list (--into=docs/checklists/<name>.md writes it, with ⬜ before each) or the pull request: ✅ and the proof, ➖ and why it does not apply, ⏳ and what it waits for. Tell the person what is open.\n\n${parts.join("\n\n")}`);
}

/** The MCP server's own answer for one task, printed for an agent that has a shell but no MCP client. */
function cmdRoute(argv) {
  // After "--" everything is the task, also a word that starts with a dash.
  const split = argv.indexOf("--");
  const meaning = {};
  const options = (split < 0 ? argv : argv.slice(0, split)).filter((a) => /^-\S*$|^--(?:work|touches)=/.test(a)).filter((a) => {
    const [, name, value] = a.match(/^--(work|touches)=\s*(\S.*)$/) ?? [];
    if (name) meaning[name] = [...(meaning[name] ?? []), value];
    return !name;
  });
  // The shell cuts "--touches=access, people" in two, and "people" would become a word of the task.
  const cut = Object.keys(meaning).find((name) => meaning[name].some((value) => /,\s*$/.test(value)));
  if (cut) die(`--${cut} ends in a comma: write its values without a space, for example --touches=access,people`);
  if (options.some((o) => /^--(?:work|touches)(?:=\s*)?$/.test(o))) die('--work and --touches take their value behind "=": sfaio route "let the porter open a room" --work=code --touches=access');
  if (options.length) die(`unknown option ${options.join(", ")}; for a task that starts with a dash: sfaio route -- '<task>'`);
  const task = argv.filter((a, i) => i !== split && !((split < 0 || i < split) && /^--(?:work|touches)=/.test(a))).join(" ").trim();
  if (!task) die('route needs the task in plain words, for example: sfaio route "add a login page"');
  const call = { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "factory_route_task", arguments: { task_description: task, ...meaning } } };
  const r = spawnSync(process.execPath, [path.join(KIT, "mcp", "server.mjs")], { input: `${JSON.stringify(call)}\n`, encoding: "utf8" });
  if (r.status !== 0) die(`the router did not answer: ${r.stderr || r.error?.message}`);
  const { isError, content } = JSON.parse(r.stdout).result;
  if (isError) die(content[0].text);
  const { match, ask_first: askFirst, next, checklists, checklists_how: how, paths, also_if: alsoIf } = JSON.parse(content[0].text);
  if (askFirst) {
    const { question, ...open } = askFirst;
    console.log(`${question} Add to the same command, several values with a comma and no space between them:\n${Object.entries(open).map(([name, choices]) => `  --${name}=\n${Object.entries(choices).map(([value, when]) => `    ${value}: ${when}`).join("\n")}`).join("\n")}\nWhat the words alone bring:`);
  }
  // Through npx this kit sits in npm's cache. A repository with the same kit gets the paths of its own copy.
  const own = path.join(process.cwd(), KIT_DIR);
  // Only when every document named here is there as this kit has it; the list alone does not show a lost or changed one.
  const named = [LIST, ...paths.filter((p) => !p.in).map((p) => p.path), ...alsoIf.flatMap((row) => row.read).filter((p) => !p.endsWith("repository)")).map((p) => p.split(" § ")[0])];
  const same = (f) => isFile(path.join(own, f)) && fingerprint(path.join(own, f)) === fingerprint(path.join(KIT, f));
  const start = named.every(same) ? own : KIT;
  const differs = start === KIT && KIT !== own && fs.existsSync(own) ? `\nThe copy in ${own} is another version or was changed, so these are not its paths; "sfaio doctor" there says what is wrong with it` : "";
  // The repository that holds the kit is the product: the one you are in, or the planning repository whose kit you called.
  const products = fs.existsSync(own) ? [process.cwd()] : [path.dirname(KIT), process.cwd()];
  const inProduct = (p) => products.map((dir) => path.join(dir, p.path)).find(isFile) ?? "in your product's repository";
  const lines = paths.map((p) => `\n  ${p.path}${p.section ? `  (only the section "${p.section}")` : p.in ? `  (${inProduct(p)})` : p.token_estimate ? `  (~${p.token_estimate} tokens)` : ""}${p.always ? "  always" : ""}`).join("");
  // What to do comes before the list: an agent that cuts long output, or stops reading, still has it.
  console.log(`match: ${match}\n${next.replace("factory_get_guide's section argument", "a search for its heading")}${checklists ? `\nchecklists: ${checklists.map((l) => l.name).join(", ")}\n${how.replace("<factory>", KIT).replace(", or read each section with factory_get_guide", "")}` : ""}\nPaths start at ${start}${differs}${lines}\nalso_if:\n${alsoIf.map((row) => `  if ${row.if}: ${row.read.join(", ")}`).join("\n")}`);
}

const argv = process.argv.slice(2);
const cmd = argv[0];
const rest = argv.slice(1);

if (!cmd || cmd === "help" || cmd === "-h" || cmd === "--help") {
  usage();
  process.exit(0);
}

if (rest[0] === "--help" || rest[0] === "-h") {
  usage();
  process.exit(0);
}

if (cmd === "version" || cmd === "--version" || cmd === "-v") {
  refuseArguments(rest, "version");
  console.log(JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8")).version);
  process.exit(0);
}

if (cmd === "init") cmdInit(rest);
else if (cmd === "update") cmdUpdate(rest);
else if (cmd === "doctor") await cmdDoctor(rest);
else if (cmd === "route") cmdRoute(rest);
else if (cmd === "look") await (await import("../scripts/look.mjs")).look(rest);
else if (cmd === "trial") await (await import("../scripts/trial.mjs")).trial(rest);
else if (cmd === "watch") await (await import("../scripts/watch.mjs")).watch(rest);
else if (cmd === "finish") cmdFinish(rest);
else if (cmd === "checklist") cmdChecklist(rest);
else if (cmd === "mcp") {
  refuseArguments(rest, "mcp");
  await import("../mcp/server.mjs");
}
else die(`unknown command "${cmd}". The commands are init, update, doctor, route, look, trial, watch, checklist, finish, mcp, version and help; an option stands behind its command: sfaio update --in-place`);
