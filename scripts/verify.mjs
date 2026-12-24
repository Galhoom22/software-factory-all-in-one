#!/usr/bin/env node
/**
 * Every gate of this kit in one command: `npm test`, `prepublishOnly`, a release and the npm workflow all run this,
 * so none of them can pass with a shorter list than CI. The list is the folder: each scripts/check-*.mjs is a gate.
 * Exit 0 = every gate passed.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.argv.length > 2) {
  console.error("usage: node scripts/verify.mjs   (no options; run one gate by its own name)");
  process.exit(2);
}
const SCRIPTS = path.dirname(fileURLToPath(import.meta.url));
const KIT = path.dirname(SCRIPTS);
const ARGS = { "check-lessons.mjs": ["--dir", "templates/docs/learning-from-mistakes"] };
const ALIAS = "check-playbook-freshness.mjs"; // the old name of check-structure.mjs

const gates = fs.readdirSync(SCRIPTS).filter((f) => /^check-.+\.mjs$/.test(f) && f !== ALIAS);
const results = await Promise.all(
  gates.map(
    (gate) =>
      new Promise((resolve) => {
        const child = spawn(process.execPath, [path.join(SCRIPTS, gate), ...(ARGS[gate] ?? [])], { cwd: KIT });
        let output = "";
        for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (text) => (output += text));
        child.on("error", (err) => resolve({ gate, ok: false, output: err.message }));
        child.on("close", (code) => resolve({ gate, ok: code === 0, output }));
      }),
  ),
);
for (const { gate, ok, output } of results) {
  console.log(ok ? `PASS  ${gate}` : `FAIL  ${gate}\n${output.trimEnd()}`);
  // A part that could not run here is said, never counted as proved.
  for (const line of ok ? output.split("\n").filter((l) => l.startsWith("SKIP")) : []) console.log(`  ${line.trimEnd()}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `verify: ${failed} of ${gates.length} gates failed` : `verify: all ${gates.length} gates passed`);
process.exit(failed ? 1 : 0);
