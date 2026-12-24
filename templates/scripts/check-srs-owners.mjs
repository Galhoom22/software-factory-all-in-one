#!/usr/bin/env node
/**
 * Every requirement row of docs/SRS.md (one that has FR-01 or NFR-01 in front of the first or the ID column, whatever stands behind it) names its owner in the Owner column: FE, BE or Both.
 * Reads tables as GitHub does (outer pipes, spacing and emphasis change nothing); a row without an owner cell, or outside a table, fails.
 * A table with two Owner columns names no owner: nobody can tell which one counts.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/** Text that GitHub strikes through: the marks touch it, so "~/a and ~/b" and "(~5 min), (~9 min)" are none. */
const STRUCK = /(?<!~)(~~?)(?![~\s])(?:(?!\n\s*\n)[^~])*(?:(?<=[^\s\p{P}\p{S}])\1|(?<=[\p{P}\p{S}])\1(?=[\s\p{P}\p{S}]|$))(?!~)/gu;
/** What a reader sees of a cell: links, tags and emphasis are gone, whichever encloses the other. What is struck through no longer counts, with "~~" or with a tag. */
const plain = (cell) => cell.replace(STRUCK, "").replace(/<(del|s|strike)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "").replace(/<[^>]*>/g, " ").replace(/\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])?/g, "$1").replace(/[*~`]/g, "").trim().replace(/^_+|_+$/g, "").trim();
const cells = (line) => line.trim().replace(/^\||(?<!\\)\|$/g, "").split(/(?<!\\)\|/).map(plain);
const isDelimiter = (line = "") => line.includes("-") && cells(line).every((c) => /^:?-+:?$/.test(c));

/** The lines, with those of code blocks and comments emptied: they show examples, not requirements. */
function linesOf(markdown) {
  let fence = "";
  return markdown.replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->/g, " ").replace(/^ {0,3}<(del|s|strike)\b[^>]*>[\s\S]*?<\/\1\s*>/gim, " ").split("\n").map((line) => {
    const [, mark = "", after = ""] = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/) ?? [];
    if (!fence && (!mark || (mark[0] === "`" && after.includes("`")))) return line; // ```code``` in one line opens nothing
    if (!fence) fence = mark;
    else if (mark.startsWith(fence) && !after.trim()) fence = ""; // as long as the opening one or longer, and nothing behind it
    return "";
  });
}

/** An ID in front of a cell, also as "FR-88 (new)", "FR-88b" or "FR 88": who reads it takes it for one. */
const REQUIREMENT = /^(?:N?FR[\s\u2010-\u2014-]?|n?fr-)\d/;

/** The rows whose owner is missing or unknown. */
function unowned(markdown) {
  const lines = linesOf(markdown);
  let owner = -1;
  let ids = [0]; // where an ID may stand
  return lines.filter((line, i) => {
    if (!line.trim() || /^ {0,3}(?:#{1,6}(?:\s|$)|>|(?:[-*+]|\d+[.)])\s)/.test(line)) [owner, ids] = [-1, [0]]; // the table ended, and its header with it
    if (line.includes("|") && isDelimiter(lines[i + 1]) && cells(line).length === cells(lines[i + 1]).length) {
      const head = cells(line);
      const at = (name) => head.flatMap((c, n) => (name.test(c) ? [n] : []));
      const [first = -1, ...others] = at(/^owners?$/i);
      owner = others.length ? -1 : first;
      const named = at(/^(?:(?:req(?:uirement)?s?|n?fr)[ .-]*)?(?:ids?|no\.?|number|key|code|ref(?:erence)?)$/i);
      // Without a column of that name, any cell of a table with owners may hold the ID.
      ids = named.length || first < 0 ? [0, ...named] : head.map((_, n) => n);
    }
    const row = cells(line);
    const isCodeSpan = /^\s*(`+)[^`]+\1\s*$/.test(line) && line.includes("|"); // `FR-01 | Pay` outside a table is an example
    // Outside a table an ID that opens a sentence is prose; alone on its line it is a row cut short.
    return (owner >= 0 || (row.length > 1 && !isCodeSpan) || /^\W*N?FR-\d+\W*$/.test(line)) && ids.some((n) => REQUIREMENT.test(row[n] ?? "")) && !["FE", "BE", "Both"].includes(row[owner]);
  });
}

const head = "| ID | Requirement | Owner |\n|---|---|---|\n";
for (const [table, bad] of [
  [`${head}| FR-01 | Pay | BE |\n|FR-02|Refund|**Both**|\n| NFR-03 | a \\| b | FE |`, 0],
  [`${head}|FR-02|Refund| |`, 1],
  [`${head}| FR-03 | No owner cell |`, 1],
  [`${head}| [**FR-101**](#x) | Pay | |\n| **[FR-102](#y)** | Pay | |\n| <a id="z"></a>__\`FR-103\`__ | Pay | |\n| [NFR-104][ref] | Fast | [BE](#team) |`, 3],
  [`${head}| **FR-04** | Unknown | Someone |`, 1],
  ["| ID | Owner | Note |\n|---|---|---|\n| FR-05 | FE | later |\n| FR-06 | | FE |", 1],
  ["| ID | Requirement |\n|---|---|\n| NFR-07 | No column |", 1],
  ["ID | Requirement | Owner\n---|---|---\nFR-08 | Refund | TBD\nFR-09 | Pay | BE", 1],
  ["| Requirement | ID | Owner |\n|---|---|---|\n| Refund | FR-88 | |\n| Pay | FR-89 | BE |", 1],
  ["| Requirement | Feature | Owner |\n|---|---|---|\n| Refund | FR-88 | |\n| Pay | FR-89 | BE |", 1],
  ["| Requirement | ID | Owner |\n|---|---|---|\n| Refund | FR-88 (new) | |\n| Pay | FR-89b | |\n| Send | FR 90 | |\n| Sort | FR-91 (new) | BE |", 3],
  ["| Priority | Requirement | Owner |\n|---|---|---|\n| High | FR-88 Refund an order | |\n| High | FR-89 Pay | BE |", 1],
  ["| Requirement | ID |\n|---|---|\n| Refund | FR-88 |", 1],
  ["| Requirement | ID | Owner |\n|---|---|---|\n| Refund | FR-91, FR-92 | |\n| Pay | FR-93 – FR-95 | BE |", 1],
  [`${head}| FR-99 | Copy ~/a to ~/b | BE |\n| FR-100 | Waits (~5 min), then (~3) | BE |\n| FR-96 | Its owner withdrew | ~~BE~~ |\n| FR-97 | Moved | ~~BE~~ FE |\n| ~~FR-98~~ | Dropped | |`, 1],
  [`${head}| FR-101 | Withdrawn | <del>Both</del> |\n| FR-102 | Withdrawn | <S class="x">BE</S> |\n| FR-103 | Withdrawn | <del>**FE** |\n| FR-104 | Moved | <strike>BE</strike> <span>FE</span> |\n| <del>FR-105</del> | Dropped | |`, 3],
  ["| ID | Owner | Requirement | Owner |\n|---|---|---|---|\n| FR-90 | BE | Pay | |", 1],
  ["| Test | Covers |\n|---|---|\n| Pays once | FR-01 |", 0],
  [`${head}| FR-10 | Pay | BE |\n\n| FR-11 | Cut off from its table | BE |`, 1],
  ["```md\n```json\n| FR-21 | an example | |\n```\n", 0],
  [`\`\`\`\`\nan example\n\`\`\`\`\`\n${head}| FR-22 | Below a longer closing fence | |`, 1],
  [`\`\`\`an example\`\`\`\n${head}| FR-23 | Below inline code | |`, 1],
  [`\`\`\`FR-24 | example | \`\`\`\n\n${head}| FR-25 | Below it | |`, 1],
  [`${head}\`FR-26 | Pay\``, 1],
  [`${head}FR-13`, 1],
  [`${head}| FR-14 |`, 1],
  [`${head}NFR-15 | Fast | F_E`, 1],
  ["NFR-16", 1],
  [`${head}| FR-19 | Pay | BE |\n## Speed\n| NFR-20 | Outside any table | FE |`, 1],
  ["FR-17 describes the refund.", 0],
  [`<del>\n\n${head}| FR-106 | Dropped with its table | |\n\n</del>\n\n${head}| FR-107 | Uses \`<del>\` | |`, 1],
  ["| ID | Requirement | Owner |\n|---|---|\n| FR-18 | Not a table on GitHub | FE |", 1],
  ["```\n| FR-12 | an example | |\n```\n<!-- | FR-13 | later | | -->", 0],
]) {
  if (unowned(table).length !== bad) {
    console.error(`check-srs-owners: self-test failed for: ${table.split("\n").at(-1)}`);
    process.exit(1);
  }
}

const rows = unowned(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "docs", "SRS.md"), "utf8"));
if (rows.length) {
  console.error(`check-srs-owners: requirements without an owner (FE, BE or Both) in docs/SRS.md:\n${rows.join("\n")}`);
  process.exit(1);
}
console.log("check-srs-owners: ok");
