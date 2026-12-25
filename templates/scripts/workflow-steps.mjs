/**
 * The commands that the workflows of GitHub Actions are sure to run when code changes. Read by check-scope.mjs and by the kit's doctor.
 * It does not imitate GitHub (SF-68): it accepts one plain shape of workflow and passes over the rest, with the reason, so that
 * a reading mistake refuses a check and never invents one. It finds a CI that was left unfinished, not an author who hides that on purpose.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, posix } from "node:path";

export const SHAPE = [
  "the workflow starts on push or pull_request; its only filters are branches with main (or master) by name, paths that let the whole folder through, types with opened and synchronize, and tags beside branches",
  "the job has no if, strategy, uses or continue-on-error, waits only for such jobs above it, and checks out the change itself",
  "the step has no if or continue-on-error, names its folder in working-directory, and its script is one plain command on each line, without &&, pipes, quotes or variables",
].map((rule) => `  - ${rule}`).join("\n");

/** A value that is written in a way this reader does not read. It equals nothing, so nothing is concluded from it. */
const UNREAD = Symbol("unread");
const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const KEY = /^(?:"([^"\\]+)"|'([^']+)'|([^\s"'#[\]{}&*!|>%@`,?-].*?))\s*:(?=\s|$)\s*(.*)$/;
const COMMENT = String.raw`\s*(?:\s#.*)?$`;
const QUOTED = new RegExp(String.raw`^(?:"([^"\\]*)"|'((?:[^']|'')*)')${COMMENT}`);
const BLOCK = new RegExp(String.raw`^([|>])[+-]?${COMMENT}`);
const LIST = new RegExp(String.raw`^\[([^[\]{}#]*)\]${COMMENT}`);

/** Reads block maps, block lists, texts on one line, "|" texts and lists such as [main, "release/**"]. Throws at a row whose meaning could change others. */
function read(text) {
  const rows = text.split(/\r?\n/);
  let at = 0;
  const stop = (why, line = at + 1) => {
    throw new Error(`line ${line} ${why}`);
  };
  const depthOf = (row) => row.search(/\S/);
  /** Goes to the next row that says something and tells how deep it stands; -1 at the end. */
  const next = () => {
    while (at < rows.length && /^\s*(?:#.*)?$/.test(rows[at])) at++;
    if (at < rows.length && /^\s*\t/.test(rows[at])) stop("is indented with a tab");
    return at < rows.length ? depthOf(rows[at]) : -1;
  };
  const isItem = () => /^\s*-(?:\s|$)/.test(rows[at]);

  function scalar(value) {
    const quoted = value.match(QUOTED);
    if (quoted) return quoted[1] ?? quoted[2].replaceAll("''", "'");
    if (/^["']/.test(value)) return UNREAD;
    if (/^[&*!%@`]/.test(value)) stop("uses an anchor, an alias or a tag: write the value out", at);
    const plain = value.replace(/(?:^|\s)#.*$/, "").trim();
    if (/:(?:\s|$)/.test(plain)) stop("has a second colon: put the text in quotes", at);
    return /^(?:~|null)?$/.test(plain) ? null : plain;
  }
  /** What stands behind a key or a dash of this depth, whose row has just been passed. */
  function valueOf(value, depth, isInList = false) {
    const block = value.match(BLOCK);
    if (/^[|>]/.test(value) && !block) stop("sets the depth of its text by a number: write | alone", at);
    if (block) {
      const lines = [];
      let first; // the first row that says something sets the depth of the text; YAML allows none before it
      while (at < rows.length && (!rows[at].trim() || depthOf(rows[at]) > depth)) {
        if (rows[at].trim() && depthOf(rows[at]) < (first ??= depthOf(rows[at]))) stop("stands further left than the first line of its text");
        lines.push(rows[at++].trim());
      }
      return block[1] === "|" ? lines.join("\n") : UNREAD; // ">" makes one line of several
    }
    if (!value || value.startsWith("#")) {
      const deeper = next();
      return deeper > depth || (deeper === depth && isItem() && !isInList) ? node(deeper) : null;
    }
    const list = value.match(LIST);
    const found = list ? list[1].split(",").map((item) => item.trim()).filter(Boolean).map(scalar) : /^[[{]/.test(value) ? UNREAD : scalar(value);
    if (/^[[{]/.test(value) && !new RegExp(String.raw`[\]}]${COMMENT}`).test(value)) stop("opens a bracket that does not close on the same line", at);
    if (next() > depth) stop("continues the value of the line above: write the value on one line");
    return found;
  }
  function node(depth) {
    if (isItem()) {
      const list = [];
      while (next() === depth && isItem()) {
        const rest = rows[at].slice(depth + 1);
        if (/^\s*-(?:\s|$)/.test(rest)) stop("holds a list in a list");
        if (KEY.test(rest.trim())) {
          // "- run: x" opens a map that stands where its first key does.
          rows[at] = " ".repeat(depth + 1) + rest;
          list.push(node(depthOf(rows[at])));
        } else {
          at++;
          list.push(valueOf(rest.trim(), depth, true));
        }
      }
      if (next() > depth) stop("is indented in a way that belongs to nothing above it");
      return list;
    }
    const map = Object.create(null);
    while (next() === depth && !isItem()) {
      const [, double, single, plain, value] = rows[at].trim().match(KEY) ?? stop('is not a "name: value"');
      const key = double ?? single ?? plain;
      if (key in map) stop(`names "${key}" a second time`);
      at++;
      map[key] = valueOf(value, depth);
    }
    if (next() > depth) stop("is indented in a way that belongs to nothing above it");
    return map;
  }
  const top = next();
  if (top >= 0 && /^---\s*$/.test(rows[at])) at++;
  const doc = next() < 0 ? null : node(depthOf(rows[at]));
  if (next() >= 0) stop("is indented in a way that belongs to nothing above it");
  if (!isMap(doc)) throw new Error("holds no workflow");
  return doc;
}

/** Where changes go. Whether another branch is the default one, no file of the repository says. */
const DEFAULT_BRANCH = ["main", "master", "*", "**"];
/** Why this event does not start the workflow for every change in the folder; "" when it does. */
function eventRefused(name, filters, folder) {
  if (filters === null) return "";
  if (!isMap(filters)) return "has filters written in a way this gate does not read";
  const known = name === "push" ? ["branches", "paths", "tags"] : ["branches", "paths", "types"];
  const other = Object.keys(filters).find((key) => !known.includes(key));
  if (other) return `is filtered by "${other}"`;
  const { branches, paths, types, tags } = filters;
  const lists = Object.entries(filters).find(([, list]) => !Array.isArray(list) || !list.length || list.some((item) => typeof item !== "string" || item.startsWith("!")));
  if (lists) return `has "${lists[0]}" that is not a plain list, or that takes something back with "!"`;
  if (branches && !branches.some((branch) => DEFAULT_BRANCH.includes(branch))) return 'has "branches" without main or master: name your default branch beside main, or take the filter out';
  if (tags && !branches) return "starts for tags only";
  if (types && !["opened", "synchronize"].every((type) => types.includes(type))) return 'has "types" without opened and synchronize';
  const whole = folder === "." ? ["**"] : ["**", `${folder}/**`];
  if (paths && !paths.some((path) => whole.includes(path))) return `has "paths" without "${whole.at(-1)}"`;
  return "";
}
/** The events that start the workflow for every change in the folder, each with its branch ("push to main"), or why there is none. */
function startsOf({ on }, folder) {
  const events = isMap(on) ? on : Object.fromEntries((Array.isArray(on) ? on : [on]).filter((name) => typeof name === "string").map((name) => [name, null]));
  const starts = Object.entries(events).filter(([name]) => name === "push" || name === "pull_request").map(([name, filters]) => [name, eventRefused(name, filters, folder)]);
  if (!starts.length) return { events: [], why: on === UNREAD ? '"on" is written in a way this gate does not read: give each event a line of its own' : "neither push nor pull_request starts it" };
  return { events: starts.filter(([, why]) => !why).flatMap(([name]) => {
    const branches = events[name]?.branches;
    return ["main", "master"].filter((branch) => !branches || [branch, "*", "**"].some((one) => branches.includes(one))).map((branch) => `${name} to ${branch}`);
  }), why: starts.filter(([, why]) => why).map(([name, why]) => `${name} ${why}`).join("; ") };
}

const JOB = ["name", "runs-on", "timeout-minutes", "permissions", "env", "defaults", "concurrency", "container", "services", "outputs", "needs", "steps"];
const STEP = ["name", "id", "run", "env", "shell", "working-directory", "timeout-minutes"];
/** Programs that end when their work is done and change nothing for the line after them, as "exit 0" or "set +e" would. */
const PROGRAMS = /^(?:npm|npx|pnpm|yarn|bun|bunx|node|corepack)$/;
const PLAIN_LINE = /^[\w@%+=:,./^~ -]+$/;

/** The commits that GitHub calls the change itself. A branch, even its own, may have moved on or belong to another repository. */
const THE_CHANGE = /^\$\{\{\s*github\.(?:sha|event\.pull_request\.head\.sha)\s*\}\}$/;
/** Whether a step puts other code, or the code in another place, under the steps after it. */
function isOtherCode(step) {
  if (!isMap(step) || !/^actions\/checkout@/i.test(typeof step.uses === "string" ? step.uses : "") || !step.with) return false;
  return !isMap(step.with) || "repository" in step.with || "path" in step.with || ("ref" in step.with && !(typeof step.with.ref === "string" && THE_CHANGE.test(step.with.ref)));
}

function jobRefused(job, sound) {
  if (!isMap(job)) return "is written in a way this gate does not read";
  const other = Object.keys(job).find((key) => !JOB.includes(key));
  if (other) return `has "${other}"`;
  if (!Array.isArray(job.steps)) return "has no list of steps";
  if (job.steps.some((step) => typeof step?.run === "string" && /(?:^|&&|;)\s*git (?:checkout|switch|reset|pull|merge)(?![\w-])/m.test(step.run))) return "changes the code with git before or between its steps, so they may not see the change";
  if (job.steps.some(isOtherCode)) return "has a checkout that may not bring the change into the root: take out ref, repository and path, and give each setting under with a line of its own";
  const waits = [job.needs ?? []].flat().find((name) => !sound.has(name));
  return waits === undefined ? "" : `waits for ${typeof waits === "string" ? `"${waits}", which is no accepted job above it` : "jobs written in a way this gate does not read"}`;
}
/** The commands of a step, or why they do not count. */
function commandsOf(step, shell, runner) {
  const other = Object.keys(step).find((key) => !STEP.includes(key));
  if (other) return { why: `has "${other}"` };
  if (typeof step.run !== "string") return { why: "has a script written in a way this gate does not read: use one line without quotes, or run: |" };
  // PowerShell, the default on Windows, reports only the last command of a step.
  const labels = typeof runner === "string" ? runner : JSON.stringify(runner) ?? "";
  const stopsAtFailure = shell === undefined ? /ubuntu|linux|macos/i.test(labels) && !/windows|\$\{\{/i.test(labels) : shell === "bash" || shell === "sh";
  if (!stopsAtFailure) return { why: 'may run in a shell that goes on after a failure: name "shell: bash"' };
  const commands = step.run.split("\n").map((line) => line.replace(/(?:^|\s)#.*$/, "").trim()).filter(Boolean);
  const odd = commands.find((line) => !PLAIN_LINE.test(line) || !PROGRAMS.test(line.split(" ")[0]));
  return odd ? { why: `has the line "${odd}", which is not one plain command of npm, npx, pnpm, yarn, bun or node` } : { commands };
}

/**
 * The workflows of a repository, for changes in `folder` ("." is every change): [{ file, commands, passedOver }].
 * `commands` are those that every such change is sure to run, [{ command, cwd, events }] with "." for the root of the repository and the events that start them, such as "push to main";
 * `passedOver` says what does not count and why, [{ why, text }], where `text` is what the refused part says, or null when it stands in another file.
 */
export function workflowsOf(root, folder) {
  const home = join(root, ".github", "workflows");
  let files;
  try {
    files = readdirSync(home, { withFileTypes: true }).filter((entry) => !entry.isDirectory() && /\.ya?ml$/.test(entry.name)).map((entry) => entry.name).sort();
  } catch {
    return [];
  }
  return files.map((file) => {
    const source = readFileSync(join(home, file), "utf8").replace(/^\uFEFF/, "");
    const [commands, passedOver] = [[], []];
    const pass = (why, part) => passedOver.push({ why: `${file}: ${why}`, text: part === null ? null : typeof part === "string" ? part.replace(/^\s*#.*$/gm, "") : JSON.stringify(part) });
    let doc;
    try {
      doc = read(source);
    } catch (err) {
      pass(err.message, source);
      return { file, commands, passedOver };
    }
    const { events, why: late } = startsOf(doc, folder);
    if (late) pass(late, source);
    if (!events.length) return { file, commands, passedOver };
    const sound = new Set();
    for (const [name, job] of Object.entries(isMap(doc.jobs) ? doc.jobs : {})) {
      const why = jobRefused(job, sound);
      if (why) {
        // The steps of a called workflow stand in another file.
        pass(`the job "${name}" ${why}`, isMap(job) && "uses" in job ? null : source);
        continue;
      }
      sound.add(name);
      const setting = (key) => [job, doc].map((part) => (part.defaults === undefined ? undefined : isMap(part.defaults?.run) ? part.defaults.run[key] : UNREAD)).find((value) => value !== undefined);
      job.steps.forEach((step, i) => {
        const here = `the step ${typeof step?.name === "string" ? `"${step.name}"` : i + 1} of "${name}"`;
        if (!isMap(step)) return pass(`${here} is written in a way this gate does not read`, source);
        if (typeof step.uses === "string" && step.uses.startsWith("./")) return pass(`${here} starts ${step.uses}, and this gate reads no steps in another file`, null);
        if (!("run" in step)) return;
        const cwd = step["working-directory"] ?? setting("working-directory") ?? ".";
        if (typeof cwd !== "string" || !/^[\w@. /-]+$/.test(cwd) || /(?:^|\/)\.\.(?:\/|$)/.test(cwd)) return pass(`${here} names its folder in a way this gate does not read: write working-directory out, without variables`, source);
        const { commands: found, why: refused } = commandsOf(step, step.shell ?? setting("shell"), job["runs-on"]);
        if (refused) pass(`${here} ${refused}`, { ...step, cwd });
        else commands.push(...found.map((command) => ({ command, cwd: posix.normalize(`${cwd}/.`), events })));
      });
    }
    return { file, commands, passedOver };
  });
}

/** Tools by what they do. A name alone proves nothing: "test": "eslint ." tests nothing. */
const DOES = {
  test: /^(?:(?:vitest(?! (?:list|init|bench))|jest|mocha|ava|tap|karma|wtr|testcafe)(?: |$)|(?:playwright|ng|react-scripts|bun|deno) test(?: |$)|cypress run|node (?:--\S+ )*--test(?: |$))/,
  lint: /^(?:(?:eslint|oxlint|xo|standard)(?: |$)|biome (?:check|ci|lint)(?: |$)|(?:next|nuxt|ng|expo|deno) lint(?: |$))/,
  build: /^(?:(?:webpack|rollup|esbuild|tsup|tsdown)(?: |$)|(?:next|nuxt|nuxi|vite|astro|remix|react-router|ng|react-scripts|vue-cli-service|gatsby|parcel|rspack|rsbuild) build(?: |$)|expo export)/,
};
/** They read the code and test nothing: a script may lint with them, and build with a compiler. */
const READS_CODE = /^(?:(?:tsc|vue-tsc|svelte-check|prettier|stylelint)(?: |$)|astro check)/;
/** A script file of the product does what the package.json script that starts it is named after. */
const OWN_FILE = /^(?:(?:node|bash|sh|tsx|ts-node|python3?) (?!-)|\.\/)\S+/;
/** With these a tool looks at nothing, or forgives what it finds. Read without case and inner dashes, as "--show-config" and "--showConfig" are one. */
const NO_CHECK = /^-(?:h|v|-(?:version|help|list|listtests|printconfig|inspectconfig|envinfo|showconfig|init|clearcache|dryrun|passwithnotests|suppressall|suppressrule))$/;
const checksNothing = (tool) => tool.split(" ").some((word) => NO_CHECK.test(word.split("=")[0].toLowerCase().replace(/(?<=\w)-/g, "")));
const INSTALL_FLAG = /^--(?:frozen-lockfile|immutable|ignore-scripts|prefer-offline|legacy-peer-deps|no-audit|no-fund|silent)$/;

/**
 * What one plain command of a workflow does in a package with these scripts: { checks, why }, where checks holds "install", "test", "lint" or "build"
 * and `why` says what is in the way of a command that looks like more.
 */
export function checksOf(command, scripts = {}) {
  const found = readCommand(command, scripts);
  return found.checks.length || found.why ? found : { checks: [], why: `"${command}" is no install, test, lint or build that this gate knows` };
}
function readCommand(command, scripts) {
  const words = command.split(/\s+/);
  if (words[0] === "yarn" && /^(?:--|$)/.test(words[1] ?? "")) words.splice(1, 0, "install"); // yarn alone installs
  const [program, verb = "", ...rest] = words;
  if (!/^(?:npm|pnpm|yarn|bun)$/.test(program)) return { checks: toolChecks(command, scripts, "", []) };
  if (verb.startsWith("-")) return { checks: [], why: `"${command}" has an option in front of what it runs: write the option behind it` };
  if (/^(?:install|i)$/.test(verb) || (verb === "ci" && /^(?:npm|bun)$/.test(program)) || (verb === "clean-install" && program === "npm")) {
    const other = rest.find((word) => !INSTALL_FLAG.test(word));
    return other ? { checks: [], why: `"${command}" is no plain install, because of ${other}` } : { checks: ["install"] };
  }
  const { name, args } = scriptOf(words);
  if (!name) return /^run/.test(verb) ? { checks: [], why: `"${command}" names no script behind "${verb}"` } : { checks: toolChecks(command, scripts, "", []) };
  if (!isBare(args)) return { checks: [], why: `"${command}" takes arguments: write them into the script in package.json` };
  if (typeof scripts[name] !== "string") return { checks: [], why: /^run/.test(verb) || /^t/.test(verb) ? `"${command}" has no script "${name}" in package.json` : undefined };
  const checks = scriptChecks(name, scripts, "", []);
  if (checks.includes(kindOf(name))) return { checks };
  return { checks, why: `"${command}" runs "${scripts[name]}", which ${checks.length ? `only does ${checks.join(", ")}` : "does none of them"} as far as this gate knows` };
}
/** The script of package.json that a command of a package manager starts, and what stands behind its name. */
function scriptOf([program, verb = "", ...rest]) {
  if (/^run(?:-script)?$/.test(verb)) return { name: rest[0]?.startsWith("-") ? "" : rest[0], args: rest.slice(1) };
  if (/^(?:t|tst|test)$/.test(verb) && program !== "bun") return { name: "test", args: rest };
  // "bun test" and "bun build" are tools of bun itself.
  return { name: /^(?:pnpm|yarn|bun)$/.test(program) && /^\w/.test(verb) && !(program === "bun" && /^(?:test|build)$/.test(verb)) ? verb : "", args: rest };
}
const kindOf = (name) => name.match(/^(test|lint|build)(?:$|[:-])/)?.[1];
/** Arguments may send the script to another folder or package, or let it be missing. */
const isBare = (args) => args.every((word) => /^(?:-s|--silent)$/.test(word));
function scriptChecks(name, scripts, outer, seen) {
  if (seen.includes(name) || typeof scripts[name] !== "string") return [];
  // Double quotes keep a variable and a command alive, so those stay in sight.
  const script = scripts[name].replace(/"[^"]*"|'[^']*'/g, (text) => text.replace(text[0] === '"' ? /(?!`|\$[\w{(@*#?!$-])[^\w./-]/g : /[^\w./-]/g, "_").replace(/^_|_$/g, "")).trim();
  const parts = script.split(/\s*&&\s*/);
  // Joined in another way, a failure may be swallowed; a variable may hold any option; "cd" and "exit" change what the rest means.
  if (parts.some((part) => /[|;&`#$\\\n]|^[({!]|^(?:cd|exit|exec|set)(?: |$)/.test(part))) return [];
  const kind = kindOf(name) ?? outer;
  return [...new Set(parts.flatMap((part) => toolChecks(part, scripts, kind, [...seen, name])))].sort();
}
/** What a command does that starts a tool, a script of package.json or a file of the product; `kind` is what its own script is named after. */
function toolChecks(command, scripts, kind, seen) {
  const tool = command.replace(/\s+/g, " ").replace(/^(?:(?:cross-env|npx|bunx|-y|--yes|--no-install|\w+=\S*) )+/, "");
  if (checksNothing(tool)) return [];
  const known = Object.keys(DOES).filter((check) => DOES[check].test(tool));
  if (known.length) return known;
  if (/^(?:npm|pnpm|yarn|bun) /.test(tool)) {
    const { name, args } = scriptOf(tool.split(" "));
    return isBare(args) ? scriptChecks(name, scripts, kind, seen) : [];
  }
  // "test": "node scripts/build.mjs" was copied from the row beside it.
  const says = OWN_FILE.exec(tool)?.[0].split(/[ /]/).at(-1).match(/(?<![a-z])(?:test|lint|build)/g);
  return kind && ((OWN_FILE.test(tool) && (!says || says.includes(kind))) || (kind === "lint" && READS_CODE.test(tool)) || (kind === "build" && /^(?:vue-)?tsc(?: |$)/.test(tool))) ? [kind] : [];
}
