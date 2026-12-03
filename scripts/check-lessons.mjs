#!/usr/bin/env node
/**
 * Mistake-record gate (zero dependencies, check-only).
 *
 * A record in docs/learning-from-mistakes/ is only useful when it names the root cause, the prevention
 * that now stops the mistake, and the automated check that proves the prevention holds; and when the
 * kit lesson it points to still exists. This gate fails a record that is missing one of those headings,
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
if (!dirArg) {
  console.error("check-lessons: --dir needs a folder");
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

function recordProblems(text, titles) {
  const prose = text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, ""); // a heading inside a fenced example is not a section
  const problems = REQUIRED.filter(([, re]) => !re.test(prose)).map(([name]) => `missing a "## ${name}" section`);
  for (const t of quotedTitles(text)) {
    if (!titles.has(norm(t))) problems.push(`points to a 06-LESSONS.md lesson that does not exist: "${t}"`);
  }
  return problems;
}

// Self-test: a complete record passes; each missing section and a stale lesson pointer fail.
{
  const titles = lessonTitles("- **Real lesson.** Body.\n- **A check is not \"done\".** body");
  const good = "# X\n## Root cause\nr\n## Fix and prevention\np (`06-LESSONS.md` (\"Real lesson\"), `06-LESSONS.md` (\"A check is not 'done'\"))\n## Automated verification\nv\n";
  const bad = "# X\n## Root cause\nr\n## Prevention\nsee `06-LESSONS.md` (\"Renamed lesson\")\n## Manual verification\nv\n";
  const anchored = "# X\n## Root cause\nr\n## Prevention\n[06-LESSONS.md](../06-LESSONS.md#git) (\"Gone lesson\")\n## Automated verification\nv\n";
  const fenced = "# X\n```md\n## Root cause\n## Prevention\n## Automated verification\n```\n";
  const badProblems = recordProblems(bad, titles);
  const anchoredProblems = recordProblems(anchored, titles);
  if (recordProblems(good, titles).length !== 0 || badProblems.length !== 2 || !badProblems.some((p) => p.includes("Renamed lesson"))
    || anchoredProblems.length !== 1 || !anchoredProblems[0].includes("Gone lesson") || recordProblems(fenced, titles).length !== 3) {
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
