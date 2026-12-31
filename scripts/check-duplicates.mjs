#!/usr/bin/env node
/**
 * No repetition gate (SF-83): one text has one home, and a new text is compared with the whole kit before it is written.
 *
 *   node scripts/check-duplicates.mjs                      the gate: fails on text that stands in two documents
 *   node scripts/check-duplicates.mjs --new <file|folder>  before adding: where the kit already says each part of a draft or a source
 *
 * It reads Markdown documents. It counts a sentence or a table row of nine words or more, links and code left out, as repeated when the same words,
 * or nearly the same words, stand in two documents. Not counted: CHANGELOG.md (history), templates/ (each file is copied into
 * a product and must stand alone), the fixed lines of a library (they stand in its _pack-template), a dated source
 * row, a property row such as | **Intent** | … |, and an index row that links to the document it describes. Same meaning in other words is not found here: --new shows the
 * closest passages, and a reader judges them.
 *
 * Exit 0 = no repetition (or the comparison was printed), 1 = repetition or a broken self-probe, 2 = usage.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set([".git", "node_modules", "dist", ".next"]);
const MIN_WORDS = 9;
const NEAR = 0.8;
const NEAR_WORDS = 14;
const STOP = new Set("a about after all also an and any are as at be been before being but by can do does each every for from had has have how if in into is it its itself more most must never no not of on one only or other our out over own same so some such than that the their them then there these they this those to under until up use used uses using was we were what when where which who whose why will with without you your".split(" "));

const bare = (text) =>
  text
    .replace(/!?\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .toLowerCase();
const words = (text) => bare(text).replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);

/** Sentences and table rows of a Markdown text, with their line; code blocks are left out. */
function passages(text, file) {
  const out = [];
  let fence = null;
  let block = [];
  let from = 0;
  const flush = () => {
    if (block.length) for (const s of block.join(" ").split(/(?<=[.!?])\s+/)) out.push({ file, line: from, text: s.trim(), words: words(s) });
    block = [];
  };
  text.split(/\r?\n/).forEach((line, i) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (mark && (!fence || mark.startsWith(fence))) {
      flush();
      fence = fence ? null : mark;
      return;
    }
    if (fence) return;
    if (/^\s*\|/.test(line)) {
      flush();
      if (!/^[\s|:-]+$/.test(line)) out.push({ file, line: i + 1, text: line.trim(), words: words(line), row: true });
    } else if (!line.trim() || /^\s*(#|[-*+] |\d+[.)] |>)/.test(line)) {
      flush();
      if (line.trim()) [from, block] = [i + 1, [line]];
    } else {
      if (!block.length) from = i + 1;
      block.push(line);
    }
  });
  flush();
  return out;
}

const library = (file) => file.split("/").slice(0, file.startsWith("freelance/projects/") ? 2 : 1).join("/");
/** A dated source, or a property of the document itself such as | **Intent** | … |: it names, it does not teach. */
const isRecord = (p) => p.row && (/\|\s*\*{0,2}20\d\d-\d\d-\d\d\*{0,2}\s*\|\s*$/.test(p.text) || /^\|\s*\*\*[^|]+\*\*\s*\|[^|]+\|\s*$/.test(p.text));
/** An index row links to the document that it describes. */
const describes = (a, b) =>
  a.row && [...a.text.matchAll(/\]\(([^)#\s]+)/g)].some(([, to]) => path.posix.join(path.posix.dirname(a.file), to) === b.file);

function repeated(all) {
  const forms = new Map();
  for (const p of all) if (p.file.includes("/_pack-template/")) (forms.get(library(p.file)) ?? forms.set(library(p.file), new Set()).get(library(p.file))).add(p.words.join(" "));
  const units = all.filter(
    (p) =>
      p.words.length >= MIN_WORDS && p.file !== "CHANGELOG.md" && !p.file.startsWith("templates/") && !p.file.includes("/_pack-template/") &&
      !isRecord(p) && !forms.get(library(p.file))?.has(p.words.join(" ")),
  );
  const found = [];
  const same = new Map();
  for (const p of units) (same.get(p.words.join(" ")) ?? same.set(p.words.join(" "), []).get(p.words.join(" "))).push(p);
  for (const group of same.values()) {
    const [first, ...rest] = group;
    const others = rest.filter((p) => p.file !== first.file && !describes(first, p) && !describes(p, first));
    if (others.length) found.push([first, ...others]);
  }
  const parts = new Map();
  const long = [...same.values()].map(([p]) => p).filter((p) => p.words.length >= NEAR_WORDS);
  long.forEach((p, n) => {
    p.parts = new Set(p.words.slice(3).map((_, i) => p.words.slice(i, i + 4).join(" ")));
    for (const part of p.parts) (parts.get(part) ?? parts.set(part, []).get(part)).push(n);
  });
  long.forEach((p, n) => {
    const shared = new Map();
    for (const part of p.parts) for (const m of parts.get(part)) if (m > n) shared.set(m, (shared.get(m) ?? 0) + 1);
    for (const [m, count] of shared) {
      const q = long[m];
      if (q.file !== p.file && count / (p.parts.size + q.parts.size - count) >= NEAR && !describes(p, q) && !describes(q, p)) found.push([p, q]);
    }
  });
  return found;
}

// Self-probes: what must be found, and what must not be.
{
  const S = "Every unattended run leaves its own record of what it checked and why it stopped";
  const at = (file, text) => passages(text, file);
  const cases = [
    ["the same sentence", [...at("a.md", `${S}.`), ...at("b.md", `- ${S}.`)], 1],
    ["a wrapped sentence", [...at("a.md", `${S}.`), ...at("b.md", S.replace(" of what", "\nof what"))], 1],
    ["one word changed", [...at("a.md", `${S} and who will read it in the morning.`), ...at("b.md", `${S} and who will read it in the evening.`)], 1],
    ["another sentence", [...at("a.md", `${S}.`), ...at("b.md", "A run without a person writes down which checks it made before it ends.")], 0],
    ["the form of a library", [...at("lib/_pack-template/README.md", `${S}.`), ...at("lib/x/README.md", `${S}.`), ...at("lib/y/README.md", `${S}.`)], 0],
    ["an index row", [...at("lib/README.md", `| [x](x/README.md) | ${S} |`), ...at("lib/x/README.md", `| ${S} |`)], 0],
    ["a dated source", [...at("a.md", `| ${S} | 2026-01-01 |`), ...at("b.md", `| ${S} | 2026-01-01 |`)], 0],
    ["code", [...at("a.md", `\`\`\`\n${S}\n\`\`\``), ...at("b.md", `\`\`\`\n${S}\n\`\`\``)], 0],
  ];
  for (const [name, all, expected] of cases) {
    if (repeated(all).length !== expected) {
      console.error(`check-duplicates: self-probe failed: ${name}`);
      process.exit(1);
    }
  }
}

function markdown(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) markdown(full, base, out);
    else if (/\.(md|mdc|txt)$/i.test(entry.name)) out.push([path.relative(base, full).split(path.sep).join("/"), full]);
  }
  return out;
}
const read = (files) => files.flatMap(([name, full]) => passages(fs.readFileSync(full, "utf8"), name));
const args = process.argv.slice(2);
if (args.length && !(args[0] === "--new" && args.length === 2)) {
  console.error("usage: node scripts/check-duplicates.mjs [--new <file or folder>]");
  process.exit(2);
}
const kitFiles = markdown(ROOT).filter(([name]) => name.endsWith(".md"));

if (!args.length) {
  const found = repeated(read(kitFiles));
  for (const group of found) {
    console.error(`REPEATED  ${group.map((p) => `${p.file}:${p.line}`).slice(0, 4).join("  =  ")}${group.length > 4 ? `  and ${group.length - 4} more` : ""}\n          ${group[0].text.slice(0, 160)}`);
  }
  console.log(found.length ? `check-duplicates: ${found.length} texts stand in two documents. Keep each in its best home (ARCHITECTURE.md § 5) and link to it.` : `check-duplicates: no text stands twice in ${kitFiles.length} documents`);
  process.exit(found.length ? 1 : 0);
}

// --new: for each part of the draft, the kit's closest section, by the rare words they share.
const source = path.resolve(args[1]);
if (!fs.existsSync(source)) {
  console.error(`check-duplicates: ${args[1]} is not there`);
  process.exit(2);
}
const inside = (file) => file === source || file.startsWith(source + path.sep);
const stem = (w) => w.replace(/(ings?|ed|es|s|ly)$/, "");
const terms = (text) => [...new Set(words(text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")).filter((w) => w.length > 2 && !STOP.has(w)).map(stem))];
/** A document cut at its headings; the heading and the file name count as words of the part. */
function sections(name, text) {
  const out = [];
  let head = "";
  let line = 1;
  let body = [];
  const push = () => {
    const t = terms(`${name.replace(/[/.]/g, " ")} ${head} ${body.join(" ")}`);
    if (terms(body.join(" ")).length >= 8) out.push({ name, head, line, terms: t });
  };
  text.split(/\r?\n/).forEach((l, i) => {
    if (/^#{1,4} /.test(l)) {
      push();
      [head, line, body] = [l.replace(/^#+ /, ""), i + 1, []];
    } else body.push(l);
  });
  push();
  return out;
}
const kit = kitFiles.filter(([name, full]) => name !== "CHANGELOG.md" && !inside(full)).flatMap(([name, full]) => sections(name, fs.readFileSync(full, "utf8")));
const having = new Map();
for (const s of kit) for (const t of s.terms) having.set(t, (having.get(t) ?? 0) + 1);
const weight = (t) => Math.log(1 + kit.length / ((having.get(t) ?? 0) + 0.5));
const drafts = (fs.statSync(source).isDirectory() ? markdown(source) : [[path.basename(source), source]]).flatMap(([name, full]) => sections(name, fs.readFileSync(full, "utf8")));
if (!drafts.length) {
  console.error("check-duplicates: there is no prose to compare in that place");
  process.exit(2);
}
for (const d of drafts) {
  const total = d.terms.reduce((n, t) => n + weight(t), 0);
  const close = kit
    .map((s) => ({ s, share: d.terms.filter((t) => s.terms.includes(t)).reduce((n, t) => n + weight(t), 0) / total }))
    .sort((a, b) => b.share - a.share)
    .slice(0, 3);
  const unknown = d.terms.filter((t) => !having.has(t)).slice(0, 8);
  console.log(`\n${d.name}:${d.line}  ${d.head || "(start)"}`);
  for (const { s, share } of close) console.log(`  ${String(Math.round(share * 100)).padStart(3)} %  ${s.name}:${s.line}  ${s.head}`);
  if (unknown.length) console.log(`  words the kit never uses: ${unknown.join(", ")}`);
}
console.log(`\ncheck-duplicates: ${drafts.length} parts compared. Open the closest passages. Add only what they do not say, in the home that owns the subject; if nothing is left, add nothing and say so.`);
