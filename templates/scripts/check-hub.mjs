#!/usr/bin/env node
/**
 * Engineering Execution Hub gate.
 * 1. Shape: hub files exist; every task folder has its files, a STATUS.md with the required fields and a
 *    lifecycle state, and one TASKS.md row with the same state. No two tasks share a number. A state that claims work has
 *    its record: a run report and a ticked progress table from IMPLEMENTED on, and for DONE a newest review that
 *    approves the newest run. A task that stands as the base commit left it was judged when it came in: its records
 *    may never be edited, so one that says less than this asks is only named in the last line.
 * 2. History: task folders, reviews and run reports that exist on the base commit still exist, unchanged.
 * Usage: node scripts/check-hub.mjs [--self-test]. Base: $HUB_BASE, else origin/main (HEAD~1 on main itself).
 * CI sets $HUB_BASE to where the pull request or the push started, so a push of several commits is read whole;
 * zeros mean the first push of all, which is read from the first commit on.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HUB = "engineering-execution-hub";
const HUB_FILES = ["README.md", "TASKS.md", "ENGINEER-PROTOCOL.md", "WORKER-PROTOCOL.md", "LIFECYCLE.md",
  "TEMPLATES/STATUS.md", "TEMPLATES/worker-instructions.md", "TEMPLATES/review.md", "TEMPLATES/run-report.md", "TEMPLATES/progress.md"];
const TASK_FILES = ["STATUS.md", "worker-instructions.md", "progress.md", "reviews", "evidence"];
const TASK_DIR = /^TASK-\d{3}-[a-z0-9]+(-[a-z0-9]+)*$/;
const IMMUTABLE = /^engineering-execution-hub\/tasks\/[^/]+\/(reviews|evidence)\/.+/;
const STATES = ["PLANNED", "READY", "IN PROGRESS", "IMPLEMENTED", "REVIEW", "DONE", "BLOCKED"];
const STATUS_FIELDS = ["State", "Assigned", "Spec", "Dependencies", "Progress", "Tests and evidence", "Blockers",
  "Last verified commit", "Updated", "Next action"];

/** State written in a task's STATUS.md, or null. */
export function statusState(text) {
  const m = said(text).match(/^- \*\*State:\*\* (.+?)\s*$/m);
  return m ? m[1] : null;
}

/** { taskDirName: state } from TASKS.md rows like `| [TASK-001](tasks/<dir>/STATUS.md) | title | STATE | ... |`. */
const INDEX_ROW = /^\| \[(TASK-\d{3})\]\(tasks\/([^/)]+)\/STATUS\.md\) \|(?:\\\||[^|])*\| ([^|]+?) \|/gm;
export function indexRows(text) {
  const rows = {};
  for (const m of said(text).matchAll(INDEX_ROW)) rows[m[2]] = m[3];
  return rows;
}

/** The records without which a state is only a claim (LIFECYCLE.md). */
const RECORDS = { IMPLEMENTED: ["evidence/RUN"], REVIEW: ["evidence/RUN"], DONE: ["evidence/RUN", "reviews/REVIEW"] };
/** What the newest record of each kind must say, and the fields of its template that must be filled in. */
const SAYS = {
  RUN: { field: "Claim", word: "IMPLEMENTED", filled: ["Checks", "Acceptance criteria met"] },
  REVIEW: { field: "Verdict", word: "APPROVED", filled: ["Reviewed", "Evidence read"] },
};
/** Text that GitHub strikes through: the marks touch it, so "~/a and ~/b" and "(~5 min), (~9 min)" are none. */
const STRUCK = /(?<!~)(~~?)(?![~\s])(?:(?!\n\s*\n)[^~])*(?:(?<=[^\s\p{P}\p{S}])\1|(?<=[\p{P}\p{S}])\1(?=[\s\p{P}\p{S}]|$))(?!~)/gu;
/** What a page itself says: comments and struck-through text say nothing, and a code block only that it is there. One that is never closed runs to the end, as Markdown reads it. */
const said = (text) => text.replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->|^ {0,3}<!--[\s\S]*|^ {0,3}(`{3,}(?!.*`)|~{3,})[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gm, (_, fence) => (fence ? "\n\n[code]\n\n" : " ")).replace(STRUCK, "").replace(/(?<!`)<(del|s|strike)\b[^>]*>[\s\S]*?<\/\1\s*>|^ {0,3}<(?:del|s|strike)\b[^>]*>[\s\S]*/gim, "");
/** The texts of the "- **Name:**" fields at the start of a line, each up to the next field; none while the template's <hint> stands there. */
const fieldsOf = (text, name) => [...said(text).matchAll(new RegExp(`^- \\*\\*${name}:\\*\\*([\\s\\S]*?)(?=^- \\*\\*|^## |(?![\\s\\S]))`, "gm"))].map(([, value]) => value.trim().replace(/^<(?!https?:)[^>]*>.*$/s, ""));
const fieldOf = (text, name) => fieldsOf(text, name)[0] ?? "";
/** What is wrong with a record, or "". */
function recordProblem(kind, text) {
  const { field, word, filled } = SAYS[kind];
  const stated = fieldsOf(text, field);
  if (stated.length > 1) return `the ${field.toLowerCase()} stands there ${stated.length} times, so nobody can tell which counts`;
  if ((stated[0] ?? "").split(/\n\s*\n/)[0].replace(/^[*_`]+|[*_`.]+$/g, "") !== word) return `the ${field.toLowerCase()} is not ${word}, written as "- **${field}:** ${word}" and nothing else`;
  const empty = filled.filter((name) => /^\W*(?:none|nothing|n\/a|tbd|todo|unknown|later|pending|(?:none|not|nothing) (?:yet|run|checked|done|so far))?\W*$/i.test(fieldOf(text, name)));
  return empty.length ? `it says nothing under ${empty.join(", ")}` : "";
}

/** What is wrong with the steps of a progress.md whose task claims to be finished, or "". */
function progressProblem(text) {
  const rows = said(text).split("\n").map((l) => (l.includes("|") ? l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim()) : null));
  let steps = 0;
  for (const [i, head] of rows.entries()) {
    const done = head?.findIndex((c) => c.toLowerCase() === "done") ?? -1;
    if (done < 0 || !rows[i + 1]?.every((c) => /^:?-+:?$/.test(c))) continue;
    if (head.filter((c) => c.toLowerCase() === "done").length > 1) return 'progress.md has two columns "Done", so nobody can tell which one counts';
    for (let at = i + 2; rows[at]; at++, steps++) if (!/^\[x\]$/i.test(rows[at][done] ?? "")) return "progress.md has a row that is not ticked";
  }
  return steps ? "" : 'progress.md has no table of steps with a column "Done"';
}

/** `settled`: tasks that this change leaves alone. What their records lack is no error; their names go into `older`. */
export function shapeErrors(root, settled = new Set(), older = new Set()) {
  const errors = [];
  for (const f of HUB_FILES) {
    const p = join(root, HUB, f);
    if (!existsSync(p)) errors.push(`missing ${HUB}/${f}`);
    else if (!statSync(p).isFile()) errors.push(`${HUB}/${f} must be a file`);
  }
  const tasksDir = join(root, HUB, "tasks");
  if (!existsSync(tasksDir)) return [...errors, `missing ${HUB}/tasks/`];
  const indexPath = join(root, HUB, "TASKS.md");
  const index = existsSync(indexPath) ? indexRows(readFileSync(indexPath, "utf8")) : {};
  const names = readdirSync(tasksDir).filter((n) => n !== "README.md" && statSync(join(tasksDir, n)).isDirectory());
  const numbers = names.map((n) => n.slice(0, 8));
  for (const n of new Set(numbers.filter((x, i) => TASK_DIR.test(names[i]) && numbers.indexOf(x) !== i))) errors.push(`two task folders share the number ${n}`);
  const rows = existsSync(indexPath) ? [...said(readFileSync(indexPath, "utf8")).matchAll(INDEX_ROW)] : [];
  for (const [, shown, dir] of rows) if (!dir.startsWith(`${shown}-`)) errors.push(`TASKS.md shows ${shown} for ${dir}`);
  const rowDirs = rows.map((m) => m[2]);
  for (const d of new Set(rowDirs.filter((x, i) => rowDirs.indexOf(x) !== i))) errors.push(`TASKS.md has two rows for ${d}`);
  for (const name of names) {
    if (!TASK_DIR.test(name)) { errors.push(`task folder name must be TASK-NNN-<slug>: ${name}`); continue; }
    for (const f of TASK_FILES) {
      const p = join(tasksDir, name, f);
      if (!existsSync(p)) { errors.push(`missing ${HUB}/tasks/${name}/${f}`); continue; }
      const wantDir = f === "reviews" || f === "evidence";
      const st = statSync(p);
      if (wantDir ? !st.isDirectory() : !st.isFile()) { errors.push(`${HUB}/tasks/${name}/${f} must be a ${wantDir ? "directory" : "file"}`); continue; }
      if (wantDir ? readdirSync(p).length === 0 : readFileSync(p, "utf8").trim() === "") errors.push(`${HUB}/tasks/${name}/${f} must not be empty`);
    }
    const statusPath = join(tasksDir, name, "STATUS.md");
    if (!existsSync(statusPath) || !statSync(statusPath).isFile()) continue;
    const text = readFileSync(statusPath, "utf8");
    const claimError = (e) => (settled.has(name) ? older.add(name) : errors.push(e));
    for (const field of STATUS_FIELDS) {
      const values = fieldsOf(text, field);
      if (!values.length) errors.push(`${name}/STATUS.md lacks "- **${field}:**"`);
      else if (values.length > 1) errors.push(`${name}/STATUS.md has "- **${field}:**" ${values.length} times, so nobody can tell which counts`);
      else if (!values[0]) errors.push(`${name}/STATUS.md says nothing under "${field}"`);
    }
    const state = statusState(text);
    if (state === "BLOCKED" && /^none\b/i.test(fieldOf(text, "Blockers"))) errors.push(`${name} is BLOCKED, but its STATUS.md names no blocker`);
    if (state && !STATES.includes(state)) errors.push(`${name}/STATUS.md state "${state}" is not one of ${STATES.join(", ")}`);
    const progressPath = join(tasksDir, name, "progress.md");
    const open = RECORDS[state] && statSync(progressPath, { throwIfNoEntry: false })?.isFile() && progressProblem(readFileSync(progressPath, "utf8"));
    if (open) claimError(`${name} is ${state}, but ${open}`);
    let newestRun = -1;
    for (const record of RECORDS[state] ?? []) {
      const [folder, kind] = record.split("/");
      const at = join(tasksDir, name, folder);
      const number = (f) => Number(f.match(new RegExp(`^${kind}-(\\d+).*\\.md$`))?.[1] ?? -1);
      const newest = (statSync(at, { throwIfNoEntry: false })?.isDirectory() ? readdirSync(at) : []).filter((f) => number(f) >= 0).sort((a, b) => number(b) - number(a))[0];
      const twin = newest && readdirSync(at).find((f) => f !== newest && number(f) === number(newest));
      if (twin) claimError(`${name} has two newest records in ${folder}/, ${newest} and ${twin}: give the later one the next number`);
      if (!newest) claimError(`${name} is ${state} without ${folder}/${kind}-NN.md`);
      else {
        const record = statSync(join(at, newest)).isFile() ? readFileSync(join(at, newest), "utf8") : null;
        let problem = record === null ? "it is not a file" : recordProblem(kind, record);
        if (kind === "RUN") newestRun = number(newest);
        // An approval counts for the run it read, not for one that came after it.
        else if (!problem && ![...fieldOf(record, "Reviewed").matchAll(/\bRUN-(\d+)/g)].some(([, n]) => Number(n) === newestRun)) problem = `"Reviewed" does not name the newest run report (RUN-${String(newestRun).padStart(2, "0")})`;
        if (problem) claimError(`${name} is ${state}, but in ${folder}/${newest} ${problem}`);
      }
    }
    if (!(name in index)) errors.push(`TASKS.md has no row for ${name}`);
    else if (index[name] !== state) errors.push(`TASKS.md says ${name} is "${index[name]}" but STATUS.md says "${state}"`);
  }
  for (const name of Object.keys(index)) if (!names.includes(name)) errors.push(`TASKS.md row points to a missing task folder: ${name}`);
  return errors;
}

const git = (root, args) => execFileSync("git", ["-c", "core.quotePath=false", ...args], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 30 }).trim();
const tryGit = (root, args) => { try { return git(root, args); } catch { return null; } };

/** A push that creates its branch starts nowhere: GitHub writes that as zeros. */
const isNowhere = (given) => /^0+$/.test(given);

/** The commit where the change to be read begins, and `whole` when no gate has seen anything before it. */
function startOf(root, baseRef) {
  const head = tryGit(root, ["rev-parse", "HEAD"]);
  const base = tryGit(root, ["merge-base", "HEAD", isNowhere(baseRef) ? "origin/main" : baseRef]);
  // The first push of main has no commit before it that a gate has seen, so all of them are read.
  if (isNowhere(baseRef) && (!base || base === head)) return { head, base: null, whole: true };
  return { head, base: base === head ? tryGit(root, ["rev-parse", "HEAD~1"]) : base, whole: false };
}

/** The tasks whose state, progress, reviews and run reports are, in the files on disk, as the base commit left them. */
export function settledTasks(root, baseRef) {
  const { base } = startOf(root, baseRef);
  if (!base) return new Set();
  const tasks = `${HUB}/tasks`;
  const changed = `${git(root, ["diff", "--name-only", "--no-renames", base, "--", tasks])}\n${git(root, ["ls-files", "--others", "--", tasks])}`.split("\n");
  const touched = new Set(changed.filter((p) => /^[^/]+\/tasks\/[^/]+\/(?:progress\.md$|reviews\/|evidence\/)/.test(p)).map((p) => p.split("/")[2]));
  const stateNow = (name) => { try { return statusState(readFileSync(join(root, tasks, name, "STATUS.md"), "utf8")); } catch { return null; } };
  const names = git(root, ["ls-tree", "--name-only", base, "--", `${tasks}/`]).split("\n").map((p) => p.split("/")[2]);
  return new Set(names.filter((name) => TASK_DIR.test(name) && !touched.has(name) && statusState(tryGit(root, ["show", `${base}:${tasks}/${name}/STATUS.md`]) ?? "") === stateNow(name)));
}

export function historyErrors(root, baseRef) {
  const { head, base, whole } = startOf(root, baseRef);
  if (!head) return [];
  /** path → content of the hub's task files at a commit. A git that fails here stops the gate: silence would read as "nothing changed". */
  const filesAt = (rev) => new Map(git(root, ["ls-tree", "-r", rev, "--", `${HUB}/tasks`]).split("\n").filter(Boolean).map((line) => [line.split("\t")[1], line.split("\t")[0].split(" ")[2]]));
  if (!base && !whole) {
    // No base yet (for example the seed's first commit): nothing to compare, but task
    // folders already present still need a base to prove append-only history.
    return [...filesAt(head).keys()].some((p) => p.split("/")[2]?.startsWith("TASK-"))
      ? [`cannot resolve a base commit from "${baseRef}" (fetch it, or set HUB_BASE)`]
      : [];
  }
  const headFiles = filesAt(head);
  const baseFiles = base ? filesAt(base) : new Map();
  const taskDirs = new Set([...headFiles.keys()].map((f) => f.split("/").slice(0, 3).join("/")));
  const errors = [];
  for (const [path, content] of baseFiles) {
    const parts = path.split("/");
    if (parts.length < 4 || !TASK_DIR.test(parts[2])) continue;
    const taskDir = parts.slice(0, 3).join("/");
    if (!taskDirs.has(taskDir)) { errors.push(`task folder deleted: ${taskDir}`); continue; }
    if (!IMMUTABLE.test(path)) continue;
    if (!headFiles.has(path)) errors.push(`review or run report deleted: ${path}`);
    else if (content !== headFiles.get(path)) errors.push(`review or run report edited: ${path}`);
  }
  // FR-K1/K2: every content a record had anywhere between base and HEAD — the two ends alone miss records
  // added then deleted on the branch and edits restored before the merge. --full-history keeps side branches
  // visible; -c shows of a merge only what differs from all its parents, so taking a record over is no edit.
  const contents = new Map();
  for (const line of git(root, ["log", "--full-history", "-c", "--raw", "--no-abbrev", "--no-renames", "--format=", base ? `${base}..HEAD` : "HEAD", "--", `${HUB}/tasks`]).split("\n").filter(Boolean)) {
    const [entry, path] = line.split("\t");
    if (IMMUTABLE.test(path)) contents.set(path, (contents.get(path) ?? new Set()).add(entry.split(" ").at(-2)));
  }
  for (const [path, blobs] of contents) {
    if (!baseFiles.has(path) && !headFiles.has(path)) errors.push(`review or run report added then deleted on this branch: ${path}`);
    else if (!baseFiles.has(path) && blobs.size > 1) errors.push(`review or run report edited after creation on this branch: ${path}`);
    else if (baseFiles.has(path) && baseFiles.get(path) === headFiles.get(path)) errors.push(`review or run report edited then restored on this branch: ${path}`);
  }
  return [...new Set(errors)];
}

function selfTest() {
  // Test repositories owe nothing to this computer: no signing, hooks or ignore rules, and never the repository whose own git hook started the tests.
  for (const name of Object.keys(process.env)) if (name.startsWith("GIT_")) delete process.env[name];
  Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" });
  const dir = mkdtempSync(join(tmpdir(), "check-hub-"));
  const write = (rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
  const expect = (cond, msg) => { if (!cond) { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); throw new Error(`self-test: ${msg}`); } };
  try {
    for (const f of HUB_FILES) write(`${HUB}/${f}`, "x\n");
    write(`${HUB}/tasks/README.md`, "x\n");
    const task = `${HUB}/tasks/TASK-001-demo`;
    const record = { "RUN-01.md": "- **Claim:** IMPLEMENTED\n- **Acceptance criteria met:** AC-1, test 4\n- **Checks:**\n  npm test, exit 0\n- **Blockers:** none\n", "REVIEW-01.md": "- **Verdict:** APPROVED\n- **Reviewed:** abc1234, RUN-01\n- **Evidence read:** the diff\n\n## Findings\n" };
    const steps = (...done) => `| # | Step | Done | Commit |\n|---|---|---|---|\n${done.map((tick) => `| 1 | Pay a \\| b | ${tick} | abc1234 |\n`).join("")}`;
    write(`${task}/worker-instructions.md`, "x\n");
    write(`${task}/progress.md`, steps("[x]"));
    write(`${task}/reviews/REVIEW-01.md`, record["REVIEW-01.md"]);
    write(`${task}/evidence/RUN-01.md`, record["RUN-01.md"]);
    const status = (state) => STATUS_FIELDS.map((f) => `- **${f}:** ${f === "State" ? state : "x"}`).join("\n") + "\n";
    const row = (state) => `| Task | Title | State |\n|---|---|---|\n| [TASK-001](tasks/TASK-001-demo/STATUS.md) | Demo a \\| b | ${state} | x | x |\n`;
    write(`${task}/STATUS.md`, status("READY"));
    write(`${HUB}/TASKS.md`, row("READY"));
    expect(shapeErrors(dir).length === 0, "valid hub rejected");
    expect(/two columns/.test(progressProblem("| # | Done | Step | Done |\n|---|---|---|---|\n| 1 | [x] | Pay | [ ] |\n")), "two Done columns not caught");
    write(`${task}/progress.md`, "  \n");
    expect(shapeErrors(dir).some((e) => e.includes("/progress.md must not be empty")), "empty progress.md not caught");
    write(`${task}/progress.md`, steps("[x]"));
    rmSync(join(dir, task, "reviews"), { recursive: true });
    mkdirSync(join(dir, task, "reviews"));
    expect(shapeErrors(dir).some((e) => e.includes("/reviews must not be empty")), "empty reviews/ not caught");
    write(`${task}/reviews/REVIEW-01.md`, record["REVIEW-01.md"]);
    rmSync(join(dir, task, "progress.md"));
    expect(shapeErrors(dir).some((e) => e.endsWith("/progress.md")), "missing progress.md not caught");
    write(`${task}/progress.md`, steps("[x]"));
    write(`${HUB}/TASKS.md`, row("DONE"));
    expect(shapeErrors(dir).some((e) => e.includes("TASKS.md says")), "index/status mismatch not caught");
    for (const [state, folder, file] of [["IMPLEMENTED", "evidence", "RUN-01.md"], ["DONE", "evidence", "RUN-01.md"], ["DONE", "reviews", "REVIEW-01.md"]]) {
      write(`${task}/STATUS.md`, status(state));
      write(`${HUB}/TASKS.md`, row(state));
      expect(shapeErrors(dir).length === 0, `${state} with its records rejected`);
      rmSync(join(dir, task, folder, file));
      write(`${task}/${folder}/README.md`, "x\n");
      expect(shapeErrors(dir).some((e) => e.includes(`is ${state} without ${folder}/`)), `${state} without ${folder}/${file} not caught`);
      rmSync(join(dir, task, folder, "README.md"));
      for (const text of ["", "- **Claim:** IMPLEMENTED\n- **Verdict:** APPROVED\n", record[file].replace("IMPLEMENTED", "HANDOFF").replace("APPROVED", "PENDING"), record[file].replace("AC-1, test 4", "<IDs with evidence>").replace("abc1234", "<branch>"), record[file].replace("AC-1, test 4", "None yet.").replace("RUN-01", "~~RUN-01~~"), ...["> $&", "~~$&~~", "<!--\n$&\n-->", "```\n$&\n```", "$&\n$&", "$&, but not yet"].map((as) => record[file].replace(/^- \*\*(?:Claim|Verdict).*$/m, as)), record[file].replace("IMPLEMENTED", "BLOCKED").replace("APPROVED", "CHANGES REQUIRED") + "\n> Verdict: APPROVED\n> Claim: IMPLEMENTED\n"]) {
        write(`${task}/${folder}/${file}`, text);
        expect(shapeErrors(dir).some((e) => e.includes(`but in ${folder}/${file} `)), `${state} accepted with ${file} saying ${JSON.stringify(text)}`);
      }
      rmSync(join(dir, task, folder, file));
      write(`${task}/${folder}/${file}/inner.md`, record[file]);
      expect(shapeErrors(dir).some((e) => e.includes(`${file} it is not a file`)), `a folder in the place of ${file} not caught`);
      rmSync(join(dir, task, folder, file), { recursive: true, maxRetries: 5, retryDelay: 100 });
      write(`${task}/${folder}/${file}`, record[file]);
    }
    for (const text of [steps("[x]", "[ ]"), steps("[x]", ""), steps("no"), steps(), "All done.\n"]) {
      write(`${task}/progress.md`, text);
      expect(shapeErrors(dir).some((e) => e.includes("is DONE, but progress.md has")), `DONE accepted with the progress ${JSON.stringify(text)}`);
    }
    write(`${task}/progress.md`, steps("[x]", "[X]"));
    expect(shapeErrors(dir).length === 0, "DONE with every row ticked rejected");
    // Only what a reader of the page sees counts: not a comment or code block, closed or not.
    const reviewed = record["REVIEW-01.md"];
    for (const text of [`<!-- not decided\n${reviewed}`, `<del>\n${reviewed}</del>\n`, `<del>\n\n${reviewed}`, `\`\`\`\n${reviewed}`, `  ~~~\n${reviewed}  ~~~\n`]) {
      write(`${task}/reviews/REVIEW-01.md`, text);
      expect(shapeErrors(dir).some((e) => e.includes("REVIEW-01.md the verdict is not APPROVED")), `a verdict that nobody sees accepted: ${JSON.stringify(text)}`);
    }
    write(`${task}/reviews/REVIEW-01.md`, `${reviewed}\nIt misses \`<!--\` here.\n\`\`\`npm test\`\`\`\n\n- **Independence:** x\n`.replace(/^/, "\`\`\`one line\`\`\`\n\n"));
    write(`${task}/evidence/RUN-01.md`, record["RUN-01.md"].replace("  npm test, exit 0", "```text\nnpm test, exit 0\n```"));
    expect(shapeErrors(dir).length === 0, "checks pasted as a code block rejected");
    write(`${task}/reviews/REVIEW-01-again.md`, reviewed);
    expect(shapeErrors(dir).some((e) => e.includes("two newest records in reviews/")), "two newest reviews not caught");
    rmSync(join(dir, task, "reviews/REVIEW-01-again.md"));
    write(`${task}/reviews/REVIEW-01.md`, reviewed);
    write(`${task}/evidence/RUN-01.md`, record["RUN-01.md"]);
    write(`${HUB}/TASKS.md`, `<!--\n${row("DONE")}-->\n`);
    expect(shapeErrors(dir).some((e) => e.startsWith("TASKS.md has no row")), "a row in a comment counted");
    write(`${HUB}/TASKS.md`, row("DONE"));
    for (const [text, problem] of [[`<!--\n- **State:** READY\n-->\n${status("READY")}`, 'STATUS.md says "READY"'], [`- **State:** DONE\n${status("DONE")}`, "2 times"], [status("DONE").replace("Updated:** x", "Updated:** "), 'says nothing under "Updated"'], [status("BLOCKED").replace("Blockers:** x", "Blockers:** none"), "names no blocker"]]) {
      write(`${task}/STATUS.md`, text);
      expect(shapeErrors(dir).some((e) => e.includes(problem)), `STATUS.md accepted: ${JSON.stringify(text)}`);
    }
    write(`${task}/STATUS.md`, status("DONE"));
    // A run after the approval has not been read by anybody yet.
    write(`${task}/evidence/RUN-02.md`, record["RUN-01.md"]);
    expect(shapeErrors(dir).some((e) => e.includes("REVIEW-01.md \"Reviewed\" does not name the newest run report (RUN-02)")), "an approval of an older run not caught");
    write(`${task}/reviews/REVIEW-02.md`, record["REVIEW-01.md"].replace("RUN-01", "RUN-2"));
    expect(shapeErrors(dir).length === 0, "an approval of the newest run rejected");
    rmSync(join(dir, task, "evidence/RUN-02.md"));
    rmSync(join(dir, task, "reviews/REVIEW-02.md"));
    for (const verdict of ["CHANGES REQUIRED", "APPROVED | CHANGES REQUIRED"]) {
      write(`${task}/reviews/REVIEW-10.md`, `- **Verdict:** ${verdict}\n`);
      expect(shapeErrors(dir).some((e) => e.includes("REVIEW-10.md the verdict is not APPROVED")), `DONE with the verdict ${verdict} not caught`);
    }
    rmSync(join(dir, task, "reviews/REVIEW-10.md"));
    write(`${HUB}/TASKS.md`, row("DONE").replace("[TASK-001]", "[TASK-999]"));
    expect(shapeErrors(dir).some((e) => e.includes("shows TASK-999")), "wrong number in the index not caught");
    write(`${HUB}/TASKS.md`, row("DONE") + row("READY").split("\n")[2] + "\n");
    expect(shapeErrors(dir).some((e) => e.includes("two rows for")), "second index row not caught");
    mkdirSync(join(dir, HUB, "tasks", "TASK-001-other"));
    expect(shapeErrors(dir).some((e) => e.includes("share the number TASK-001")), "second TASK-001 not caught");
    rmSync(join(dir, HUB, "tasks", "TASK-001-other"), { recursive: true, maxRetries: 5, retryDelay: 100 });
    write(`${task}/STATUS.md`, status("SPECIFIED"));
    expect(shapeErrors(dir).some((e) => e.includes("is not one of")), "unknown state not caught");
    write(`${task}/STATUS.md`, "- **State:** READY\n");
    expect(shapeErrors(dir).some((e) => e.includes('lacks "- **Next action:**"')), "missing STATUS field not caught");
    write(`${HUB}/TASKS.md`, "");
    expect(shapeErrors(dir).some((e) => e.startsWith("TASKS.md has no row")), "missing index row not caught");
    write(`${task}/STATUS.md`, status("READY"));
    write(`${HUB}/TASKS.md`, row("READY"));

    const bad = `${HUB}/tasks/TASK-002-bad`;
    write(`${bad}/STATUS.md`, status("READY"));
    write(`${bad}/worker-instructions.md`, "x\n");
    write(`${bad}/progress.md`, "x\n");
    write(`${bad}/reviews/REVIEW-01.md`, "x\n");
    write(`${bad}/evidence`, "x\n");
    expect(shapeErrors(dir).some((e) => e.includes(`${bad}/evidence must be a directory`)), "file-as-evidence not caught");
    rmSync(join(dir, HUB, "tasks", "TASK-002-bad"), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });

    const badStatus = `${HUB}/tasks/TASK-003-bad`;
    write(`${badStatus}/STATUS.md/inner.md`, "x\n");
    expect(shapeErrors(dir).some((e) => e.includes(`${badStatus}/STATUS.md must be a file`)), "directory STATUS.md not caught");
    rmSync(join(dir, HUB, "tasks", "TASK-003-bad"), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    if (process.platform !== "win32") {
      // Windows cannot create a FIFO in a temp dir; POSIX mkfifo stands in for any non-regular file.
      const fifo = `${HUB}/tasks/TASK-004-fifo`;
      for (const f of ["worker-instructions.md", "progress.md", "reviews/REVIEW-01.md", "evidence/RUN-01.md"]) write(`${fifo}/${f}`, "x\n");
      execFileSync("mkfifo", [join(dir, fifo, "STATUS.md")]);
      expect(shapeErrors(dir).some((e) => e.includes(`${fifo}/STATUS.md must be a file`)), "non-regular STATUS.md not caught");
      rmSync(join(dir, fifo), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
    expect(shapeErrors(dir).length === 0, "valid hub rejected after cleanup");

    const g = (...a) => execFileSync("git", a, { cwd: dir, stdio: "ignore" });
    g("init", "-q"); g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "base");
    const base = git(dir, ["rev-parse", "HEAD"]);
    write("other.txt", "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "noop");
    expect(historyErrors(dir, base).length === 0, "unchanged committed hub flagged (tasks/README.md?)");
    write(`${task}/reviews/REVIEW-01.md`, "changed\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "edit review");
    expect(historyErrors(dir, base).some((e) => e.includes("edited")), "edited review not caught");
    // The same on main after a push of several commits: origin/main is HEAD already, and only HUB_BASE knows where the push started.
    write("other.txt", "y\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "more");
    g("update-ref", "refs/remotes/origin/main", "HEAD");
    write("scripts/check-hub.mjs", readFileSync(fileURLToPath(import.meta.url), "utf8"));
    const pushed = spawnSync(process.execPath, ["scripts/check-hub.mjs"], { cwd: dir, encoding: "utf8", env: { ...process.env, HUB_BASE: base } });
    expect(pushed.status === 1 && /review or run report edited: /.test(pushed.stderr), "review edited in the middle of a push not caught");
    rmSync(join(dir, "scripts"), { recursive: true });
    write(`${task}/evidence/RUN-02.md`, "first\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "add run");
    write(`${task}/evidence/RUN-02.md`, "edited\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "edit run");
    expect(historyErrors(dir, base).some((e) => e.includes("edited after creation")), "branch-added record edited not caught");
    // FR-K1: a record added and then deleted on the same branch must be reported.
    write(`${task}/evidence/RUN-03.md`, "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "add run3");
    rmSync(join(dir, task, "evidence", "RUN-03.md"));
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "delete run3");
    expect(historyErrors(dir, base).some((e) => e.includes("added then deleted")), "add-then-delete record not caught");
    // FR-K2: a side branch edits a base record and restores it; the merge must still be reported.
    write(`${task}/reviews/REVIEW-01.md`, "x\n"); // restore to base content first
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "restore review");
    // REVIEW-01 was already edited+restored on the mainline above, so the probe needs a fresh base —
    // otherwise it passes without ever inspecting the side branch (REVIEW-01 R2).
    const sideBase = git(dir, ["rev-parse", "HEAD"]);
    g("checkout", "-qb", "side");
    write(`${task}/reviews/REVIEW-01.md`, "side edit\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "side edit");
    write(`${task}/reviews/REVIEW-01.md`, "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "side restore");
    g("checkout", "-q", "-");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "--no-ff", "-m", "merge side", "side");
    expect(historyErrors(dir, sideBase).some((e) => e.includes("edited then restored")), "side-branch edit+restore not caught");
    g("branch", "-qD", "side");
    // An ordinary merge takes a record over as it is; an edit hidden in the merge itself is one.
    const cleanBase = git(dir, ["rev-parse", "HEAD"]);
    g("checkout", "-qb", "clean");
    write(`${task}/evidence/RUN-04.md`, "x\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "add run4");
    g("checkout", "-q", "-");
    write("other.txt", "z\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "meanwhile");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "--no-ff", "-m", "merge clean", "clean");
    expect(historyErrors(dir, cleanBase).length === 0, "a record that came with a merge rejected");
    g("reset", "-q", "--hard", "HEAD~1");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "--no-ff", "--no-commit", "clean");
    write(`${task}/evidence/RUN-04.md`, "edited in the merge\n");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "merge clean");
    expect(historyErrors(dir, cleanBase).some((e) => e.includes("edited after creation")), "a record edited in a merge not caught");
    g("branch", "-qD", "clean");
    rmSync(join(dir, HUB, "tasks"), { recursive: true });
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "delete task");
    expect(historyErrors(dir, base).some((e) => e.startsWith("task folder deleted")), "deleted task not caught");

    // A task finished before the gate read what records say: nobody may edit those, so it stays as it is until somebody works on it again.
    const older = join(dir, "older");
    const g3 = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd: older, stdio: "ignore" });
    const olderTask = `older/${task}`;
    for (const [file, text] of [["STATUS.md", status("DONE")], ["progress.md", "done\n"], ["worker-instructions.md", "x\n"], ["reviews/REVIEW-01.md", "Fine.\n"], ["evidence/notes.md", "x\n"]]) write(`${olderTask}/${file}`, text);
    write(`older/${HUB}/TASKS.md`, row("DONE"));
    g3("init", "-q"); g3("add", "-A"); g3("commit", "-qm", "before");
    const before = git(older, ["rev-parse", "HEAD"]);
    write(`${olderTask}/STATUS.md`, status("DONE").replace("Updated:** x", "Updated:** later"));
    g3("commit", "-qam", "a word in the status");
    const about = () => { const named = new Set(); return [shapeErrors(older, settledTasks(older, before), named).filter((e) => e.includes(" is DONE")).length, named.size].join(); };
    expect(about() === "0,1", "a task finished earlier judged again, or not named");
    expect(shapeErrors(older).some((e) => e.includes("is DONE without evidence/RUN")), "a task without a base not judged");
    write(`${olderTask}/reviews/REVIEW-02.md`, "Fine too.\n");
    expect(/^[1-9]\d*,0$/.test(about()), "a finished task with a new record not judged");
    rmSync(join(older, task, "reviews/REVIEW-02.md"));
    write(`${olderTask}/STATUS.md`, status("REVIEW"));
    g3("commit", "-qam", "open again");
    write(`${olderTask}/STATUS.md`, status("DONE"));
    expect(settledTasks(older, git(older, ["rev-parse", "HEAD"])).size === 1 && settledTasks(older, before).size === 1, "an unchanged task not settled");
    g3("commit", "-qam", "done again");
    expect(settledTasks(older, git(older, ["rev-parse", "HEAD~1"])).size === 0, "a task finished by this change counted as settled");
    rmSync(older, { recursive: true, maxRetries: 5, retryDelay: 100 });

    const fresh = join(dir, "fresh");
    write("fresh/README.md", "x\n");
    const g2 = (...a) => execFileSync("git", a, { cwd: fresh, stdio: "ignore" });
    g2("init", "-q"); g2("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g2("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "init");
    expect(historyErrors(fresh, "origin/main").length === 0, "fresh repo without base rejected");
    write("fresh/engineering-execution-hub/tasks/TASK-001-x/STATUS.md", "x\n");
    g2("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
    g2("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "task");
    expect(historyErrors(fresh, "origin/main").some((e) => e.includes("cannot resolve")), "tasks without a base not caught");
    // The first push of all: every commit is new, however many there are, and a record lost among them is found.
    const nowhere = "0".repeat(40);
    expect(historyErrors(fresh, nowhere).length === 0, "a clean first push rejected");
    for (const [message, change] of [["add", () => write("fresh/engineering-execution-hub/tasks/TASK-001-x/evidence/RUN-01.md", "x\n")], ["delete", () => rmSync(join(fresh, "engineering-execution-hub/tasks/TASK-001-x/evidence/RUN-01.md"))], ["more", () => write("fresh/README.md", "y\n")]]) {
      change();
      g2("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A");
      g2("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", message);
    }
    g2("update-ref", "refs/remotes/origin/main", "HEAD");
    expect(historyErrors(fresh, nowhere).some((e) => e.includes("added then deleted")), "a record lost in the first push not caught");
    // What git says about a long history is longer than Node reads by default; cut off, it would look like no change at all.
    const longPath = (i) => `${HUB}/tasks/TASK-001-x/evidence/${"long-".repeat(30)}${i}.md`;
    const commit = "commit refs/heads/long\ncommitter t <t@example.com> 0 +0000\ndata 1\nx\n";
    execFileSync("git", ["fast-import", "--quiet"], { cwd: fresh, input: `${commit}${Array.from({ length: 5000 }, (_, i) => `M 100644 inline ${longPath(i)}\ndata 1\nx\n`).join("")}\n${commit}D ${longPath(7)}\n` });
    g2("symbolic-ref", "HEAD", "refs/heads/long");
    expect(historyErrors(fresh, nowhere).join() === `review or run report added then deleted on this branch: ${longPath(7)}`, "a record lost in a long history not caught");
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
  console.log("check-hub: self-test ok");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.length > 2 && process.argv.slice(2).join() !== "--self-test") { console.error("usage: check-hub.mjs [--self-test]"); process.exit(2); }
  if (process.argv.includes("--self-test")) { selfTest(); process.exit(0); }
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const baseRef = process.env.HUB_BASE || "origin/main";
  const older = new Set();
  const errors = [...shapeErrors(root, settledTasks(root, baseRef), older), ...historyErrors(root, baseRef)];
  if (errors.length) { for (const e of errors) console.error(`check-hub: ${e}`); process.exit(1); }
  console.log(`check-hub: ok${older.size ? ` (finished earlier, with less evidence than a task needs today: ${[...older].map((name) => name.slice(0, 8)).join(", ")})` : ""}`);
}
