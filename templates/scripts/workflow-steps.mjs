/**
 * What the workflows of GitHub Actions run when code is pushed or a pull request changes. Steps and jobs that are
 * switched off, or may fail, are left out: they check nothing. Read by check-scope.mjs and by the kit's doctor.
 * Reads the maps, lists, texts and anchors that workflows are written in, not all of YAML.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, posix } from "node:path";
import { isDeepStrictEqual } from "node:util";

/** The folder of the repository, however a workflow writes it. */
const WORKSPACE = "/__github.workspace__"; // a name nobody writes: a full path typed by hand is not the folder of the repository
/** Where a folder leads that a command names, seen from the root of the repository, which is ".". */
export const folderAt = (cwd, to) => (to === WORKSPACE || to.startsWith(`${WORKSPACE}/`) ? posix.join(".", to.slice(WORKSPACE.length)) : posix.isAbsolute(to) ? to : posix.join(cwd, to)).replace(/(?<=.)\/$/, "");

const KEY = /^(?:"([^"]+)"|'([^']+)'|([^\s"'#:[{][^:#]*?))\s*:(?:\s+(.*)|$)/;

/** A map or a list on one line: { run: { shell: bash } }, [main, "release/**"]. */
function inBrackets(text) {
  let at = 0;
  const skip = () => {
    while (/[\s,]/.test(text[at] ?? "")) at++;
  };
  const next = (word) => {
    word.lastIndex = at;
    const [found = "", ...parts] = word.exec(text) ?? [];
    at += found.length;
    return parts.find((part) => part !== undefined)?.trim() ?? "";
  };
  function item(word) {
    skip();
    const open = text[at];
    if (open !== "{" && open !== "[") return next(word);
    const [close, map, list] = [open === "{" ? "}" : "]", Object.create(null), []];
    at++;
    for (skip(); at < text.length && text[at] !== close; skip()) {
      const start = at;
      if (open === "[") list.push(item(/"([^"]*)"|'([^']*)'|((?:\$\{\{.*?\}\}|[^,\]])*)/y));
      else {
        const key = next(/"([^"]*)"|'([^']*)'|([^:,}]*)/y);
        skip();
        if (text[at] === ":") at++;
        map[key] = item(/"([^"]*)"|'([^']*)'|((?:\$\{\{.*?\}\}|[^,}])*)/y);
      }
      if (at === start) at++;
    }
    at++;
    return open === "{" ? map : list;
  }
  return item(/(.*)/y);
}

function read(text) {
  const rows = text.split(/\r?\n/);
  const anchors = Object.create(null);
  let at = 0;
  const depthOf = (row) => row.search(/\S/);
  /** Goes to the next row that says something and tells how deep it stands; -1 at the end. */
  const next = () => {
    while (at < rows.length && /^\s*(?:#.*|---.*)?$/.test(rows[at])) at++;
    return at < rows.length ? depthOf(rows[at]) : -1;
  };
  const isItem = () => /^\s*-(?:\s|$)/.test(rows[at]);
  /** Without its quotes, their escapes or the comment behind it. */
  const plain = (value) => {
    const [, double, single] = value.match(/^"((?:\\.|[^"\\])*)"|^'((?:''|[^'])*)'/) ?? [];
    return double?.replace(/\\(.)/g, (_, sign) => ({ n: "\n", t: "\t" })[sign] ?? sign) ?? single?.replaceAll("''", "'") ?? value.replace(/(^|\s)#.*$/, "").trim().replace(/^~$/, "");
  };

  function valueOf(value, depth) {
    const [, anchor, rest] = value.match(/^&(\S+)\s*(.*)$/) ?? [];
    if (anchor) return (anchors[anchor] = valueOf(rest, depth));
    if (/^\*\S/.test(value)) return anchors[plain(value).slice(1)] ?? "";
    if (/^[{[]/.test(value)) {
      const QUOTED_OR_COMMENT = /("[^"]*"|'[^']*')|(?:^|\s)#.*$/g;
      const noComment = (row) => row.trim().replace(QUOTED_OR_COMMENT, (_, quoted) => quoted ?? "");
      let whole = noComment(value);
      const count = (signs) => whole.replace(QUOTED_OR_COMMENT, "").split(signs).length;
      while (count(/[{[]/) > count(/[}\]]/) && next() >= 0) whole += ` ${noComment(rows[at++])}`;
      return inBrackets(whole);
    }
    if (/^[|>]/.test(value)) {
      const block = [];
      while (at < rows.length && (!rows[at].trim() || depthOf(rows[at]) > depth)) block.push(rows[at++]);
      return block.map((row) => row.trim()).join(value[0] === ">" ? " " : "\n");
    }
    let words = plain(value);
    if (!words) {
      const deeper = next();
      return deeper > depth || (deeper === depth && isItem()) ? node(deeper) : "";
    }
    while (next() > depth) words += ` ${plain(rows[at++].trim())}`;
    return words;
  }
  function node(depth) {
    if (isItem()) {
      const list = [];
      while (next() === depth && isItem()) {
        const rest = rows[at].slice(depth + 1);
        if (KEY.test(rest.trim())) {
          // "- run: x" opens a map that stands where its first key does.
          rows[at] = " ".repeat(depth + 1) + rest;
          list.push(node(depthOf(rows[at])));
        } else {
          at++;
          list.push(valueOf(rest.trim(), depth));
        }
      }
      return list;
    }
    // A text or a list in brackets may stand on the row below its name.
    if (!KEY.test(rows[at].trim())) return valueOf(rows[at++].trim(), depth - 1);
    const map = Object.create(null);
    while (next() === depth && !isItem()) {
      const key = rows[at++].trim().match(KEY);
      if (key) map[key[1] ?? key[2] ?? key[3]] = valueOf(key[4] ?? "", depth);
    }
    return map;
  }
  return next() < 0 ? {} : node(depthOf(rows[at]));
}

/** Without a comment, a here-document and the signs inside quotes, which would read as commands. */
const withoutTexts = (text) => text
  .replace(/\\\r?\n\s*/g, " ")
  .replace(/(<<-?\s*(["']?)(\w+)\2.*)\n(?:[\s\S]*?\n)??\s*\3[ \t]*(?=\n|$)/g, "$1")
  .replace(/\\.|"(?:\\[\s\S]|[^"\\])*"|'[^']*'|(^|\s)#.*$/gm, (found, before) => before ?? found.replace(/[;&|()\n]/g, " "));

/** The simple commands as they stand, those in a subshell with its brackets. */
const partsOf = (text) => withoutTexts(text).split(/\n|&&|;/).map((part) => part.trim().replace(/^(?:(?:then|do|else|\{)\s+)+/, "")).filter(Boolean);
/** The part whose failure stops the step; "" when nothing does. A pipe reports its last command, unless pipefail is set. */
function decisive(part, pipefail) {
  if (/\|\|\s*(?:true|:|echo|exit 0)(?:\s|\)|$)/.test(part) || /^!\s/.test(part)) return "";
  const inFront = part.split(/(?<![>&])&(?![>&])/).at(-1); // what stands before a single & runs behind the step's back
  const command = pipefail ? inFront : inFront.split(/(?<!\|)\|(?!\|)/).at(-1);
  return command.trim().replace(/^\(\s*|(?<!\([^)]*)\)$/g, "").replace(/^(?:\w+=(?!\$\()\S*\s+)+/, "").trim();
}

/** The simple commands of a shell text, without comments and without those whose failure is swallowed ("|| true", a pipe). */
export function shellCommands(text, pipefail = /\bset\s[^\n]*\bpipefail\b/.test(text)) {
  return partsOf(text).map((part) => decisive(part, pipefail)).filter(Boolean);
}

const CHECKS = ["test", "lint", "build"];
/** A name that says what it does, such as "test:unit"; "latest" and "rebuild" say something else. */
const names = (check, text = "") => new RegExp(String.raw`(?:^|[^a-z])${check}s?(?:[^a-z]|$)`, "i").test(text);
const TOOLS = {
  test: /^(?:vitest|jest|mocha|ava|tap|karma|wtr|testcafe)$/,
  lint: /^(?:eslint|oxlint|xo|standard)$/,
  build: /^(?:webpack|rollup|esbuild|tsup|tsdown)$/,
};
/** Tools that read the code and test nothing: a script may use them to lint or to build. */
const READS_CODE = /^(?:tsc|vue-tsc|svelte-check|prettier|stylelint|knip|depcheck|publint)$/;
/** Tools that pass a task on, so an unknown word may be any work: "make verify". */
const PASSES_ON = /^(?:turbo|nx|lerna|moon|make|just|task|gulp|grunt|deno|bun)$/;
/** Tools that are told what to do ("next build", "turbo run lint test"). */
const TOLD = /^(?:next|nuxt|nuxi|vite|astro|remix|react-router|svelte-kit|ng|vue-cli-service|react-scripts|gatsby|expo|parcel|rspack|rsbuild|playwright|deno|bun|biome|turbo|nx|lerna|moon|make|just|task|gulp|grunt)$/;
const RUNS_A_FILE = /^(?:node|bash|sh|tsx|ts-node|python3?)$/;
const DOES_NOTHING = /^(?:echo|printf|true|:|exit|ls|cat|rm|mkdir|cp|mv|cd|test|\[|if|set|export|sleep|which|pwd|touch|rimraf|del-cli|mkdirp|copyfiles|cpx|shx|wait-on|kill-port)$/;

/**
 * What a command checks in a package with these scripts: "install", "test", "lint" or "build"; "other" for a program nobody knows here, "reading" and "setup" for known work of another kind, nothing when it does none.
 * The program that runs decides, never a word among its arguments: "npm install vitest" tests nothing, and neither does "npm run test" without such a script.
 */
export function checksOf(command, scripts = {}, seen = []) {
  const words = command.replace(/["']/g, "").replace(/\s(?:-w|--workspace|--filter|-F|-p|--package|--loglevel)[= ]\S+/g, "").split(/\s+/);
  while (/^(?:env|time|cross-env|npx|bunx|pnpx)$|^\w+=|^-/.test(words[0] ?? "")) words.shift();
  const [program = "", ...rest] = words;
  const verbs = rest.filter((word) => !word.startsWith("-"));
  if (DOES_NOTHING.test(program) || /(?:^| )--(?:version|help|list|listTests|print-config)\b/.test(rest.join(" "))) return [];
  const script = (name) => {
    if (!scripts[name] || seen.includes(name)) return [];
    const does = shellCommands(scripts[name]).flatMap((part) => checksOf(part, scripts, [...seen, name]));
    // A program nobody knows here does what the name of its script says. A known one does what it does: "test": "eslint ." tests nothing.
    return [...does, ...CHECKS.filter((check) => names(check, name) && (does.includes("other") || (check !== "test" && does.includes("reading"))))];
  };
  if (/^(?:npm|pnpm|yarn|bun)$/.test(program)) {
    const [verb = program === "yarn" ? "install" : "", name = ""] = verbs;
    if (/^(?:ci|i|install|clean-install)$/.test(verb)) return /\s(?:-g|--global)\b/.test(command) ? [] : ["install"];
    if (/^(?:exec|x|dlx)$/.test(verb)) return checksOf(rest.slice(rest.indexOf(verb) + 1).join(" "), scripts, seen);
    if (/^run(?:-script)?$/.test(verb)) return script(name);
    if (!(program === "bun" && CHECKS.includes(verb))) {
      const wanted = /^(?:t|tst)$/.test(verb) ? "test" : verb;
      // npm starts scripts only; the others also start an installed tool by its name.
      return scripts[wanted] || program === "npm" ? script(wanted) : checksOf(rest.slice(rest.indexOf(verb)).join(" "), scripts, seen);
    }
  }
  if (/^(?:npm-run-all\d*|run-s|run-p)$/.test(program)) return verbs.flatMap((name) => Object.keys(scripts).filter((one) => one === name || (name.endsWith("*") && one.startsWith(name.replace(/\*+$/, "")))).flatMap(script));
  if (/^(?:bash|sh)$/.test(program) && /^-\w*c$/.test(rest[0])) return checksOf(rest.slice(1).join(" "), scripts, seen);
  if (program === "node" && /^(?:-e|--eval|-p|--print)$/.test(rest[0])) return [];
  const nameOf = (file = "") => file.split("/").at(-1).replace(/\.\w+$/, "");
  const tool = nameOf(program);
  const started = RUNS_A_FILE.test(tool) ? nameOf(verbs[0]) : program.includes("/") ? tool : "";
  const does = CHECKS.filter((check) => TOOLS[check].test(tool) || TOOLS[check].test(started) || names(check, started) || (TOLD.test(tool) && verbs.some((verb) => names(check, verb))));
  if (tool === "node" && rest.includes("--test") || tool === "cypress" && verbs[0] === "run") does.push("test");
  if (tool === "biome" && /^(?:check|ci)$/.test(verbs[0])) does.push("lint");
  // A tool that only sets the scene: "doppler run -- npm test".
  if (!does.length && rest.includes("--")) return checksOf(rest.slice(rest.indexOf("--") + 1).join(" "), scripts, seen);
  if (does.length) return does;
  return [READS_CODE.test(tool) ? "reading" : TOLD.test(tool) && !PASSES_ON.test(tool) ? "setup" : "other"];
}

const entries = (value) => (value && typeof value === "object" ? Object.values(value) : []);
/** A condition that no change of code meets: "false", or an event of another kind. */
const NEVER = /^(?:\$\{\{\s*)?(?:false\b|github\.event_name\s*==\s*["'](?!push\b|pull_request\b|merge_group\b))/;
const isSkipped = (part) => NEVER.test(part.if ?? "");
const isOff = (part) => isSkipped(part) || /\btrue\b/.test(part["continue-on-error"] ?? "");
/** One name, a list, or a list in brackets. */
const namesOf = (value = "") => (Array.isArray(value) ? value : String(value).replace(/^\[|\]$/g, "").split(",")).map((name) => String(name).trim().replace(/^(["'])(.*)\1$/, "$2")).filter(Boolean);
/** A job that waits for a skipped one is skipped too, unless it says that it runs in any case. */
const waitsForNothing = (job, jobs, seen = []) => !/\b(?:always|failure|cancelled)\(\)/.test(job.if ?? "") && namesOf(job.needs).some((name) => jobs[name] && !seen.includes(name) && (isSkipped(jobs[name]) || waitsForNothing(jobs[name], jobs, [...seen, name])));

/** GitHub's patterns: "**" crosses folders and "*" does not; "?", "+" and "[…]" are those of a regular expression. */
function matches(pattern, name) {
  const parts = pattern.replace(/\*\*\/|\*\*|\*|[.^${}()|\\]/g, (sign) => ({ "**/": "(?:.*/)?", "**": ".*", "*": "[^/]*" })[sign] ?? `\\${sign}`);
  try {
    return new RegExp(`^${parts}$`).test(name);
  } catch {
    return false;
  }
}
/** Whether the filter of an event lets one of these names through. The last pattern that matches decides, and "!" takes back. */
function letsThrough(event, filter, names) {
  const [only, never] = [event[filter], event[`${filter}-ignore`]].map(namesOf);
  const isListed = (patterns, name) => patterns.reduce((listed, pattern) => (pattern.startsWith("!") ? listed && !matches(pattern.slice(1), name) : listed || matches(pattern, name)), false);
  return names.some((name) => (!only.length || isListed(only, name)) && !isListed(never, name));
}
/** What teams call the branch that their changes go to. */
const DEFAULT_BRANCH = ["main", "master", "trunk", "develop", "dev"];
/** Whether pushed code or a changed pull request starts the workflow; with a file, whether a change of that file alone does. */
function runsOnChange({ on = "" }, file) {
  if (typeof on === "string" || Array.isArray(on)) return /\b(?:push|pull_request|merge_group)\b/.test(String(on));
  return Object.entries(on).some(([name, value]) => {
    const event = value && typeof value === "object" ? value : {};
    if (!["push", "pull_request", "merge_group"].includes(name) || (file && !letsThrough(event, "paths", [file]))) return false;
    // A push that names only tags is a release, and a pull request that only gets a label is no change of code.
    if (name === "push" && (event.tags || event["tags-ignore"]) && !event.branches && !event["branches-ignore"]) return false;
    if (event.types && name === "pull_request" && !namesOf(event.types).includes("synchronize")) return false;
    return letsThrough(event, "branches", name === "push" ? [...DEFAULT_BRANCH, "some-change"] : DEFAULT_BRANCH);
  });
}
const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
/** { "env.UI": "project-ui", "matrix.app.dir": "site" } of a map of values, as an expression names them. */
const known = (kind, map) => Object.fromEntries(Object.entries(isMap(map) ? map : {}).flatMap(([name, value]) => (isMap(value) ? Object.entries(known(`${kind}.${name}`, value)) : typeof value === "string" ? [[`${kind}.${name}`, value]] : [])));
/** The text with the values that the workflow itself gives: ${{ env.UI }}, ${{ inputs.dir }} and ${{ matrix.app }}. */
const filled = (text, values) => text
  .replace(/\$\{\{\s*((?:env|inputs|matrix)(?:\.[\w-]+)+)\s*\}\}/g, (found, name) => values[name] ?? found)
  .replace(/\$\{\{\s*github\.workspace\s*\}\}/g, WORKSPACE);
/** A script with those values and with $UI, which only a shell fills in. */
const scriptOf = (text, values) => filled(text, values).replace(/\$(?:\{(\w+)\}|(\w+))/g, (found, braced, bare) => values[`env.${braced ?? bare}`] ?? ((braced ?? bare) === "GITHUB_WORKSPACE" ? WORKSPACE : found));
/** The variables of a workflow, a job or a step; their own values may name others. */
const variablesOf = (map, values) => Object.fromEntries(Object.entries(known("env", map)).map(([name, value]) => [name, filled(value, values)]));
/** One set of values for each run of a job, as GitHub works a matrix out: every combination, less "exclude", then "include" on those it fits or as a run of its own. */
function runsOfMatrix({ strategy }) {
  const { include, exclude, ...lists } = isMap(strategy?.matrix) ? strategy.matrix : {};
  const fits = (row, part) => Object.entries(part).every(([name, value]) => isDeepStrictEqual(row[name], value));
  const more = entries(include).filter(isMap);
  const rows = more.length && !Object.keys(lists).length ? [] : Object.entries(lists)
    .reduce((sets, [name, values]) => sets.flatMap((set) => (Array.isArray(values) ? values : namesOf(values)).map((value) => ({ ...set, [name]: value }))), [{}])
    .filter((row) => !entries(exclude).some((part) => isMap(part) && fits(row, part)));
  const added = [];
  for (const one of more) {
    const shared = Object.fromEntries(Object.entries(one).filter(([name]) => Object.hasOwn(lists, name)));
    const same = rows.filter((row) => fits(row, shared));
    for (const row of same) Object.assign(row, one);
    if (!same.length) added.push(one);
  }
  return [...rows, ...added].map((row) => known("matrix", row));
}
/** What a workflow or an action takes in: the given values, else its own defaults. */
const inputsOf = (declared, given) => ({ ...known("inputs", Object.fromEntries(Object.entries(declared && typeof declared === "object" ? declared : {}).map(([name, input]) => [name, input?.default]))), ...known("inputs", given) });
const isLocal = (uses) => typeof uses === "string" && uses.startsWith("./");
const DEEPEST = 5; // how far one local file may call another

/** What the steps run, those of the actions of this repository too. `open` gives the text of a file, "" when it is not there. */
function commandsOfSteps(steps, values, defaults, open, depth) {
  return entries(steps).filter((step) => !isOff(step)).flatMap((step) => {
    const here = { ...values, ...variablesOf(step.env, values) };
    if (isLocal(step.uses) && depth < DEEPEST) {
      const action = read(open(`${step.uses}/action.yml`) || open(`${step.uses}/action.yaml`));
      const given = Object.fromEntries(Object.entries(inputsOf(action.inputs, step.with)).map(([name, value]) => [name, filled(value, here)]));
      return commandsOfSteps(action.runs?.steps, { ...Object.fromEntries(Object.entries(here).filter(([name]) => name.startsWith("env."))), ...given }, {}, open, depth + 1);
    }
    if (typeof step.run !== "string") return [];
    const script = scriptOf(step.run, here);
    let cwd = folderAt(".", filled(step["working-directory"] ?? defaults["working-directory"] ?? ".", here));
    let before = cwd;
    let outside; // where a subshell started: it leaves the step there again
    // GitHub sets pipefail only where the workflow names the shell itself.
    const shell = step.shell ?? defaults.shell ?? "";
    const pipefail = shell === "bash" || /\bpipefail\b/.test(shell + script);
    return partsOf(script).flatMap((part) => {
      if (/^\((?!\()/.test(part)) outside ??= cwd;
      const [command] = shellCommands(part, pipefail);
      const to = command?.match(/^cd ["']?([^\s"']+)/)?.[1];
      if (to) [before, cwd] = [cwd, to === "-" ? before : folderAt(cwd, to)];
      const found = command ? [{ command, cwd }] : [];
      if (outside !== undefined && /\)$/.test(part) && !/\([^)]*\)$/.test(part.replace(/^\(/, ""))) [cwd, outside] = [outside, undefined];
      return found;
    });
  });
}
/** GitHub refuses a call of a workflow that does not say "workflow_call". */
const isCallable = ({ on = "" }) => (isMap(on) ? "workflow_call" in on : namesOf(on).includes("workflow_call"));
/** What the jobs run, those of the workflows of this repository that they call too. */
function commandsOfJobs(doc, open, inputs = {}, depth = 0) {
  return entries(doc.jobs).filter((job) => !isOff(job) && !waitsForNothing(job, doc.jobs)).flatMap((job) => runsOfMatrix(job).flatMap((row) => {
    const given = { ...inputs, ...row };
    const shared = { ...given, ...variablesOf(doc.env, given) };
    const values = { ...shared, ...variablesOf(job.env, shared) };
    if (isLocal(job.uses) && depth < DEEPEST) {
      const called = read(open(job.uses));
      if (!isCallable(called)) return [];
      const passed = Object.fromEntries(Object.entries(inputsOf(called.on?.workflow_call?.inputs, job.with)).map(([name, value]) => [name, filled(value, values)]));
      return commandsOfJobs(called, open, passed, depth + 1);
    }
    return commandsOfSteps(job.steps, values, { ...doc.defaults?.run, ...job.defaults?.run }, open, depth);
  }));
}

/**
 * The workflows of a repository. `starts(file)` tells whether a change of this file alone starts one, and `commands` is what it runs
 * when code changes: [{ command, cwd }] in their order, where cwd "." is the root of the repository.
 */
export function workflowsOf(root) {
  const open = (file) => {
    try {
      return readFileSync(join(root, file), "utf8");
    } catch {
      return "";
    }
  };
  const folder = ".github/workflows";
  let files;
  try {
    files = readdirSync(join(root, folder));
  } catch {
    return [];
  }
  return files.filter((f) => /\.ya?ml$/.test(f)).map((f) => read(open(`${folder}/${f}`))).map((doc) => ({ starts: (file) => runsOnChange(doc, file), commands: runsOnChange(doc) ? commandsOfJobs(doc, open) : [] }));
}
