#!/usr/bin/env node
/**
 * Proves that templates/implementation/scripts/generate-api-clients.mjs reads a JSON Schema as the standard does:
 * it runs the generator itself on the 2020-12 cases of the official suite (json-schema-org/JSON-Schema-Test-Suite).
 *
 * Usage: node scripts/prove-json-schema.mjs <clone of the suite>
 * A good example has to pass and a wrong one has to be refused. Turned away may be only what the README of docs/api-clients/ says:
 * a word that is not compared, and a number with more digits than JSON readers keep.
 * Factory CI runs it on the commit pinned there. It is no part of verify.mjs, because it needs the clone.
 * Exit 0 = every case, 1 = a case went wrong, 2 = no suite.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIALECT = 2020;
const NOT_COMPARED = /has the word "(?:\$(?:ref|id|anchor|defs|dynamicRef|dynamicAnchor|schema)|unevaluated(?:Items|Properties))", which is not compared/;
const ROUNDED = /a number with more digits than JSON readers keep/;
const REFUSED = /The example and the schema describe the same request/;
const [suite, ...more] = process.argv.slice(2);
const cases = path.join(suite ?? "", "validation", "tests");
if (!suite || more.length || !fs.existsSync(path.join(cases, "oneOf.json"))) {
  console.error("usage: node scripts/prove-json-schema.mjs <clone of json-schema-org/JSON-Schema-Test-Suite>");
  process.exit(2);
}

/** The suite marks which releases a case is for: "6,<=2019" is draft 6 to 2019-09, a number alone is that one and later. */
function isForDialect(marks = "") {
  let holds = true;
  for (const [, sign, release] of marks.matchAll(/(<=|=)?(\d+)/g)) {
    holds = sign === "<=" ? DIALECT <= release : sign ? DIALECT === Number(release) : DIALECT >= release;
    if (DIALECT <= release) break;
  }
  return holds;
}

const jobs = [];
for (const file of fs.readdirSync(cases).filter((name) => name.endsWith(".json"))) {
  for (const group of JSON.parse(fs.readFileSync(path.join(cases, file), "utf8")).tests) {
    const tests = group.tests.filter((test) => isForDialect(group.compatibility) && isForDialect(test.compatibility) && ![group.tags, test.tags].flat().includes("format-assertion"));
    // The inventory takes an object as a schema, so true and false stand in one that says nothing else.
    const schema = typeof group.schema === "boolean" ? { allOf: [group.schema] } : group.schema;
    const good = tests.filter((test) => test.valid);
    // The generator stops at the first wrong example, so each of those needs a run of its own.
    if (good.length) jobs.push({ name: `${file}: ${group.description}`, schema, tests: good, wants: "taken" });
    for (const test of tests.filter((one) => !one.valid)) jobs.push({ name: `${file}: ${group.description}`, schema, tests: [test], wants: "refused" });
  }
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "json-schema-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
const count = { taken: 0, refused: 0, "turned away": 0 };
const wrong = [];
/** Works through the jobs in a repository of its own, beside the other workers. */
async function work(place) {
  const generator = path.join(tmp, String(place), "scripts", "generate-api-clients.mjs");
  const inventory = path.join(tmp, String(place), "docs", "api-clients", "inventory.json");
  for (const file of [generator, inventory]) fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates", "implementation", "scripts", "generate-api-clients.mjs"), generator);
  for (let job = jobs.pop(); job; job = jobs.pop()) {
    const requests = job.tests.map((test, i) => ({ name: `Case ${i}`, method: "POST", path: `/case/${i}`, body: test.data, schema: job.schema }));
    fs.writeFileSync(inventory, JSON.stringify({ folders: [{ name: "Suite", requests }] }));
    const { status, said } = await new Promise((resolve) => {
      const child = spawn(process.execPath, [generator], { stdio: ["ignore", "ignore", "pipe"] });
      let text = "";
      child.stderr.setEncoding("utf8").on("data", (part) => (text += part));
      child.on("error", (err) => resolve({ status: 1, said: err.message }));
      child.on("close", (code) => resolve({ status: code, said: text }));
    });
    // A number that is turned away concerns one example; the others of its run get their own.
    if (status !== 0 && ROUNDED.test(said) && job.tests.length > 1) {
      jobs.push(...job.tests.map((test) => ({ ...job, tests: [test] })));
      continue;
    }
    const outcome = status === 0 ? "taken" : NOT_COMPARED.test(said) || ROUNDED.test(said) ? "turned away" : REFUSED.test(said) ? "refused" : "failed";
    if (outcome === "turned away" || outcome === job.wants) count[outcome] += job.tests.length;
    else wrong.push(`${job.name}: ${job.tests.map((test) => test.description).join(" | ")}: ${outcome} ${said.trim()}`);
  }
}
await Promise.all(Array.from({ length: Math.min(os.availableParallelism(), 8) }, (_, place) => work(place)));
for (const line of wrong) console.error(`FAIL  ${line}`);
// Enough of both kinds, or the suite has another layout by now and this proves nothing.
const isEnough = count.taken > 500 && count.refused > 300;
if (!isEnough) console.error("FAIL  too few cases were found; has the suite changed its layout?");
console.log(`prove-json-schema: ${count.taken} good examples taken, ${count.refused} wrong ones refused, ${count["turned away"]} turned away for a word or a number that is not compared, ${wrong.length} read wrongly`);
process.exit(wrong.length || !isEnough ? 1 : 0);
