#!/usr/bin/env node
/**
 * Print the CHANGELOG.md section of one release, for GitHub release notes (zero dependencies), or write it to a file.
 * Let the script write the file: `>` in Windows PowerShell saves UTF-16, which GitHub shows as garbage.
 *
 *   node scripts/release-notes.mjs 1.0.0 ../notes-1.0.0.md   (outside the package, or npm would ship it)
 *   gh release create v1.0.0 --target <main-sha> --title "v1.0.0" --notes-file ../notes-1.0.0.md
 *
 * Exit 0 = section printed or written, 1 = no such section or it is empty, 2 = usage error.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KIT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const version = (process.argv[2] || "").replace(/^v/, "");
const target = process.argv[3];
if (!/^\d+\.\d+\.\d+$/.test(version) || process.argv.length > 4 || (target && !path.relative(KIT, path.resolve(target)).startsWith("..") && !path.isAbsolute(path.relative(KIT, path.resolve(target))))) {
  console.error("usage: node scripts/release-notes.mjs X.Y.Z [file outside the package]; nothing was written");
  process.exit(2);
}
const file = path.join(KIT, "CHANGELOG.md");
const lines = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n");
const start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
if (start < 0) {
  console.error(`release-notes: CHANGELOG.md has no section for ${version}`);
  process.exit(1);
}
let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
if (end < 0) end = lines.length;
// The CHANGELOG footer ([Unreleased]: … and [X.Y.Z]: … references) is not release notes; other link definitions are kept.
const footer = /^\[(?:Unreleased|\d+\.\d+\.\d+)\]:\s*https?:\/\//;
const section = lines.slice(start + 1, end).filter((l) => !footer.test(l));
const body = section.join("\n").trim();
// A section that holds only link definitions has no visible notes.
const visible = section.filter((l) => !/^\[[^\]]+\]:\s*\S/.test(l)).join("\n").trim();
if (!visible) {
  console.error(`release-notes: the ${version} section of CHANGELOG.md is empty`);
  process.exit(1);
}
// On a release page a relative link leads nowhere, so each one points at the file as it stands under this tag. Code stays as it is.
const { repository } = JSON.parse(fs.readFileSync(path.join(KIT, "package.json"), "utf8"));
const home = repository.url.replace(/^git\+|\.git$/g, "");
const notes = body.replace(/(`+)[^]*?\1|\]\((?!https?:|mailto:|#)/g, (part, code) => (code ? part : `](${home}/blob/v${version}/`));
if (target) fs.writeFileSync(target, `${notes}\n`);
else console.log(notes);
