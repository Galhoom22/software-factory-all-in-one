#!/usr/bin/env node
/**
 * Content-integrity gate (zero dependencies, check-only — it never rewrites files).
 *
 * Catches the failure modes that have damaged this kit before:
 *   1. Tool-output artifacts written back into files (elided / compressed / redacted views).
 *   2. Markdown tables GitHub cannot render: a blank line inside a table, pipe rows without a
 *      delimiter row, a delimiter row narrower or wider than its header, body rows with more
 *      cells than the header (GitHub silently drops the extra cells). In the kit also a row with fewer cells.
 *   3. Broken relative links or anchors, and links that escape the checked root (also via symlink).
 *   4. A decision log (DECISIONS.md) whose index misses an entry, or lists one that does not exist.
 *      The index is the table whose header names the decision, title or summary.
 *   5. Line breaks written twice (CR CR LF), which hide a file's changes from review.
 *   6. A link whose visible text is a relative path (`../x/`) other than the one it opens: an agent copies the text.
 *      Kit only.
 * Warning only: rule 5 in a product, Markdown files that look double-spaced (more than 45% blank lines), symlinks skipped,
 * and rules 2 and 3 in saved hub reviews and evidence, which nobody may edit any more.
 *
 * Usage:
 *   node scripts/check-content-integrity.mjs                     kit coordinates (templates/ links are
 *                                                                skipped: they are written in product
 *                                                                coordinates and checked after seeding)
 *   node scripts/check-content-integrity.mjs --root <dir> --product
 *                                                                product coordinates (a seeded repository;
 *                                                                the vendored kit folder is skipped)
 *   add --artifacts-only to fail on the tool-artifact rules only (adopt the gate on an existing
 *   repository first); the other rules then warn, so what is left to repair stays in sight
 * Files that git ignores are not part of the repository: they are skipped, and a link to one is broken.
 * Exit 0 = clean, 1 = findings, 2 = usage error.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SELF = path.resolve(fileURLToPath(import.meta.url));
const KIT_DIR = "software-factory-all-in-one";
const args = process.argv.slice(2);

function usage(msg) {
  console.error(`check-content-integrity: ${msg}`);
  process.exit(2);
}
function optionValue(name) {
  const i = args.indexOf(name);
  if (i < 0) return null;
  const v = args[i + 1];
  if (!v || v.startsWith("--")) usage(`${name} needs a directory operand`);
  return v;
}
const strange = args.filter((a, i) => !["--root", "--product", "--artifacts-only"].includes(a) && args[i - 1] !== "--root");
if (strange.length) usage(`unknown argument ${strange.join(" ")}; use --root <directory>, --product and --artifacts-only`);
const rootArg = optionValue("--root");
const PRODUCT = args.includes("--product");
const ARTIFACTS_ONLY = args.includes("--artifacts-only");
if (PRODUCT && !rootArg) usage("--product requires --root <dir>");
const ROOT = path.resolve(rootArg || path.join(HERE, ".."));
if (!fs.existsSync(ROOT) || !fs.statSync(ROOT).isDirectory()) usage(`root is not a directory: ${ROOT}`);
const ROOT_REAL = fs.realpathSync(ROOT);

const SKIP_DIRS = new Set([".git", "node_modules", ".next", "dist", "vendor"]);
const TEXT = /\.(md|mdc|txt|json|ya?ml|toml|[cm]?[jt]sx?|html|css|svg|sh|ps1|py|php)$/i;
const BINARY = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|pdf|zip|gz|tgz|7z|exe|dll|so|dylib|bin)$/i;
const DOC = /\.(md|mdc)$/i;
const EOL = /\r?\n/;
const escapes = (rel) => rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel);

function selfTest(name, ok) {
  if (!ok) {
    console.error(`check-content-integrity: self-test failed — ${name}`);
    process.exit(1);
  }
}

// --- 1. Tool-output artifacts (each rule must match its probe and must not match its near-miss) ---
const ARTIFACTS = [
  { id: "elided-view-marker", re: /\[\w[^\]\n:]*: (?:(?:omitted|compressed|elided) \d+ lines?|\d+ lines? (?:omitted|compressed|elided))\b[^\]\n]*\]/, probe: "... [Code view" + "er: omitted 1 line]", near: "[Note: omitted for brevity]" },
  { id: "archive-marker", re: /\[(?:Archived:[^\]\s]+|Firewalled [^\]\n]+)\]/, probe: "[Arch" + "ived:abc123]", near: "[Archived](archive.md)" },
  { id: "untrusted-wrapper", re: /\[(?:end )?untrusted input\b[^\]\n]*\]/i, probe: "[untrusted" + " input: tool_output]", near: "[untrusted inputs](inputs.md)" },
  { id: "redaction-marker", re: /\[REDACTED:[^\]\n]*\]/, probe: "token=[REDACT" + "ED:API key]", near: "[REDACTED](policy.md)" },
  { id: "truncation-marker", re: /\[(?:…|\.\.\.)\s*truncated\b[^\]\n]*\]/i, probe: "[… trunc" + "ated at ~4030 of 4677 tokens]", near: "[truncated output](out.md)" },
  { id: "view-header-line", re: /^[\w./-]+\.(?:md|mdc) \[\d+L\]$/m, probe: "README.md [21" + "0L]", near: "README.md [see below]" },
];
for (const r of ARTIFACTS) selfTest(`artifact rule ${r.id}`, r.re.test(r.probe) && !r.re.test(r.near));
selfTest("artifact rule elided-view-marker (counted form, long name)", ARTIFACTS[0].re.test("[too" + "l: 34 lines elided]") && ARTIFACTS[0].re.test("[mcp__server/read_" + "large_document: compressed 3 lines]"));

// A line break written twice (CR CR LF) makes Git store the file as binary: its diff is then hidden from every reviewer.
const DOUBLED_LINE_BREAK = /\r\r\n/;
selfTest("doubled line break", DOUBLED_LINE_BREAK.test("a\r\r\nb") && !DOUBLED_LINE_BREAK.test("a\r\n\r\nb"));

// --- Code mask (CommonMark): fenced blocks (same fence char, closing run at least as long, no info
// string; in a list, at most 3 spaces past the item's text, and over when the item is) and indented
// blocks (4+ spaces after a blank line, outside lists — list continuation stays live).
const isListItem = (l) => /^ {0,3}([-*+]|\d+[.)])(\s|$)/.test(l);
// A tab moves to the next multiple of four columns, as in Markdown.
const width = (s) => [...s].reduce((column, ch) => column + (ch === "\t" ? 4 - (column % 4) : 1), 0);
function codeMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let open = null;
  let items = []; // where the text of each list item around the line starts
  let indented = false;
  lines.forEach((l, i) => {
    const blank = l.trim() === "";
    const indent = width(l.match(/^\s*/)[0]);
    if (open && !blank && indent < open.textAt) open = null;
    if (!open && !blank) items = items.filter((at) => at <= indent);
    const base = open ? open.textAt : items.at(-1) ?? 0;
    const m = indent <= base + 3 && l.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (open) {
      mask[i] = true;
      if (m && m[1][0] === open.ch && m[1].length >= open.len && m[2].trim() === "") open = null;
      return;
    }
    const deep = indent >= base + 4;
    if (indented && (deep || blank)) {
      mask[i] = true;
      return;
    }
    indented = false;
    if (m && !(m[1][0] === "`" && m[2].includes("`"))) {
      open = { ch: m[1][0], len: m[1].length, textAt: base };
      mask[i] = true;
      return;
    }
    if (blank) return;
    const item = l.match(/^\s*([-*+]|\d+[.)])(\s+|$)/);
    if (isListItem(l) || (items.length && item)) {
      // More than four spaces after the marker is code inside the item, whose text then starts one space after the marker.
      const marker = width(item[0].trimEnd());
      items.push(item[0].length === l.length || width(item[0]) > marker + 4 ? marker + 1 : width(item[0]));
    }
    if (deep && i > 0 && lines[i - 1].trim() === "") {
      indented = true;
      mask[i] = true;
    }
  });
  return mask;
}

// --- 2. GitHub-flavored Markdown tables ---------------------------------------------------------
const hasPipe = (l) => /(?<!\\)\|/.test(l);
const isDelimiterRow = (l) => hasPipe(l) && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(l);
const cellCount = (l) => {
  let s = l.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).length;
};

// A table ends at a blank line or where another block begins (heading, quote, fence, list, break, HTML).
const HTML_BLOCK =
  /^ {0,3}<(?:script|pre|style|textarea|!--|\?|![A-Za-z]|!\[CDATA\[|\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:\s|\/?>|$))/i;
const startsBlock = (l) => /^ {0,3}(#{1,6}(\s|$)|>|`{3}|~{3}|([-*_])(\s*\3){2,}\s*$|[-*+]\s|\d+[.)]\s)/.test(l) || HTML_BLOCK.test(l);

// Lines of a GFM type-6 HTML block (start tag through the next blank line) are raw HTML, not table rows.
// GFM end conditions: <pre|script|style|textarea> → closing tag, <!-- → -->, <? → ?>, <![CDATA[ → ]]>,
// <!X → >; every other block tag (type 6) → the next blank line.
function htmlBlockEnd(l) {
  const t1 = l.match(/^ {0,3}<(script|pre|style|textarea)(?:\s|>|$)/i);
  if (t1) return /<\/(?:script|pre|style|textarea)>/i; // any type-1 closing tag ends the block
  if (/^ {0,3}<!--/.test(l)) return /-->/;
  if (/^ {0,3}<\?/.test(l)) return /\?>/;
  if (/^ {0,3}<!\[CDATA\[/.test(l)) return /\]\]>/;
  if (/^ {0,3}<![A-Za-z]/.test(l)) return />/;
  return "blank";
}
function htmlBlockMask(lines, mask) {
  const html = new Array(lines.length).fill(false);
  let end = null;
  lines.forEach((l, i) => {
    if (!end) {
      if (mask[i] || !HTML_BLOCK.test(l)) return;
      end = htmlBlockEnd(l);
      html[i] = true;
      if (end !== "blank" && end.test(l.slice(l.indexOf("<") + 1))) end = null;
      return;
    }
    if (end === "blank") {
      if (l.trim() === "") end = null;
      else html[i] = true;
      return;
    }
    html[i] = true;
    if (end.test(l)) end = null;
  });
  return html;
}

function tableFindings(lines, mask = codeMask(lines)) {
  const out = [];
  const inTable = new Array(lines.length).fill(false);
  const html = htmlBlockMask(lines, mask);
  for (let i = 1; i < lines.length; i++) {
    if (mask[i] || mask[i - 1] || html[i] || html[i - 1] || !isDelimiterRow(lines[i])) continue;
    const header = lines[i - 1];
    if (header.trim() === "" || !hasPipe(header) || isDelimiterRow(header)) {
      if (/^\s*\|/.test(lines[i])) out.push({ line: i + 1, issue: "table delimiter row without a header row directly above it" });
      continue;
    }
    const width = cellCount(header);
    const delimiterWidth = cellCount(lines[i]);
    inTable[i - 1] = inTable[i] = true;
    if (delimiterWidth !== width) {
      out.push({ line: i + 1, issue: `delimiter row has ${delimiterWidth} cells but header has ${width} — GitHub renders the block as plain text` });
    }
    let j = i + 1;
    for (; j < lines.length && !mask[j] && !html[j] && lines[j].trim() !== "" && hasPipe(lines[j]) && !startsBlock(lines[j]); j++) {
      inTable[j] = true;
      if (isDelimiterRow(lines[j])) out.push({ line: j + 1, issue: "stray delimiter row inside a table body — GitHub renders it as a row of dashes" });
      const c = cellCount(lines[j]);
      if (c > width) out.push({ line: j + 1, issue: `row has ${c} cells but header has ${width} — GitHub drops the extra cells` });
      if (c < width && !PRODUCT) out.push({ line: j + 1, issue: `row has ${c} cells but header has ${width} — say "—" where there is nothing to say` });
    }
    i = j - 1;
  }
  const orphan = (i) => !mask[i] && !html[i] && !inTable[i] && /^\s*\|/.test(lines[i]);
  lines.forEach((_, i) => {
    if (orphan(i) && !(i > 0 && orphan(i - 1))) {
      out.push({ line: i + 1, issue: "pipe rows that GitHub renders as plain text (missing delimiter row, or a blank line inside a table)" });
    }
  });
  return out;
}

selfTest("blank line inside table", tableFindings(["| a | b |", "", "|---|---|", "| 1 | 2 |"]).length > 0);
selfTest("stray delimiter row in body", tableFindings(["| a | b |", "|---|---|", "| 1 | 2 |", "|---|---|", "| 3 | 4 |"]).length > 0);
selfTest("row wider than header", tableFindings(["| a | b |", "|---|---|", "| 1 | 2 | 3 |"]).length > 0);
selfTest("row narrower than header", tableFindings(["| a | b |", "|---|---|", "| 1 |"]).length === (PRODUCT ? 0 : 1));
selfTest("delimiter narrower than header", tableFindings(["| a | b |", "| --- |", "| 1 | 2 |"]).length > 0);
selfTest("table without leading pipes", tableFindings(["A | B", "--- | ---", "1 | 2 | 3"]).length > 0);
selfTest("table ends where a heading begins", tableFindings(["A | B", "--- | ---", "# One | Two | Three"]).length === 0);
selfTest("inline HTML stays inside a table row", tableFindings(["A | B", "--- | ---", "<kbd>x</kbd> | y | dropped"]).length > 0);
selfTest("HTML block ends a table", tableFindings(["A | B", "--- | ---", "<div>one | two | three</div>"]).length === 0);
selfTest("type-6 <source> ends a table", tableFindings(["A | B", "--- | ---", '<source srcset="a|b|c">']).length === 0);
selfTest("literal table example inside an HTML block", tableFindings(["<pre>", "| a | b |", "|---|---|", "| 1 | 2 |", "|---|---|", "</pre>"]).length === 0);
selfTest("<pre> block spans blank lines until </pre>", tableFindings(["<pre>", "| a | b |", "", "|---|---|", "</pre>"]).length === 0);
selfTest("any type-1 closing tag ends the block", tableFindings(["<pre>", "</style>", "", "| a | b |", "|---|---|", "| 1 | 2 | 3 |"]).length > 0);
selfTest("table after a closed <pre> is checked", tableFindings(["<pre>x</pre>", "| a | b |", "|---|---|", "| 1 | 2 | 3 |"]).length > 0);
selfTest("pipe line inside an HTML block is raw HTML", tableFindings(["<details>", "| raw | html |", "</details>"]).length === 0);
selfTest("table inside a list item", tableFindings(["- Options:", "", "    | a | b |", "    |---|---|", "    | 1 | 2 |"]).length === 0);
selfTest("broken table inside a list item", tableFindings(["- Options:", "", "    | a | b |", "    |---|---|", "    | 1 | 2 | 3 |"]).length > 0);
selfTest("table shown as code inside a list item", tableFindings(["- Options:", "", "      | a | b |", "      |---|---|", "      | 1 | 2 | 3 |"]).length === 0);
selfTest("fenced table inside a list item", tableFindings(["1. Show:", "", "     ```text", "     | not | a table", "     ```"]).length === 0);
selfTest(
  "valid tables and nested fences",
  tableFindings(["| a | b |", "|---|:---:|", "| 1 | 2 |", "| x \\| y | z |", "", "````md", "```", "| not | a table", "```", "````"]).length === 0,
);

// --- 3. Links and anchors ---------------------------------------------------------------------
const slugBase = (text) =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");

function anchorsOf(lines, mask = codeMask(lines)) {
  const seen = new Map();
  const set = new Set();
  const add = (text) => {
    const base = slugBase(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    set.add(n ? `${base}-${n}` : base);
  };
  lines.forEach((l, i) => {
    if (mask[i]) return;
    const atx = l.match(/^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/);
    if (atx) add(atx[1]);
    else if (
      l.trim() !== "" &&
      i + 1 < lines.length &&
      !mask[i + 1] &&
      /^ {0,3}(=+|-+)\s*$/.test(lines[i + 1]) &&
      !/^\s*([-*+]|\d+[.)])\s/.test(l) &&
      !hasPipe(l)
    ) {
      add(l.trim()); // Setext heading
    }
    for (const m of l.matchAll(/<a\s[^>]*\b(?:id|name)=["']([^"']+)["']/gi)) set.add(m[1].toLowerCase());
  });
  return set;
}
selfTest(
  "anchors (ATX, duplicate, Setext, explicit)",
  (() => {
    const a = anchorsOf(["# Hello `World`!", "## Hello World", "Setup", "-----", '<a id="custom-spot"></a>']);
    return a.has("hello-world") && a.has("hello-world-1") && a.has("setup") && a.has("custom-spot");
  })(),
);

function linkTargets(lines, mask = codeMask(lines)) {
  const out = [];
  lines.forEach((l, i) => {
    if (mask[i]) return;
    const text = l.replace(/(`+)(?:(?!\1)[\s\S])*?\1/g, "");
    const def = text.match(/^ {0,3}\[[^\]]+\]:\s*(<[^>\n]*>|\S+)/);
    if (def) {
      out.push({ raw: def[1], line: i + 1 });
      return;
    }
    for (const m of text.matchAll(/\]\(\s*(<[^>\n]*>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g)) out.push({ raw: m[1], line: i + 1 });
    for (const m of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) out.push({ raw: m[1], line: i + 1 });
  });
  return out.map((t) => ({ ...t, raw: t.raw.startsWith("<") && t.raw.endsWith(">") ? t.raw.slice(1, -1) : t.raw }));
}
/** A folder may be shown for the README in it; any other relative path shown must be the one that opens, and a file name shown alone must be its name. */
function misleadingLinks(lines, mask = codeMask(lines)) {
  return lines.flatMap((l, i) => (mask[i] ? [] : [...l.matchAll(/\[`?(\.\.?\/[^\]`\s]*|[\w-]+\.(?:md|mjs|json|yml|txt))`?\]\(([^)#\s]+)[^)]*\)/g)]
    .filter(([, shown, opens]) => (shown.includes("/") ? ![opens, opens.replace(/README\.md$/, "")].some((o) => o.replace(/^\.\//, "") === shown.replace(/^\.\//, "").replace(/#.*$/, "")) : !/^https?:/.test(opens) && path.posix.basename(opens) !== shown))
    .map(([, shown, opens]) => ({ line: i + 1, issue: `shows ${shown} but opens ${opens}` }))));
}
selfTest("a link shows the path it opens", misleadingLinks(["[`../a/`](../../a/README.md) [`../b/`](../b/README.md) [`../c.md`](../c.md#d) [e](../e.md) [`f.md`](docs/f.md) [`02-g.md`](g.md)"]).length === 2);
selfTest(
  "link extraction",
  JSON.stringify(linkTargets(["[a](<b c.md>) and `[x](y.md)`", "[r]: ref.md", '<img src="z.svg">', "[t](u.md \"title\")"]).map((t) => t.raw)) ===
    JSON.stringify(["b c.md", "ref.md", "z.svg", "u.md"]),
);
selfTest("indented code is not a link", linkTargets(["Intro", "", "    [example](missing.md)"]).length === 0);
selfTest("list continuation stays a link", linkTargets(["1. Step", "", "    [live](live.md)"]).length === 1);
selfTest("an item that opens with code keeps its text at the marker", linkTargets(["-     code", "", "    [live](live.md)"]).length === 1);
selfTest("spaces and a tab continue a list", linkTargets(["- Step", "", "  \t[live](live.md)"]).length === 1);
selfTest("backticks too deep for a fence in a list hide nothing", linkTargets(["- Example:", "", "      ```", "", "  [live](live.md)"]).length === 1);
selfTest("a fence in a list ends with its item", linkTargets(["- Example:", "  ```", "  [code](code.md)", "[live](live.md)"]).length === 1);
selfTest("a fence after a list belongs to the page", linkTargets(["- Example", "", " ```", "[code](code.md)", " ```"]).length === 0);
selfTest("a fence after a nested list belongs to the outer item", linkTargets(["- Outer", "  - Inner", "", "  ```", "  [code](code.md)", "[live](live.md)"]).length === 1);
selfTest("text after a nested list closes the inner item", linkTargets(["- Outer", "  - Inner", "", "  Text", "", "    ```", "  [code](code.md)", "    ```"]).length === 0);

// --- 4. Decision log: one index row for each entry -----------------------------------------------
function decisionIndexFindings(lines, mask = codeMask(lines)) {
  const rows = new Map();
  const entries = new Map();
  const twice = [];
  const note = (map, id, line, where) => (map.has(id) ? twice.push({ line, issue: `${id} stands twice ${where} (first on line ${map.get(id)})` }) : map.set(id, line));
  let inEntry = false; // a decision may hold a table of its own
  let inIndex = false; // the file may hold other tables, so the index is one that names its decisions
  lines.forEach((l, i) => {
    if (mask[i]) return;
    if (isDelimiterRow(l)) inIndex = /\b(decision|title|summary)\b/i.test(lines[i - 1] ?? "");
    else if (!hasPipe(l)) inIndex = false;
    const row = inIndex && l.match(/^ {0,3}\|?\s*\[?([A-Z]+-\d+)(?:\]\([^)]*\))?\s*\|/);
    const entry = l.match(/^ {0,3}###\s+([A-Z]+-\d+)\b/);
    if (entry) note(entries, entry[1], i + 1, "as an entry");
    inEntry = entry ? true : inEntry && !/^ {0,3}#{1,2}\s/.test(l);
    if (row && !inEntry) note(rows, row[1], i + 1, "in the index");
  });
  const missing = (from, to, issue) => [...from].filter(([id]) => !to.has(id)).map(([id, line]) => ({ line, issue: `${id} ${issue}` }));
  return [...twice, ...missing(entries, rows, "has no row in the index"), ...missing(rows, entries, "is in the index but has no entry")];
}
const decisionLog = (rows, entries) => ["| ID | Decision |", "|----|----|", ...rows.map((id) => `| ${id} | x |`), "", ...entries.map((id) => `### ${id} Title`)];
selfTest("decision without an index row", decisionIndexFindings(decisionLog(["X-1"], ["X-1", "X-2"])).length === 1);
selfTest("index row without a decision", decisionIndexFindings(decisionLog(["X-1", "X-2"], ["X-2"])).length === 1);
selfTest("one number for two decisions", decisionIndexFindings(decisionLog(["X-1"], ["X-1", "X-1"])).length === 1);
selfTest("one number in two index rows", decisionIndexFindings(decisionLog(["X-1", "X-1"], ["X-1"])).length === 1);
selfTest("complete index in any order", decisionIndexFindings(decisionLog(["X-1", "X-2"], ["X-2", "X-1"])).length === 0);
selfTest("index without outer pipes", decisionIndexFindings(["ID | Decision", "--- | ---", "X-1 | x", "", "### X-1 Title"]).length === 0);
selfTest("indented index with linked IDs", decisionIndexFindings(["  | ID | Decision |", "  |---|---|", "  | [X-1](#x-1-title) | x |", "", " ### X-1 Title"]).length === 0);
selfTest("an unrelated table is not the index", decisionIndexFindings([...decisionLog(["X-1"], []), "| ID | Owner |", "|---|---|", "| X-2 | x |", "", "### X-1 Title", "### X-2 Title"]).length === 1);
selfTest("a risk table with descriptions is not the index", decisionIndexFindings([...decisionLog(["X-1"], []), "| ID | Description |", "|---|---|", "| R-1 | x |", "", "### X-1 Title"]).length === 0);
selfTest("a table inside a decision is not the index", decisionIndexFindings([...decisionLog(["X-1"], ["X-1"]), "| X-2 | x |", "", "### X-2 Title", "| Y-9 | x |"]).map((f) => f.issue).join() === "X-2 has no row in the index");

// --- Walk --------------------------------------------------------------------------------------
const findings = [];
const warnings = [];
const all = [];
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isSymbolicLink()) {
      warnings.push({ file: path.relative(ROOT, p), rule: "symlink-skipped", sample: "symbolic links are not followed" });
      continue;
    }
    if (ent.isDirectory()) walk(p);
    else if (ent.isFile()) all.push(p);
  }
}
walk(ROOT);

const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const git = spawnSync("git", ["-C", ROOT, "ls-files", "-z", "--others", "--ignored", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1 << 28 });
// Git names an ignored folder that is a repository of its own ("clone/"), not the files in it.
const ignoreTest = (paths) => {
  const files = new Set(paths);
  const folders = paths.filter((p) => p.endsWith("/"));
  return (r) => files.has(r) || folders.some((d) => `${r}/`.startsWith(d));
};
selfTest("ignored nested repository", ["a/clone/D.md", "a/clone", "x.md"].every(ignoreTest(["a/clone/", "x.md"])) && !ignoreTest(["a/clone/"])("a/clone2/D.md"));
const isIgnored = ignoreTest(git.status === 0 ? git.stdout.split("\0").filter(Boolean) : []);
// Git keeps no empty folder, so a clone lacks a folder whose files are all ignored.
const inClone = (p) =>
  !isIgnored(rel(p)) && (!fs.lstatSync(p).isDirectory() || fs.readdirSync(p).some((name) => inClone(path.join(p, name))));
const SAVED_RECORD = /^engineering-execution-hub\/tasks\/[^/]+\/(reviews|evidence)\//;
const HUB_TASK = "engineering-execution-hub/tasks/TASK-001-example";
selfTest("only saved hub records", SAVED_RECORD.test(`${HUB_TASK}/reviews/REVIEW-01.md`) && !SAVED_RECORD.test(`${HUB_TASK}/spec.md`));
const inScope = (r) => (PRODUCT ? !r.startsWith(`${KIT_DIR}/`) : true);
const linkScope = (r) => (PRODUCT ? !r.startsWith(`${KIT_DIR}/`) : !r.startsWith("templates/"));
const decode = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const docCache = new Map();
function docInfo(abs) {
  if (!docCache.has(abs)) {
    const lines = fs.readFileSync(abs, "utf8").split(EOL);
    const mask = codeMask(lines);
    docCache.set(abs, { lines, mask, anchors: anchorsOf(lines, mask) });
  }
  return docCache.get(abs);
}

/** The name in a folder that a link means, or "" when it is written the same. A Mac may keep an accent as a sign of its own; that is the same name. */
function otherName(names, part) {
  const [wanted, ...held] = [part, ...names].map((name) => name.normalize("NFC"));
  if (held.includes(wanted)) return "";
  return held.find((name) => name.toLowerCase() === wanted.toLowerCase()) ?? "another name";
}
selfTest("names in other capitals", otherName(["DELIVERY.md", "delivery2.md"], "delivery.md") === "DELIVERY.md" && !otherName(["cafe\u0301.md"], "caf\u00e9.md") && otherName(["cafe\u0301.md"], "Caf\u00e9.md") === "caf\u00e9.md");
/** The real name of the first part of a path that is written with other capitals: Windows and macOS open such a link, GitHub and Linux do not. */
const namesOf = new Map();
function realName(target) {
  let dir = ROOT;
  for (const part of path.relative(ROOT, target).split(path.sep).filter(Boolean)) {
    if (!namesOf.has(dir)) namesOf.set(dir, fs.readdirSync(dir));
    const other = otherName(namesOf.get(dir), part);
    if (other) return other;
    dir = path.join(dir, part);
  }
  return "";
}

let scanned = 0;
for (const abs of all) {
  const r = rel(abs);
  if (!inScope(r) || isIgnored(r) || BINARY.test(abs) || path.resolve(abs) === SELF) continue;
  let body;
  try {
    body = fs.readFileSync(abs, "utf8");
  } catch (err) {
    findings.push({ file: r, line: 0, rule: "unreadable-file", sample: err.code || String(err) });
    continue;
  }
  if (body.includes("\u0000")) {
    if (TEXT.test(r)) findings.push({ file: r, line: 0, rule: "not-utf8", sample: "zero bytes in a text file: save it as UTF-8" });
    continue;
  }
  scanned++;

  for (const rule of ARTIFACTS) {
    const m = body.match(rule.re);
    if (m) findings.push({ file: r, line: body.slice(0, m.index).split(EOL).length, rule: rule.id, sample: m[0].slice(0, 80) });
  }
  // Kits before 3.0.0 seeded such a file, so a product is told and its CI stays green.
  if (DOUBLED_LINE_BREAK.test(body)) (PRODUCT ? warnings : findings).push({ file: r, line: 1, rule: "doubled-line-break", sample: "lines end in CR CR LF; save the file with normal line endings" });
  if (!DOC.test(abs)) continue;

  const report = ARTIFACTS_ONLY || SAVED_RECORD.test(r) ? warnings : findings;
  const { lines, mask, anchors } = docInfo(abs);
  for (const t of tableFindings(lines, mask)) report.push({ file: r, line: t.line, rule: "table-shape", sample: t.issue });
  if (path.basename(r) === "DECISIONS.md") {
    for (const d of decisionIndexFindings(lines, mask)) report.push({ file: r, line: d.line, rule: "decision-index", sample: d.issue });
  }

  const blank = lines.filter((l) => l.trim() === "").length;
  if (lines.length > 40 && blank / lines.length > 0.45) {
    warnings.push({ file: r, rule: "double-spaced", sample: `${blank}/${lines.length} blank lines` });
  }

  if (!PRODUCT) for (const t of misleadingLinks(lines, mask)) report.push({ file: r, line: t.line, rule: "link-text", sample: t.issue });

  if (!linkScope(r)) continue;
  for (const { raw, line } of linkTargets(lines, mask)) {
    if (/^(https?:|mailto:|tel:|data:)/i.test(raw)) continue;
    const hashAt = raw.indexOf("#");
    const p = hashAt < 0 ? raw : raw.slice(0, hashAt);
    const hash = hashAt < 0 ? "" : raw.slice(hashAt + 1);
    if (!p) {
      if (hash && !anchors.has(decode(hash).toLowerCase())) report.push({ file: r, line, rule: "broken-anchor", sample: raw });
      continue;
    }
    const target = path.resolve(path.dirname(abs), decode(p));
    if (escapes(path.relative(ROOT, target))) {
      report.push({ file: r, line, rule: "link-escapes-root", sample: raw });
      continue;
    }
    if (!fs.existsSync(target) || !inClone(target)) {
      report.push({ file: r, line, rule: "broken-link", sample: raw });
      continue;
    }
    const written = realName(target);
    if (written) {
      report.push({ file: r, line, rule: "broken-link", sample: `${raw} (its name is ${written}; GitHub and Linux tell capital letters apart)` });
      continue;
    }
    if (escapes(path.relative(ROOT_REAL, fs.realpathSync(target)))) {
      report.push({ file: r, line, rule: "link-escapes-root", sample: `${raw} (via symlink)` });
      continue;
    }
    if (hash && DOC.test(target) && fs.statSync(target).isFile() && !docInfo(target).anchors.has(decode(hash).toLowerCase())) {
      report.push({ file: r, line, rule: "broken-anchor", sample: raw });
    }
  }
}

for (const w of warnings) console.warn(`warning: ${w.file}${w.line ? `:${w.line}` : ""} — ${w.rule} (${w.sample})`);

if (findings.length) {
  console.error(`check-content-integrity: FAIL (${PRODUCT ? "product" : "kit"} coordinates, root ${ROOT})`);
  console.error(JSON.stringify({ finding_count: findings.length, findings }, null, 2));
  console.error(
    "Fix the content itself. Never paste or write back a tool's compressed/elided view of a file; edit with exact replacements and review net deletions.",
  );
  process.exit(1);
}

console.log(
  JSON.stringify(
    { ok: true, coordinates: PRODUCT ? "product" : "kit", scope: ARTIFACTS_ONLY ? "artifacts-only" : "full", files_scanned: scanned, artifact_rules: ARTIFACTS.length, warnings: warnings.length },
    null,
    2,
  ),
);
