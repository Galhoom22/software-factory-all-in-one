#!/usr/bin/env node
/**
 * Finds documents that no longer say the truth, before an agent decides something because of them.
 *
 * Usage: node scripts/check-current.mjs     in the planning repository and in every repository that holds code
 *
 * The code says what happens, the documents say what was decided and why. Neither replaces the other, so they change together:
 *   1. A document names or links a file or folder that this repository once had and no longer has.
 *   2. A document names something (function, route, setting, command) that this change took out of the code altogether.
 *   3. A document leans on a decision that a later one superseded, without naming the later one.
 *   4. A decision that is newly accepted does not say which documents it changes ("- **Changes:** docs/PRD.md, docs/SRS.md", or "none, because …"), or one of them was left as it was.
 *   5. A document that says what it describes (<!-- true of: src/billing, docs/PRICING.md; checked 2026-12-30 -->) was not checked again after a change there. The mark itself has to change.
 *   6. A document uses a word that an accepted decision retired ("- **Retires:** OldProvider, the daily digest"). A later decision allows it again with "- **Brings back:** OldProvider".
 * Warning only: <!-- check again by 2027-06-30: prices --> has passed. Facts from outside age without any change here.
 *
 * What tells history is left alone: decision logs, changelogs, mistake records, reviews, evidence, the to-do list, a file with a date in its name, a document that begins with
 * <!-- history -->, a line with the same mark, a dated row of a ledger, and a line that says so itself ("removed", "formerly", "superseded", …). For a retired word the sentence itself has to say it.
 * It finds names and dates. Whether a sentence is still right, only somebody who reads it can say.
 * The change starts at $CHANGE_BASE, which CI sets, else where this branch left the default branch of origin, else (no origin) one commit back.
 * Exit 0 = nothing found, 1 = found, 2 = it cannot tell.
 */
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cannotTell = (why) => {
  console.error(`check-current: ${why}`);
  process.exit(2);
};
const run = (args) => {
  const r = spawnSync("git", ["-c", "core.quotepath=false", ...args], { cwd: root, encoding: "utf8", maxBuffer: 1 << 29 });
  if (r.error) cannotTell(`git ${args[0]} did not finish: ${r.error.message}`);
  return r;
};
/** For a question whose answer may be "no such thing": then "". */
const probe = (...args) => {
  const r = run(args);
  return r.status === 0 ? r.stdout.trim() : "";
};
/** For everything else: a failure is never read as "nothing found". */
const git = (...args) => {
  const r = run(args);
  if (r.status !== 0) cannotTell(`git ${args[0]} failed: ${r.stderr.trim().split("\n")[0]}`);
  return r.stdout;
};
const lines = (text) => text.split(/\r?\n/).filter(Boolean);
const names = (...args) => git(...args).split("\0").filter(Boolean);

const [inside, shallow] = lines(probe("rev-parse", "--is-inside-work-tree", "--is-shallow-repository"));
if (inside !== "true") cannotTell("this is not a git repository");
if (!probe("rev-parse", "--verify", "-q", "HEAD")) {
  console.log("check-current: nothing to compare before the first commit");
  process.exit(0);
}
if (shallow === "true") cannotTell("this checkout has only a part of the history. Fetch all of it (actions/checkout: fetch-depth: 0)");

const KIT = "software-factory-all-in-one/";
const HISTORY = /(?:^|\/)(?:DECISIONS|CHANGELOG|HISTORY|TODO|DESIGN-ERRORS)\.md$|(?:^|\/)(?:decision-logs|learning-from-mistakes|reviews|evidence|runs|archive)\/|[-_]\d{4}-\d\d-\d\d[^/]*$/i;
const MARKED = /<!--\s*history\b|^\s*[|*-]\s*\d{4}-\d\d-\d\d\b/i;
const GONE = /\b(?:removed?|deleted?|dropped|replaced?|renamed|former(?:ly)?|used to|supersede[sd]?|retired?|no longer|gone|historical|before [A-Z]{1,5}-\d+)\b/i;
const TOLD_AS_HISTORY = new RegExp(`${MARKED.source}|${GONE.source}|\\b(?:until|history|was|were)\\b`, "i");

const kindOf = (f) => {
  try {
    return lstatSync(join(root, f));
  } catch {
    return undefined;
  }
};
const files = [...new Set(names("ls-files", "-z", "--cached", "--others", "--exclude-standard"))].filter((f) => !f.startsWith(KIT) && kindOf(f));
const read = (f) => readFileSync(join(root, f), "utf8");
// A link to another place and a submodule are not documents of this repository.
const docs = files.filter((f) => /\.mdc?$/i.test(f) && !HISTORY.test(f) && kindOf(f).isFile()).map((name) => ({ name, text: read(name) })).filter((d) => !/^\s*<!--\s*history\b/i.test(d.text));

const commitOf = (name) => probe("rev-parse", "--verify", "-q", `${name}^{commit}`);
const asked = process.env.CHANGE_BASE?.trim();
const first = /^0+$/.test(asked ?? "");
if (asked && !first && !commitOf(asked)) cannotTell(`the commit ${asked}, where this change started, is not in this checkout`);

const problems = [];
const say = (doc, at, text) => problems.push(`${doc}${at ? `:${at}` : ""} ${text}`);

const MD_LINK = /\]\(\s*(?:<([^<>]+)>|([^\s()]+))/g;
const EXT = /\.[\p{L}\p{N}]{1,5}$/u;
const PLAIN_FILE = /[\p{L}\p{N}_@.][\p{L}\p{N}_@./-]*\.[\p{L}\p{N}]{1,5}(?![\p{L}\p{N}_])/gu;
const MARK_RE = /<!--\s*true of:([^;>]+)(?:;([^>]*))?-->/gi;
const escapes = (p) => p === ".." || p.startsWith("../");
const norm = (s) => s?.replace(/\r\n/g, "\n").trim();

/** Each line with its number, and whether it stands in a block of code. */
function* linesOf(text) {
  let fence = "";
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    const info = mark ? line.slice(line.indexOf(mark) + mark.length) : "";
    if (mark && (fence ? mark.startsWith(fence) : mark[0] !== "`" || !info.includes("`"))) fence = fence ? "" : mark;
    else yield { at: i + 1, line, code: Boolean(fence) };
  }
}
/** Names in a piece of code: whole runs of the letters that a name can have, without the punctuation around them. */
const wordsIn = (code) =>
  (code.match(/[\p{L}\p{N}_@$./:{}[\]-]{3,}/gu) ?? []).flatMap((run) => {
    let from = 0;
    let to = run.length;
    while (from < to && !/[\p{L}\p{N}_@$/]/u.test(run[from]) && !run.startsWith("./", from) && !run.startsWith("../", from)) from++;
    while (to > from && !/[\p{L}\p{N}_}\]/]/u.test(run[to - 1])) to--;
    const word = run.slice(from, to).replace(/^\.\//, "").replace(/:\d+$/, "");
    return word.length > 2 && word.length <= 300 ? [word] : [];
  });
const decoded = (target) => {
  try {
    return decodeURIComponent(target);
  } catch {
    return target;
  }
};
const linksIn = (text) =>
  [...text.replace(/`[^`]*`/g, "").matchAll(MD_LINK)]
    .map((m) => decoded((m[1] ?? m[2]).replace(/[?#].*$/, "")))
    .filter((target) => target && !/^[a-z][a-z\d+.-]*:|^\/\//i.test(target))
    .map((target) => target.replace(/^\.\//, ""));
const bodyOf = (text) => [...linesOf(text)].filter((l) => !l.code).map((l) => l.line.replace(/`[^`]*`/g, "")).join("\n");
const marksOf = (body) => [...body.matchAll(MARK_RE)].map((m) => ({ watched: m[1].split(",").map((f) => f.trim()).filter(Boolean), rest: m[2] ?? "", raw: m[0] }));
/** Every name that a document shows as code, and every file that it links to. */
function* namesIn({ text }) {
  for (const { at, line, code } of linesOf(text)) {
    if (!code && TOLD_AS_HISTORY.test(line.replace(/`[^`]*`/g, "").replace(/\]\([^)]*\)/g, "]"))) continue;
    const spans = code ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    for (const span of spans) {
      const path = !code && /\s/.test(span) && /^[^<>|*"']+\.[\p{L}\p{N}]{1,5}$/u.test(span) ? [span] : []; // `docs/setup guide.md`
      for (const word of [...path, ...wordsIn(span)]) yield { at, line, word };
    }
    if (code) continue;
    for (const target of linksIn(line)) yield { at, line, word: target, link: true };
  }
}
const mentions = docs.flatMap((d) => [...namesIn(d)].map((m) => ({ doc: d.name, ...m })));

// 1. Files and folders that were here once.
const present = new Set(files);
const foldersOf = (f) => f.split("/").slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join("/"));
for (const f of files) for (const folder of foldersOf(f)) present.add(folder);
const movedTo = new Map();
const left = (records) => {
  for (let i = 0; i < records.length; ) {
    const kind = records[i++].trim();
    const from = records[i++];
    const to = kind.startsWith("R") ? records[i++] : "";
    if (from.startsWith(KIT)) continue;
    for (const gone of [from, ...foldersOf(from)]) if (!present.has(gone) && !movedTo.has(gone)) movedTo.set(gone, gone === from ? to : "");
  }
};
const pathMentions = mentions.filter(({ word, link }) => link || /\/./.test(word) || EXT.test(word));
if (pathMentions.length) {
  left(names("diff", "-z", "-M", "--diff-filter=DR", "--name-status", "HEAD")); // not committed yet
  left(names("log", "-z", "-M", "--diff-filter=DR", "--name-status", "--format=").filter((r) => r.trim()));
}
const seen = new Set();
const once = (key) => !seen.has(key) && seen.add(key);
for (const { doc, at, line, word, link } of pathMentions) {
  const name = word.replace(/\/$/, "");
  const near = posix.normalize(name.startsWith("/") ? name.slice(1) : posix.join(posix.dirname(doc), name));
  if (present.has(near) || (!near.startsWith("..") && existsSync(join(root, near)))) continue;
  if (!link && (present.has(name) || (!name.startsWith("..") && existsSync(join(root, name))))) continue;
  const gone = [near, link ? "" : name].find((n) => n && movedTo.has(n));
  const now = gone && movedTo.get(gone);
  if (now && !link && line.includes(posix.basename(now)) && posix.basename(now) !== posix.basename(gone)) continue; // it knows the new name
  if (gone && once(`${doc}\0${gone}`)) say(doc, at, `${link ? "links to" : "names"} \`${gone}\`, which is not here any more${present.has(now) ? `; it became \`${now}\`` : ""}`);
}

// 2. Names that this change took out of the code. A plain word such as `status` and a ticket key say too little to be judged.
const isName = (w) => !/^[A-Z]+-\d+$|^[A-Z][a-z]+\/[A-Z]/.test(w) && (/[/_.:\d{}-]|\p{Ll}\p{Lu}/u.test(w) || /^[A-Z]{4,}$/.test(w));
const spoken = new Map();
for (const m of mentions) {
  if (m.link || !isName(m.word)) continue;
  if (spoken.has(m.word)) spoken.get(m.word).push(m);
  else spoken.set(m.word, [m]);
}
const LOGS = ["docs/DECISIONS.md", "DECISIONS.md"];
const LOG = LOGS.find((f) => files.includes(f) && kindOf(f).isFile());
let base = "";
if (LOG || spoken.size) {
  const upstream = ["origin/HEAD", "origin/main", "origin/master"].find(commitOf);
  base = (first ? "" : asked ? probe("merge-base", asked, "HEAD") || commitOf(asked) : upstream ? probe("merge-base", "HEAD", upstream) || commitOf("HEAD") : commitOf("HEAD^"))
    || git("hash-object", "-t", "tree", "--stdin").trim();
}
const CODE = [":(exclude)*.md", ":(exclude)*.mdc", `:(exclude)${KIT}`];
const diff = spoken.size ? lines(git("diff", "-U0", "--no-color", "--no-ext-diff", base, "--", ".", ...CODE)) : [];
const wordsOf = (mark) => new Set(diff.filter((l) => l.startsWith(mark) && !l.startsWith(mark.repeat(3))).flatMap((l) => wordsIn(l.slice(1))));
const added = wordsOf("+");
const edge = (w) => new RegExp(`(?<![\\p{L}\\p{N}_$])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}_$])`, "u");
const gone = [...wordsOf("-")].filter((w) => spoken.has(w) && !added.has(w) && !present.has(w));
const alive = new Set();
for (let i = 0; i < gone.length; ) {
  const chunk = [];
  for (let size = 0; i < gone.length && (size < 20_000 || !chunk.length); i++) {
    chunk.push(gone[i]);
    size += gone[i].length + 4;
  }
  const args = ["grep", "-hIF", "--untracked", ...chunk.flatMap((w) => ["-e", w]), "--", ".", ...CODE];
  let pending = chunk.map((w) => [w, edge(w)]);
  for (const l of lines(probe(...args))) {
    for (const [w, re] of pending) if (re.test(l)) alive.add(w);
    pending = pending.filter(([w]) => !alive.has(w));
    if (!pending.length) break;
  }
}
for (const word of gone) {
  if (alive.has(word)) continue;
  for (const { doc, at } of spoken.get(word)) if (once(`${doc}\0${word}`)) say(doc, at, `names \`${word}\`, which this change took out of the code`);
}

// 3, 4 and 6. Decisions.
if (LOG) {
  const now = read(LOG);
  const entriesOf = (text) => {
    const out = new Map();
    for (const m of text.matchAll(/^(#{2,4}) (?:\[)?([A-Z]{1,5}-\d+)\b/gm)) {
      const from = m.index + m[0].length;
      const end = text.slice(from).search(new RegExp(`^(?:#{1,${m[1].length}} |#{2,4} (?:\\[)?[A-Z]{1,5}-\\d+\\b)`, "m"));
      out.set(m[2], text.slice(m.index, end < 0 ? text.length : from + end));
    }
    return out;
  };
  const field = (part, name) => part?.match(new RegExp(`^[-*\\s]*\\*\\*${name}:?\\*\\*:?[ \\t]*(.*)$`, "m"))?.[1].trim();
  const isSep = (row) => /^\s*\|[\s:|-]+\|?\s*$/.test(row);
  const cellsOf = (row) => row.replace(/^\s*\||\|\s*$/g, "").split("|").map((c) => c.trim());
  const statusesOf = (text) => {
    const out = new Map();
    const rows = lines(text);
    let statusCol = -1;
    for (const [i, row] of rows.entries()) {
      if (!/^\s*\|/.test(row)) {
        statusCol = -1;
        continue;
      }
      if (isSep(row)) continue;
      const cells = cellsOf(row);
      const [, id] = cells[0]?.match(/^\[?([A-Z]{1,5}-\d+)\b/) ?? [];
      if (id) out.set(id, statusCol >= 0 ? cells[statusCol] ?? "" : cells.at(-1) ?? "");
      else if (isSep(rows[i + 1] ?? "")) statusCol = cells.findIndex((c) => /^status$/i.test(c));
    }
    return out;
  };
  const accepted = (part, indexed) => /^[\s*_~]*(?:accepted\b|$)/i.test(field(part, "Status") ?? indexed ?? "");
  const entries = entriesOf(now);
  const statuses = statusesOf(now);
  const successor = new Map();
  const isOver = /^[\s*_~]*superseded by\b[^|\n]*?\b([A-Z]{1,5}-\d+)\b/i; // "Accepted; point 2 superseded by …" still holds
  for (const [id, status] of statuses) {
    if (isOver.test(status)) successor.set(id, status.match(isOver)[1]);
  }
  for (const [id, part] of entries) {
    const status = field(part, "Status") ?? "";
    if (isOver.test(status)) successor.set(id, status.match(isOver)[1]);
  }
  for (const { name, text } of docs) {
    for (const [i, line] of text.split(/\r?\n/).entries()) {
      if (TOLD_AS_HISTORY.test(line)) continue;
      for (const [id] of line.matchAll(/\b[A-Z]{1,5}-\d+\b/g)) {
        const next = successor.get(id);
        if (next && !new RegExp(`\\b${next}\\b`).test(line) && once(`${name}\0${i}\0${id}`)) say(name, i + 1, `leans on ${id}, which ${next} superseded: say what holds now`);
      }
    }
  }

  // A retired word stays retired when its decision is superseded, until a later one brings it back.
  const listed = (part, name) => (field(part, name) ?? "").split(",").map((w) => w.replace(/[`*]|\.\s*$/g, "").trim()).filter((w) => w.length > 2 && !w.includes("{{"));
  const number = (id) => Number(id.split("-")[1]);
  const inForce = [...entries].filter(([id, part]) => successor.has(id) || accepted(part, statuses.get(id)));
  const back = inForce.flatMap(([id, part]) => listed(part, "Brings back").map((word) => ({ id, word })));
  const retired = inForce.flatMap(([id, part]) => listed(part, "Retires").map((word) => ({ id, word, sign: edge(word) }))).filter(({ id, word }) => !back.some((b) => b.word === word && number(b.id) > number(id)));
  for (const { name, text } of retired.length ? docs : []) {
    if (/(?:^|\/)tasks\/TASK-/.test(name)) continue; // the record of one task, written for its day
    for (const [i, line] of text.split(/\r?\n/).entries()) {
      if (MARKED.test(line)) continue;
      const sentences = line.split(/(?<=[.!?;])\s+|\|/).filter((s) => !GONE.test(s));
      for (const { id, word, sign } of retired) if (sentences.some((s) => sign.test(s))) say(name, i + 1, `still says "${word}", which ${id} retired`);
    }
  }

  // A first push brings the whole history along: only its last commit can hold a decision that is new.
  const earlier = (first && commitOf("HEAD^")) || base;
  const before = LOGS.map((f) => probe("show", `${earlier}:./${f}`)).find(Boolean) ?? "";
  const old = entriesOf(before);
  const oldStatuses = statusesOf(before);
  const starter = `${KIT}templates/docs/DECISIONS.md`;
  // A verbatim decision supplied by the kit was already accepted before this product was seeded.
  const inherited = !before && LOG === "docs/DECISIONS.md" && kindOf(starter)?.isFile()
    ? entriesOf(read(starter))
    : new Map();
  const changed = new Set([base, earlier].flatMap((from) => names("diff", "-z", "--name-only", from)).concat(names("ls-files", "-z", "--others", "--exclude-standard")));
  for (const [id, part] of entries) {
    if (!accepted(part, statuses.get(id)) || (old.has(id) && accepted(old.get(id), oldStatuses.get(id))) || norm(inherited.get(id)) === norm(part)) continue;
    const list = field(part, "Changes");
    if (!list) say(LOG, 0, `${id} does not say which documents it changes. Search for what it changes, bring every place up to date, and add "- **Changes:** <files>", or "none, because …"`);
    else if (!/^none\b.{8,}/i.test(list)) {
      const shown = [...list.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      const linked = linksIn(list);
      const plain = list.replace(/`[^`]*`/g, " ").replace(/\[[^\]]*\]\([^)]*\)/g, " ").match(PLAIN_FILE) ?? [];
      const named = [...shown, ...linked, ...plain].filter((f) => EXT.test(f)).map((f) => posix.normalize(f));
      if (!named.length) say(LOG, 0, `${id} names no file behind "Changes:"`);
      for (const f of new Set(named)) {
        const file = [f, posix.join(posix.dirname(LOG), f)].map((x) => posix.normalize(x)).find((x) => !escapes(x) && (files.includes(x) || changed.has(x)));
        if (!file) say(LOG, 0, `${id} changes \`${f}\`, and there is no such file`);
        else if (!changed.has(file)) say(file, 0, `is not changed yet, although ${id} says that it changes`);
      }
    }
  }
}

// 5. Documents that say what they describe, and facts from outside.
const today = new Date().toISOString().slice(0, 10);
const isDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d ?? "") && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const late = [];
for (const { name, text } of docs) {
  const body = bodyOf(text);
  const marks = marksOf(body);
  const headSet = marks.length && files.includes(name) ? new Set(marksOf(bodyOf(probe("--literal-pathspecs", "show", `HEAD:./${name}`))).map((m) => m.raw)) : new Set();
  const pending = new Set();
  for (const m of marks) {
    const missing = m.watched.filter((f) => !names("--literal-pathspecs", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", f).some((p) => existsSync(join(root, p))));
    for (const f of missing) say(name, 0, `says that it is true of \`${f}\`, and nothing is there`);
    const day = m.rest.match(/\bchecked\s+(\S+)/i)?.[1].replace(/[,;.]$/, "");
    if (!isDay(day)) say(name, 0, `says what it is true of, without the day when somebody compared them: <!-- true of: …; checked ${today} -->`);
    if (missing.length === m.watched.length || !files.includes(name) || !headSet.has(m.raw)) continue;
    // Any other edit of the document proves nothing: only a new mark says that somebody read both.
    pending.add(m.raw);
  }
  const toldOf = new Map();
  if (pending.size) {
    const seenAt = new Map();
    const logOut = probe("--literal-pathspecs", "log", "--follow", "--format=%x00%H", "--name-only", "-i", "-G", "<!--[[:space:]]*true of:", "--", name);
    for (const block of logOut.split("\0").slice(1)) {
      const [sha, ...paths] = lines(block);
      const pathAt = paths[0];
      if (!sha || !pathAt) continue;
      const atMarks = new Set(marksOf(bodyOf(probe("--literal-pathspecs", "show", `${sha}:${pathAt}`))).map((m) => m.raw));
      for (const raw of [...pending]) {
        if (atMarks.has(raw)) seenAt.set(raw, sha);
        else if (seenAt.has(raw)) {
          toldOf.set(raw, seenAt.get(raw));
          pending.delete(raw);
        }
      }
      if (!pending.size) break;
    }
    for (const raw of pending) if (seenAt.has(raw)) toldOf.set(raw, seenAt.get(raw));
  }
  for (const m of marks) {
    const told = toldOf.get(m.raw);
    if (!told) continue;
    const later = lines(git("--literal-pathspecs", "log", "--format=%h %s", `${told}..HEAD`, "--", ...m.watched));
    const open = git("--literal-pathspecs", "status", "--porcelain", "--", ...m.watched).trim();
    if (later.length || open) say(name, 0, `describes ${m.watched.join(", ")}, which changed after it was checked (${later[0] ?? "not committed yet"}). Read both, correct it, and renew the mark: "checked ${today}", with a word behind it when that day stands there already`);
  }
  for (const [, date, what] of body.matchAll(/<!--\s*check again by (\d{4}-\d\d-\d\d):?([^>]*)-->/gi)) if (date < today) late.push(`${name}: ${what.trim() || "its outside facts"} should have been checked again by ${date}`);
}

for (const l of late) console.warn(`check-current: warning: ${l}`);
if (problems.length) {
  console.error(`check-current: ${problems.length} place(s) where a document no longer says the truth\n${problems.map((p) => `  - ${p}`).join("\n")}\nCorrect the document in this change. If the document is right and the code is not, correct the code. A line that only tells history says so: <!-- history -->.`);
  process.exit(1);
}
console.log(`check-current: ok (${docs.length} documents)`);
