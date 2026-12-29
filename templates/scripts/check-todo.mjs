#!/usr/bin/env node
/**
 * Reads docs/TODO.md, the agent's list of everything this product needs, and says where the work stands.
 *
 *   node scripts/check-todo.mjs          what is done, the step to do now and what to read for it; fails when the list cannot be trusted
 *   node scripts/check-todo.mjs --done   the same with every finished step, and fails as long as anything is open: the only answer to "are we finished?"
 *
 * It checks the form: a proof stands behind every finished step, no step disappeared, and no actor or feature is missing.
 * Whether a proof proves its step is for the person who reviews the change.
 * The list is compared with the one where the change started: $TODO_BASE, which CI sets for a pull request or a push (zeros: the first push of all),
 * else where this branch left the default branch of origin, else the list before its last change. Set $TODO_BASE yourself on a branch that left another one.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ENTRY, STRUCK, entryState, isPatternList, isProof, progressOf, visible } from "./product-state.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TODO = "docs/TODO.md";
const args = process.argv.slice(2);
if (args.length > 1 || (args[0] && args[0] !== "--done")) {
  console.error("usage: check-todo.mjs [--done]");
  process.exit(2);
}
const read = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : "");

const STATE = { "⬜": "open", "✅": "done", "⏳": "waiting", "➖": "unneeded" };
const PLAN = ["Requirements", "Law and markets", "Security and privacy", "Architecture and plan"];
const PARTS = [...PLAN, "Launch", "After launch"];
const NEEDS = { done: "proof", waiting: "waits for", unneeded: "not needed" };
/** The words of a step that delivers a feature; one that only reviews or designs it delivers nothing. */
const BUILT = "built, tested and reviewed";
const isActor = (title) => /^Actor: /i.test(title);

/** The parts of the list with their steps; `lost` are the lines of a part that look like a step and are none. */
function partsOf(text) {
  return visible(text).split(/^(?=## )/m).flatMap((section) => {
    const [, number, title] = section.match(/^## (\d+)\. (.+?)\s*$/m) ?? [];
    if (!number) return [];
    const lines = section.split("\n").slice(1).filter((l) => l.trim());
    const steps = lines.flatMap((line) => {
      const [, step, mark, rest] = line.match(/^ {0,3}(\d+)\. (⬜|✅|⏳|➖)\uFE0F? +(\S.*)$/u) ?? [];
      if (!step) return [];
      const [what, ...labels] = rest.trim().split(/\s+[—–-]+\s+(?=(?:read|proof|waits for|not needed):)/i);
      const said = Object.fromEntries(labels.map((l) => [l.slice(0, l.indexOf(":")).toLowerCase(), l.slice(l.indexOf(":") + 1).trim()]));
      return [{ id: `${number}.${step}`, step: Number(step), state: STATE[mark], what, said, line }];
    });
    const lost = lines.filter((l) => !steps.some((s) => s.line === l) && /^\s*(?:[-*+]|\d+[.)])\s|[⬜✅⏳➖☐☑✔]/u.test(l));
    return [{ number: Number(number), title, steps, lost }];
  });
}

/** What makes the list say less than the truth. */
function problemsOf(parts, milestones) {
  const problems = [];
  const say = (text) => problems.push(text);
  const titled = (name) => parts.some((p) => p.title.toLowerCase() === name.toLowerCase());
  for (const name of PARTS) if (!titled(name)) say(`the part "${name}" is missing; a part this product does not need stays, with one step marked ➖ and the reason`);
  parts.forEach((p, i) => {
    if (p.number !== i + 1) say(`part "${p.title}" has the number ${p.number}, and ${i + 1} is due: parts are never deleted or renumbered`);
    if (!p.steps.length) say(`part ${p.number}. ${p.title} has no step`);
    for (const line of p.lost) say(`part ${p.number}: "${line.trim().slice(0, 80)}" is no step. Write "1. ⬜ <result> — read: <paths>", without indentation`);
    let open;
    p.steps.forEach((s, n) => {
      if (s.step !== n + 1) say(`${s.id} stands where ${p.number}.${n + 1} is due: steps are never deleted or renumbered; one that is not needed is marked ➖ with the reason`);
      if (s.line.replace(STRUCK, "") !== s.line) say(`${s.id} is struck through; mark it ➖ with the reason instead`);
      const label = NEEDS[s.state];
      if (label && !s.said[label]) say(`${s.id} needs "— ${label}: …" behind it`);
      else if (s.state === "done" && !isProof(s.said.proof)) say(`${s.id} is ticked without a proof that counts. Write the proof alone behind "proof:": a link that opens and is named after what it opens ([PR 12](https://…)), a number such as #12 or v1.0.0, the path of a file in this repository, or the date of an approval (2026-01-31). Nothing to show yet? Then it is ⬜`);
      if (s.state !== "unneeded" && s.state !== "done") {
        const paths = [...(s.said.read ?? "").matchAll(/`([^`]+)`/g)].map(([, p]) => p);
        if (!paths.length && !/official sources/i.test(s.said.read ?? "")) say(`${s.id} names nothing to read. Ask the router (node software-factory-all-in-one/bin/cli.mjs route '<the step>') and write "— read: \`<path>\`", or "— read: official sources" when the factory has no guide`);
        for (const p of paths) if (!statSync(join(root, p), { throwIfNoEntry: false })?.isFile()) say(`${s.id} sends the reader to ${p}, which is not there`);
      }
      if (s.state === "open") open ??= s;
      if (s.state === "done" && open) say(`${s.id} is done before ${open.id}. Finish ${open.id} first, or mark it ⏳ with what it waits for`);
    });
  });
  // The other documents say how long the list must be at least: an actor or a feature that it forgets is never built.
  for (const { actor } of milestones) if (actor && !titled(`Actor: ${actor}`)) say(`docs/DELIVERY.md § 5 has the actor "${actor}", and the list has no part "Actor: ${actor}"`);
  const built = parts.filter((p) => isActor(p.title)).flatMap((p) => p.steps).filter((s) => s.state !== "unneeded").map((s) => s.what).filter((what) => what.includes(BUILT));
  for (const [, id, title] of visible(read("docs/PRD.md")).matchAll(/^ {0,3}#{2,6}[ \t]+[[*_`]*(F-\d+)(?![\p{L}\d])[*_`]*(.*)$/gmu)) {
    if (!/^\W*\{\{FEATURE\}\}\W*$/.test(title) && !built.some((what) => new RegExp(String.raw`(?<![\p{L}\d])${id}(?![\p{L}\d])`, "u").test(what))) say(`docs/PRD.md has the feature ${id}${title}, and no step of an actor delivers it. Write "⬜ ${id} <name>: ${BUILT}" into the part of its actor. A feature that the owner dropped leaves the PRD (docs/SCOPE_REJECTIONS.md keeps the reason)`);
  }
  return problems;
}

/** The list as it was where this change started, and after each commit since; the oldest comes first. */
function earlierLists() {
  const git = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8" });
  const listsAt = (all) => all.map((c) => git("show", `${c}:./${TODO}`)).filter((r) => r.status === 0 && !isPatternList(r.stdout)).map((r) => partsOf(r.stdout));
  const commitOf = (name) => git("rev-parse", "--verify", "-q", `${name}^{commit}`).stdout.trim();
  const [head, left] = [commitOf("HEAD"), git("merge-base", "HEAD", "origin/HEAD").stdout.trim() || git("merge-base", "HEAD", "origin/main").stdout.trim()];
  const start = process.env.TODO_BASE?.trim() || (left !== head && left);
  const first = /^0+$/.test(start || "");
  const last = git("log", "-1", "--format=%H", "--", TODO).stdout.trim();
  // A shallow copy ends somewhere, and what was lost before that place cannot be seen in it.
  const cut = first || (start ? commitOf(start) && !git("merge-base", start, "HEAD").stdout.trim() : last && !commitOf(`${last}~1`));
  if (cut && git("rev-parse", "--is-shallow-repository").stdout.trim() === "true") return { problem: "this checkout has only a part of the history, so nobody can tell whether a step was lost. Fetch the rest (git fetch --unshallow)", lists: [] };
  let commits;
  if (start) {
    if (!first && !commitOf(start)) return { problem: `the commit ${start}, where this change started, is not in this checkout, so nobody can tell whether a step was lost. Fetch the whole history (fetch-depth: 0)`, lists: [] };
    const since = git("log", "--reverse", "--format=%H", first ? "HEAD" : `${start}..HEAD`, "--", TODO).stdout.split("\n").filter(Boolean);
    commits = [...(first ? [] : [start]), ...since];
  } else commits = [`${last}~1`];
  const [saved] = git("diff", "--quiet", "HEAD", "--", TODO).status === 1 ? listsAt(["HEAD"]) : [];
  return { lists: listsAt(commits), saved, alone: !start };
}

/** Taking a step out, or giving its number to an easier one, is the quick way to the end of the list. */
function lostSteps(parts) {
  const { problem, lists, saved, alone } = earlierLists();
  if (problem) return [problem];
  const earlier = [...lists, ...(saved ? [saved] : [])];
  const problems = new Set();
  for (const was of earlier.flat()) {
    const now = parts.find((p) => p.number === was.number);
    if (now && now.title !== was.title && !(isActor(now.title) && isActor(was.title))) problems.add(`part ${was.number} was "${was.title}" and is "${now.title}" now. A number keeps its part; a new actor goes to the end of the list`);
    else if ((now?.steps.length ?? 0) < was.steps.length) problems.add(`part "${was.title}" had ${was.steps.length} steps and has ${now?.steps.length ?? 0} now. Put them back; a step that is not needed is marked ➖ with the reason`);
  }
  const isClosed = (s) => s.state === "done" || s.state === "unneeded";
  const stepIn = (list, id) => list?.flatMap((p) => p.steps).find((s) => s.id === id);
  for (const s of parts.flatMap((p) => p.steps).filter(isClosed)) {
    // A squash merge leaves only the start and the end of a change, so commits between them excuse nothing.
    // Without a remote every commit is a change of its own: words that were committed while the step was open are its words.
    const last = stepIn(saved, s.id);
    const first = alone && last && !isClosed(last) ? last : earlier.map((list) => stepIn(list, s.id)).find(Boolean);
    if (first && first.what !== s.what) problems.add(`${s.id} was "${first.what}" and is closed as "${s.what}". A step is closed with the words it had when this change started. Put them back; other work gets a number of its own at the end of the part`);
  }
  return [...problems];
}

/** The order of the work, whatever the numbers: an actor of the first release comes before the launch, also when it was added later. */
function inOrder(parts, milestones) {
  const production = milestones.findIndex((m) => /^production live$/i.test(m.name));
  const turn = ({ title }) => {
    const fixed = PARTS.findIndex((name) => name.toLowerCase() === title.toLowerCase());
    if (fixed >= 0) return fixed < PLAN.length ? fixed : 2000 + fixed;
    const row = milestones.findIndex((m) => m.actor && `actor: ${m.actor}`.toLowerCase() === title.toLowerCase());
    return row > production ? 3000 + row : 1000 + Math.max(row, 0);
  };
  return parts.toSorted((a, b) => turn(a) - turn(b) || a.number - b.number);
}

const text = read(TODO);
if (!text) {
  console.error(`check-todo: ${TODO} is missing. Copy it from software-factory-all-in-one/templates/docs/TODO.md and write this product's list`);
  process.exit(1);
}
const { problem: tableProblem, milestones } = progressOf(read("docs/DELIVERY.md"));
const parts = partsOf(text);
const pattern = isPatternList(text);
const problems = [...(tableProblem ? [`docs/DELIVERY.md ${tableProblem}`] : []), ...problemsOf(parts, milestones), ...lostSteps(parts)];
// The list comes first: planning without it is how a later session ends up not knowing what is left.
const requirements = read("requirements.md");
if (pattern && requirements && !/\{\{[A-Z][A-Z0-9_]*\}\}/.test(visible(requirements))) problems.push("requirements.md is written, and this list is still the pattern. Write this product's own steps now, as the head of docs/TODO.md says");
const entry = entryState();
const steps = inOrder(parts, milestones).flatMap((p) => p.steps);
const [open, waiting, done, unneeded] = ["open", "waiting", "done", "unneeded"].map((state) => steps.filter((s) => s.state === state));
const missed = milestones.filter((m) => !m.reached);
const finished = !problems.length && !open.length && !waiting.length && !pattern && !missed.length && entry?.reconciled !== false;

console.log(`check-todo: ${done.length} of ${steps.length - unneeded.length} steps done${waiting.length ? `, ${waiting.length} waiting` : ""}${unneeded.length ? `, ${unneeded.length} not needed` : ""}; ${milestones.length - missed.length} of ${milestones.length} milestones reached`);
for (const p of parts) {
  const needed = p.steps.filter((s) => s.state !== "unneeded");
  console.log(`  ${p.number}. ${p.title}: ${needed.length ? `${needed.filter((s) => s.state === "done").length}/${needed.length}` : "not needed"}`);
}
const shown = args[0] === "--done" ? done : done.slice(-3);
if (shown.length < done.length) console.log(`  done before: ${done.length - shown.length} steps (--done names them all)`);
for (const s of shown) console.log(`  done: ${s.id} ${s.what} (${s.said.proof ?? "no proof"})`);
if (finished) console.log("FINISHED: every step and every milestone has its proof. Say so once somebody who did not do the work has read the proofs.");
else {
  console.log("NOT FINISHED. Do not tell anybody that the product is done.");
  const first = [];
  if (pattern) first.push("this list is still the pattern, with names in double braces. Write this product's own steps first, as the head of docs/TODO.md says");
  if (entry?.changed) first.push(`${ENTRY} has changed. Bring requirements.md, docs/PRD.md and this list up to date with it, then write into requirements.md, in place of the old line: ${entry.mark}`);
  for (const f of first) console.log(`  now: ${f}`);
  open.slice(0, 4).forEach((s, i) => {
    console.log(`  ${i || first.length ? "then" : "now"}: ${s.id} ${s.what}`);
    if (!i && s.said.read) console.log(`       read first: ${s.said.read}`);
  });
  for (const s of waiting) console.log(`  waiting: ${s.id} ${s.what} (for ${s.said["waits for"] ?? "?"})`);
  if (!open.length && !waiting.length && !first.length) {
    if (missed.length) console.log(`  now: every step is ticked, and docs/DELIVERY.md § 5 still has milestones that are not reached: ${missed.map((m) => m.name).join(", ")}. Reach them, or add the steps that are missing here`);
    else if (entry?.reconciled === false) console.log(`  now: compare the finished product with ${ENTRY}, sentence by sentence. Add a step for what is missing; when nothing is, write into requirements.md: ${entry.mark}`);
  }
}
for (const problem of problems) console.error(`check-todo: ${/^(?:docs\/|requirements)/.test(problem) ? "" : `${TODO}: `}${problem}`);
process.exit(problems.length || (args[0] === "--done" && !finished) ? 1 : 0);
