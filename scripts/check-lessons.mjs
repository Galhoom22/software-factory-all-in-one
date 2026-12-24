#!/usr/bin/env node
/**
 * Mistake-record gate (zero dependencies, check-only).
 *
 * A record in docs/learning-from-mistakes/ is only useful when it names the root cause, the prevention
 * that now stops the mistake, and the automated check that proves the prevention holds; and when the
 * kit lesson it points to still exists. This gate fails a record that is missing one of those sections or leaves it empty,
 * or that quotes a 06-LESSONS.md title ( `06-LESSONS.md` ("Title") ) the kit no longer has.
 *
 * Usage (from the repository root):
 *   node software-factory-all-in-one/scripts/check-lessons.mjs                     a seeded product: docs/learning-from-mistakes
 *   node scripts/check-lessons.mjs --dir templates/docs/learning-from-mistakes     the kit's own starter records
 * A missing folder passes (nothing recorded yet). Exit 0 = clean, 1 = findings.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LESSONS = path.resolve(HERE, "..", "06-LESSONS.md");
const args = process.argv.slice(2);
const dirArg = args.includes("--dir") ? args[args.indexOf("--dir") + 1] : "docs/learning-from-mistakes";
if (!dirArg || (args.length && (args[0] !== "--dir" || args.length !== 2))) {
  console.error("check-lessons: usage: check-lessons.mjs [--dir <folder>]");
  process.exit(2);
}

const REQUIRED = [
  ["Root cause", /^## +root cause\b/im],
  ["Prevention", /^## +.*\bprevention\b/im],
  ["Automated verification", /^## +automated verification\b/im],
];
// A record quotes a title inside double quotes, so a title's own double quotes become single ones there: compare them as equal.
const norm = (s) => s.replace(/["“”‘’]/g, "'").replace(/[.\s]+$/, "").replace(/\s+/g, " ").toLowerCase();
const lessonTitles = (text) => new Set([...text.matchAll(/^- \*\*(.+?)\*\*/gm)].map((m) => norm(m[1])));
const quotedTitles = (text) => [...text.matchAll(/06-LESSONS\.md(?:#[^)\s`]*)?`?\)?\s*\(\s*["“]([^"”]+)["”]/g)].map((m) => m[1]);

// CommonMark fences: a closer uses the opener's character, is at least as long, and has only spaces after; an unclosed fence runs to the end.
function withoutFences(text, keepAsText = false) {
  let fence = null;
  return text.split(/\r?\n/).flatMap((line) => {
    const stays = isProse(line);
    return stays ? [line] : keepAsText ? [` ${line}`] : [];
  }).join("\n");
  function isProse(line) {
    const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (!fence) {
      if (m && !(m[1][0] === "`" && m[2].includes("`"))) fence = m[1];
      return !fence;
    }
    if (m && m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim()) fence = null;
    return false;
  }
}

function recordProblems(text, titles) {
  const prose = withoutFences(text).replace(/<!--[\s\S]*?-->/g, " "); // a heading inside a fenced example or a comment is not a section
  const sections = withoutFences(text, true).replace(/<!--[\s\S]*?-->/g, " ").split(/^(?=## )/m); // a section may hold nothing but a command
  const problems = REQUIRED.flatMap(([name, re]) => {
    const section = sections.find((s) => re.test(s.split("\n")[0]));
    if (!section) return [`missing a "## ${name}" section`];
    const words = section.split("\n").slice(1).filter((l) => !/^#/.test(l)).join(" ").replace(/\{\{.*?\}\}/g, "").trim();
    return /^\W*(?:(?:tbd|todo|n\/a|none|nothing|unknown|later|pending)(?: (?:yet|so far|for now))?|not yet)?\W*$/i.test(words) ? [`says nothing under "## ${name}"`] : [];
  });
  for (const t of quotedTitles(prose)) {
    if (!titles.has(norm(t))) problems.push(`points to a 06-LESSONS.md lesson that does not exist: "${t}"`);
  }
  return problems;
}

// Self-test: a complete record passes; each missing or empty section and a stale lesson pointer fail.
{
  const titles = lessonTitles("- **Real lesson.** Body.\n- **A check is not \"done\".** body");
  const good = "# X\n## Root cause\nr\n## Fix and prevention\np (`06-LESSONS.md` (\"Real lesson\"), `06-LESSONS.md` (\"A check is not 'done'\"))\n## Automated verification\nv\n";
  const bad = "# X\n## Root cause\nr\n## Prevention\nsee `06-LESSONS.md` (\"Renamed lesson\")\n## Manual verification\nv\n";
  const anchored = "# X\n## Root cause\nr\n## Prevention\n[06-LESSONS.md](../06-LESSONS.md#git) (\"Gone lesson\")\n## Automated verification\nv\n";
  const fenced = "# X\n```md\n## Root cause\n## Prevention\n## Automated verification\n```\n";
  const longFence = "# X\n````md\n```\n## Root cause\n## Prevention\n## Automated verification\n````\n";
  const afterFence = "# X\n~~~\n`06-LESSONS.md` (\"Example lesson\")\n~~~\n## Root cause\nr\n## Prevention\np\n## Automated verification\nv\n";
  const hollow = "# X\n## Root cause\nTBD\n## Prevention\n<!-- later -->None yet.\n## Automated verification\n```sh\nnpm test\n```\n";
  const badProblems = recordProblems(bad, titles);
  const anchoredProblems = recordProblems(anchored, titles);
  if (recordProblems(good, titles).length !== 0 || badProblems.length !== 2 || !badProblems.some((p) => p.includes("Renamed lesson"))
    || anchoredProblems.length !== 1 || !anchoredProblems[0].includes("Gone lesson") || recordProblems(fenced, titles).length !== 3
    || recordProblems(longFence, titles).length !== 3 || recordProblems(afterFence, titles).length !== 0 || recordProblems(hollow, titles).length !== 2) {
    console.error("check-lessons: self-test failed");
    process.exit(1);
  }
}

const dir = path.resolve(dirArg);
if (!fs.existsSync(dir)) {
  console.log(`check-lessons: ${dirArg} not present — nothing to check`);
  process.exit(0);
}
if (!fs.existsSync(LESSONS)) {
  console.error(`check-lessons: kit lessons file missing at ${LESSONS}`);
  process.exit(1);
}
const titles = lessonTitles(fs.readFileSync(LESSONS, "utf8"));
let failures = 0;
for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md").sort()) {
  for (const problem of recordProblems(fs.readFileSync(path.join(dir, name), "utf8"), titles)) {
    console.error(`check-lessons: ${path.join(dirArg, name)} ${problem}`);
    failures++;
  }
}
if (failures) process.exit(1);
console.log(`check-lessons: ${dirArg} OK`);
