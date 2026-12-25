#!/usr/bin/env node
/**
 * Always-current gate for docs/api-clients/:
 * 1) generate from the inventory into a temporary folder; the files you have stay as they are
 * 2) fail if yours differ from those (drift), are missing or left over, leave out a request of the inventory, or lead to another path in one of their environments
 * 3) when ./artisan exists: fail if inventory ≠ framework route table (Laravel sketch)
 *
 * A generator of your own takes --out <folder> and writes there.
 *
 * Copy together with generate-api-clients.mjs into the scripts/ folder of the API implementation repo.
 * Adapt generatedGlobs / route filters to the product: a client your team does not use comes out of the list.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

function stripJsComments(source) {
  return String(source ?? "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\])\/\/.*$/gm, "$1");
}

function preRequestSetsXsrfHeader(script) {
  let code = stripJsComments(script);
  // A name for the cookie or the header (const cookie = 'XSRF-TOKEN') stands for its text.
  for (const [, name, text] of code.matchAll(/\b(?:const|let|var)\s+(\w+)\s*=\s*(['"]X(?:-X)?SRF-TOKEN['"])/g)) code = code.replace(new RegExp(`\\b${name}\\b(?!\\s*=)`, "g"), text);
  if (!/cookies\.get\(\s*['"]XSRF-TOKEN['"]\s*\)/.test(code)) return false;
  const tokenAt = code.search(/['"]X-XSRF-TOKEN['"]/);
  if (tokenAt < 0) return false;
  const near = code.slice(Math.max(0, tokenAt - 400), tokenAt + 400);
  return /\.(?:upsert|add|set)\s*\(/.test(near);
}

const args = process.argv.slice(2);
if (args.length && args.join() !== "--self-check") {
  console.error(`usage: check-api-clients.mjs [--self-check], got ${args.join(" ")}`);
  process.exit(2);
}
if (args.length) {
  const alias = "const token = pm.cookies.get('XSRF-TOKEN');\nconst { headers } = pm.request;\nheaders.upsert({ key: 'X-XSRF-TOKEN', value: token });";
  const literal = "const token = pm.cookies.get(\"XSRF-TOKEN\");\npm.request.headers.upsert({ key: \"X-XSRF-TOKEN\", value: token });";
  const commentOnly = "// pm.cookies.get('XSRF-TOKEN')\n// headers.upsert({ key: 'X-XSRF-TOKEN', value: token })";
  const named = "const cookieName = 'XSRF-TOKEN';\nconst token = res.cookies.get(cookieName);\npm.request.headers.upsert({ key: 'X-XSRF-TOKEN', value: token });";
  if (!preRequestSetsXsrfHeader(named) || preRequestSetsXsrfHeader(named.replace("get(cookieName)", "get('other')")) || !preRequestSetsXsrfHeader(alias) || !preRequestSetsXsrfHeader(literal) || preRequestSetsXsrfHeader(commentOnly)) {
    console.error("XSRF behavior self-check failed");
    process.exit(1);
  }
  console.log("check-api-clients: XSRF behavior self-check ok");
  process.exit(0);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientsDir = path.join(root, "docs", "api-clients");
const generateCandidates = [
  path.join(root, "scripts", "generate-api-clients.mjs"),
  path.join(root, "scripts", "gen-api-clients.mjs"),
];
const generate = generateCandidates.find((p) => fs.existsSync(p));
if (!generate) {
  console.error("missing scripts/generate-api-clients.mjs (or gen-api-clients.mjs)");
  process.exit(1);
}

const invPath = path.join(clientsDir, "inventory.json");
if (!fs.existsSync(invPath)) {
  console.error("missing docs/api-clients/inventory.json");
  process.exit(1);
}
let inventory;
try {
  inventory = JSON.parse(fs.readFileSync(invPath, "utf8"));
} catch (err) {
  console.error(`cannot read docs/api-clients/inventory.json (${err.message})`);
  process.exit(1);
}

const optional = "openapi/openapi.yaml"; // the same description again, for people who read YAML
const generatedGlobs = [
  "openapi/openapi.json",
  optional,
  "postman",
  "insomnia",
  "apidog/local.env",
];

/** The kit's examples may lie beside the real files; they prove nothing about them. */
const isExample = (name) => /\.(?:template|example)\./.test(name);

/** The files under rel that a generator writes, as paths from the folder of the clients. */
function filesUnder(dir, rel) {
  const stat = fs.statSync(path.join(dir, rel), { throwIfNoEntry: false });
  if (!stat) return [];
  if (stat.isFile()) return [rel];
  return fs.readdirSync(path.join(dir, rel)).sort().filter((name) => name !== "README.md" && !isExample(name)).flatMap((name) => filesUnder(dir, `${rel}/${name}`));
}
/** Git may write other line ends on Windows; that is no difference. */
const textOf = (dir, rel) => fs.readFileSync(path.join(dir, rel), "utf8").replaceAll("\r\n", "\n");

function normalizePath(p) {
  return p
    .replace(/^\/|\/$/g, "")
    .replace(/\{\{\s*(?:_\.)?([\w-]+)\s*\}\}/g, "{$1}")
    .replace(/\{[^}]+\}/g, "{}");
}

const keyOf = (method, p) => `${method.toUpperCase()} ${normalizePath(p)}`;
const requests = [inventory?.folders ?? []].flat().flatMap((folder) => folder?.requests ?? []); // the generator says what is wrong with their form
/** Clients resolve "..", also written %2e%2e, turn "\\" into "/" and take ":id" for a variable of their own, so such a path would lead somewhere else. */
function arrivesAsWritten(p) {
  const plain = String(p).replace(/[{}]/g, "");
  try {
    return !plain.includes("//") && !plain.includes("/:") && decodeURIComponent(new URL(`http://host${plain}`).pathname) === decodeURIComponent(plain);
  } catch {
    return false; // "%" without its two digits
  }
}
if (!requests.length) {
  console.error("docs/api-clients/inventory.json lists no request (folders[].requests[]), so there is nothing to generate or compare");
  process.exit(1);
}

/** A URL with the variable in front filled in. */
const filled = (url, variables) => url.replace(/^\{\{\s*(?:_\.)?([\w-]+)\s*\}\}/, (_, name) => variables.get(name) ?? "");
const hasHost = (url) => /^https?:\/\/[^/\\?#@{}\s]+(?:[/?#]|$)/.test(url) && URL.canParse(url.replace(/[{}]/g, ""));
/** The path a request goes to: the host, the query and the client's way to write a parameter go. */
function pathOf(url) {
  return url
    .replace(/[?#].*$/, "")
    .replace(/^(?:\w+:\/\/)?[^/\\]*/, "")
    .replace(/\/:([\w-]+)/g, "/{$1}");
}
const jsonAt = (rel) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(clientsDir, rel), "utf8"));
  } catch (err) {
    console.error(`docs/api-clients/${rel} is not JSON that a client can read (${err.message})`);
    process.exit(1);
  }
};
const jsonIn = (dir) => {
  const abs = path.join(clientsDir, dir);
  return (fs.existsSync(abs) ? fs.readdirSync(abs) : []).filter((n) => n.endsWith(".json") && !isExample(n)).map((n) => [n, jsonAt(`${dir}/${n}`)]);
};
const nowhere = []; // requests whose address nobody filled in
const otherPath = []; // requests that one environment sends somewhere else than the first
const invalid = [];
/** Whoever picks an environment must reach the same path in it. */
function keyIn(settings, client, name, method, url) {
  const [first, ...others] = settings.map(([, variables]) => keyOf(method, pathOf(filled(url, variables))));
  others.forEach((key, i) => {
    if (key !== first && hasHost(filled(url, settings[i + 1][1]))) otherPath.push(`${client} (${settings[i + 1][0]}): ${name} goes to /${key.split(" ")[1]}, but in ${settings[0][0]} to /${first.split(" ")[1]}`);
  });
  return first;
}
/** What each client holds, as keys of the same shape as the inventory's. */
const held = { openapi: new Set(), postman: new Set(), insomnia: new Set() };
/** The media types that the description gives the body of each request; one behind a $ref is not looked up. */
const described = new Map();
const essence = (type) => String(type).split(";")[0].trim().toLowerCase();
/** What is wrong with the body a client sends, given the type it goes out with (nothing for no body). */
function bodyProblem(key, type, ownHeader) {
  if (ownHeader !== undefined && type === undefined) return "a Content-Type without a body";
  if (!described.has(key)) return undefined; // the request is missing there, which is said below
  const { types, required } = described.get(key);
  if (!types) return undefined;
  if (type === undefined) return required ? `no body, but openapi.json asks for ${types.join(" or ")}` : undefined;
  const fits = types.some((t) => t === "*/*" || t === essence(type) || (t.endsWith("/*") && essence(type).startsWith(t.slice(0, -1))));
  return fits ? undefined : `a body sent as ${essence(type)}, but openapi.json says ${types.join(" or ") || "that there is none"}`;
}
for (const [, doc] of jsonIn("openapi").filter(([n]) => n === "openapi.json")) {
  const bases = (doc.servers ?? [{ url: "" }]).map((s) => pathOf(String(s.url).replace(/\{(\w+)\}/g, (_, name) => s.variables?.[name]?.default ?? "")).replace(/\/$/, ""));
  if (new Set(bases).size > 1) otherPath.push(`openapi: the servers have the paths ${bases.map((base) => base || "/").join(" and ")}`);
  for (const [p, item] of Object.entries(doc.paths ?? {})) {
    if (/[{}]/.test(p.replace(/\{[^{}/]+\}/g, ""))) invalid.push(`${p}: a path parameter without a name`);
    for (const [method, operation] of Object.entries(item).filter(([key]) => /^(?:get|put|post|delete|options|head|patch|trace)$/.test(key))) {
      const key = keyOf(method, (bases[0] ?? "") + p);
      held.openapi.add(key);
      const { requestBody } = operation;
      described.set(key, { types: requestBody?.$ref ? undefined : Object.keys(requestBody?.content ?? {}).map(essence), required: requestBody?.required });
      const responses = Object.values(operation.responses ?? {});
      if (!responses.length || responses.some((r) => !r.$ref && !r.description)) invalid.push(`${method.toUpperCase()} ${p}: no response, or one without a description`);
      const declared = [...(item.parameters ?? []), ...(operation.parameters ?? [])];
      const missing = [...p.matchAll(/\{([^{}/]+)\}/g)].filter(([, name]) => !declared.some((d) => d.$ref || (d.in === "path" && d.name === name)));
      if (missing.length) invalid.push(`${method.toUpperCase()} ${p}: ${missing.map(([shown]) => shown).join(", ")} is not among its parameters`);
    }
  }
}
// Runnable on import: nothing the client could derive is left for a human to add by hand.
const notRunnable = [];
/** A provider calls these with its own signature, never in the session of a person; every path that speaks of a webhook says which it is. */
const byProvider = new Set(requests.filter((r) => r.webhook === true).map((r) => keyOf(r.method, r.path)));
const byAnyone = new Set(requests.filter((r) => r.public === true).map((r) => keyOf(r.method, r.path)));
/** A part of a query as the server reads it: Postman sends "+" and an escape such as "%2B" as they stand. */
function received(text) {
  const plain = String(text).replaceAll("+", " ");
  try {
    return decodeURIComponent(plain);
  } catch {
    return plain; // "%" without its two digits
  }
}
/** Headers that sign somebody in; the provider's own signature is none of them. */
const signsIn = (list) => (list ?? []).filter((h) => !h.disabled && /^(?:(?:proxy-)?authorization|cookie|(?:x-)?(?:csrf|xsrf)-?token)$/i.test(String(h.key ?? h.name))).map((h) => h.key ?? h.name);
/** The variables that hold the token of a person: those a client signs in with. */
const tokensIn = (values) => values.flatMap((value) => String(value ?? "").match(/\{\{\s*[\w.-]+\s*\}\}/g) ?? []);
/** Where a request carries such a token beside its sign-in. */
function tokenProblems(tokens, address, rest, key) {
  const nameOf = (token) => token.replace(/[\s{}]/g, "").replace(/^_\./, "");
  const holds = (part) => tokensIn([JSON.stringify(part ?? "")]).find((found) => tokens.some((token) => nameOf(token) === nameOf(found)));
  const outside = byProvider.has(key) ? "a webhook" : byAnyone.has(key) && "a request without a sign-in";
  return [holds(address) && `${holds(address)} in the address, which logs and other sites keep`, outside && holds(rest) && `${holds(rest)}, the token of a person, on ${outside}`].filter(Boolean);
}
/** Variables whose value signs somebody in. Files here are committed, so their value stays on the computer that needs it. */
const SECRET_NAME = /token|secret|passw|(?<!by|com|tres|multi)pass$|pwd|credential|bearer|jwt|cookie|session$|authorization|basic[-_. ]?auth$|signature|(?:api|access|private|signing|encryption|license|auth|subscription)[-_. ]?key/i;
const isSecretName = (name) => SECRET_NAME.test(name.replace(/([a-z])([A-Z])/g, "$1_$2"));
const isFilled = (value) => !/^(?:\{\{[^{}]*\}\})?$/.test(String(value ?? "").trim());
/** Every value of an Insomnia environment, with the names above it; there they nest. */
const valuesIn = (value, name = "") => (value !== null && typeof value === "object" ? Object.entries(value).flatMap(([key, item]) => valuesIn(item, name ? `${name}.${key}` : key)) : [[name, value]]);
/** The name, the value and the mark "secret" of everything that a file of variables sets, whichever client wrote it. */
function settingsIn(rel) {
  if (/\.env(?:\.[\w-]+)?$/.test(rel)) return [...textOf(clientsDir, rel).matchAll(/^[ \t]*(?:export[ \t]+)?([^#=\n]+)=(.*)$/gm)].map(([, name, value]) => [name.trim(), value.replace(/(?:^|\s)#.*$/, "").trim().replace(/^(["'])(.*)\1$/, "$2")]);
  if (!rel.endsWith(".json")) return [];
  const doc = jsonAt(rel);
  const inPostman = [doc.values, doc.variable].flatMap((list) => (Array.isArray(list) ? list : [])).flatMap((v) => [v.value, v.initialValue, v.currentValue].map((value) => [String(v.key), value, v.type === "secret"]));
  return [...inPostman, ...(Array.isArray(doc.resources) ? doc.resources : []).filter((r) => r._type === "environment").flatMap((env) => valuesIn(env.data ?? {}))];
}
const secrets = new Set(["postman", "insomnia", "apidog"].flatMap((dir) => filesUnder(clientsDir, dir)).flatMap((rel) => settingsIn(rel).filter(([name, value, isMarked]) => (isMarked || isSecretName(name)) && isFilled(value)).map(([name]) => `${rel}: ${name}`))); // never the value, which would end up in the log
/** A header or a part of a query in the inventory signs in as well. A signature fits one body alone, and a page token, a number of tokens or the kind of a token opens nothing. */
const opensNothing = /signature(?!.*(?:secret|token|key))|(?:page|next|prev|previous|cursor|continuation|sync)[-_]?token$|tokens$|[-_]?(?:type|hint|count|limit|ttl|version|consent)$/i;
/** What a value holds beside its variables and the word in front of them: nothing in "Bearer {{token}}" or "session={{session}}". */
const isLiteral = (value) => typeof value !== "boolean" && /[^\s:;,"]/.test(String(value ?? "").trim().replace(/^@(?:uuid|attempt|secret)$|^[A-Za-z][\w-]*\s+(?=\S)/, "").replace(/(?:[\w.-]+=)?"?\{\{[^{}]*\}\}"?/g, ""));
const written = requests.flatMap((r) => [r.headers, r.query].flatMap((part) => Object.entries(part ?? {})).filter(([name, value]) => isSecretName(name) && !opensNothing.test(name) && isLiteral(value)).map(([name]) => `${r.method} ${r.path}: ${name}`)); // never the value here either
/** Names that only this computer or its own network answers to; there is no certificate for them. */
const isNearby = (host) => (host.startsWith("[") ? /^\[(?:::1\]|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/.test(host) : !host.includes(".")) || /^(?:127|10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.[\d.]+$|\.(?:localhost|local|test|internal)$/.test(host);
const inTheOpen = new Set(); // addresses to which a sign-in would travel unencrypted
function travels(client, name, address) {
  if (inventory.auth === undefined || inventory.auth === "none" || !hasHost(address)) return;
  const { protocol, hostname } = new URL(address.replace(/[{}]/g, ""));
  if (protocol === "http:" && !isNearby(hostname)) inTheOpen.add(`${client} (${name}): http://${hostname}`);
}
for (const rel of filesUnder(clientsDir, "apidog")) for (const [, value] of settingsIn(rel)) travels("apidog", rel.split("/").pop(), String(value ?? ""));
const headerIn = (list, name) => list?.find((h) => !h.disabled && String(h.key ?? h.name).toLowerCase() === name.toLowerCase())?.value; // a disabled one is not sent
for (const [, doc] of jsonIn("insomnia")) {
  const all = (doc.resources ?? []).filter((r) => r._type === "environment");
  /** An environment has the values of those above it, and its own win. */
  const valuesOf = (env, below = []) => {
    const above = below.includes(env) ? undefined : all.find((e) => e._id && e._id === env.parentId);
    return new Map([...(above ? valuesOf(above, [...below, env]) : []), ...Object.entries(env.data ?? {})]);
  };
  // One with others under it is only their base; each of the rest must be enough on its own.
  const picked = all.filter((env) => !all.some((e) => e.parentId && e.parentId === env._id));
  const settings = picked.length ? picked.map((env) => [env.name, valuesOf(env)]) : [["no environment", new Map()]];
  const tokens = tokensIn((doc.resources ?? []).map((r) => r.authentication?.token));
  for (const r of doc.resources ?? []) {
    if (r._type !== "request") continue;
    for (const [name, variables] of settings) {
      if (!hasHost(filled(r.url, variables))) nowhere.push(`insomnia (${name}): ${r.name}: ${r.url}`);
      travels("insomnia", name, filled(r.url, variables));
    }
    const key = keyIn(settings, "insomnia", r.name, r.method, r.url);
    held.insomnia.add(key);
    const ownHeader = headerIn(r.headers, "Content-Type");
    const hasBody = Boolean(r.body?.mimeType || r.body?.text || r.body?.params?.length);
    const problems = [bodyProblem(key, hasBody ? (ownHeader ?? r.body.mimeType ?? "a body without a type") : undefined, ownHeader)];
    if (byProvider.has(key)) {
      if (r.settingSendCookies !== false) problems.push("the cookies of the session on a webhook (settingSendCookies: false keeps them out)");
      const signIn = [...signsIn(r.headers), ...(r.authentication?.type && r.authentication.type !== "none" && !r.authentication.disabled ? [r.authentication.type] : [])];
      if (signIn.length) problems.push(`a sign-in on a webhook (${signIn.join(", ")})`);
    }
    problems.push(...tokenProblems(tokens, [r.url, r.parameters], [r.headers, r.body], key));
    if (problems.some(Boolean)) notRunnable.push(`insomnia: ${r.name}: ${problems.filter(Boolean).join(", ")}`);
  }
}

// Set inventory.auth = "cookie-session" for Sanctum-style SPAs; Bearer products skip the session checks.
const cookieSession = inventory.auth === "cookie-session";
/** Collection v2.1 folders nest; a request is any item with `request`. One without a sign-in of its own takes that of its folder or of the collection. */
function* postmanRequests(items, above) {
  for (const item of items ?? []) {
    if (item.request) yield [item, item.request.auth ?? above];
    else yield* postmanRequests(item.item, item.auth ?? above);
  }
}
const FORMS = { formdata: "multipart/form-data", urlencoded: "application/x-www-form-urlencoded" };
const postmanFiles = jsonIn("postman");
const environments = postmanFiles.filter(([, file]) => file.values);
for (const [, collection] of postmanFiles) {
  if (!collection.item) continue; // an environment
  // Each environment must be enough on its own: whoever picks it gets no value from another one.
  const settings = (environments.length ? environments : [["no environment", { values: [] }]]).map(([name, env]) => [name, new Map([...(collection.variable ?? []), ...env.values].filter((v) => v.enabled !== false).map((v) => [v.key, String(v.value ?? "")]))]);
  const bearers = [collection.auth, ...[...postmanRequests(collection.item, collection.auth)].map(([, signIn]) => signIn)].filter((signIn) => signIn?.type === "bearer");
  const tokens = tokensIn(bearers.flatMap(({ bearer }) => [bearer ?? []].flat().map((part) => part.value ?? part.token)));
  for (const [item, signIn] of postmanRequests(collection.item, collection.auth)) {
    const { method = "GET", header = [], url, body } = item.request;
    const raw = typeof url === "string" ? url : url?.raw ?? "";
    for (const [name, variables] of settings) {
      if (!hasHost(filled(raw, variables))) nowhere.push(`postman (${name}): ${item.name}: ${raw}`);
      travels("postman", name, filled(raw, variables));
    }
    const key = keyIn(settings, "postman", item.name, method, raw);
    held.postman.add(key);
    const ownHeader = headerIn(header, "Content-Type");
    const mode = body?.mode === "none" || (body?.mode === "raw" && !body.raw) ? undefined : body?.mode;
    const problems = [];
    if (byProvider.has(key)) {
      if (!item.protocolProfileBehavior?.disableCookies) problems.push("the cookies of the session on a webhook (protocolProfileBehavior.disableCookies keeps them out)");
      const signedIn = [...signsIn(header), ...(signIn && signIn.type !== "noauth" ? [signIn.type] : [])];
      if (signedIn.length) problems.push(`a sign-in on a webhook (${signedIn.join(", ")})`);
    }
    problems.push(...tokenProblems(tokens, url, [header, body], key));
    for (const e of item.event ?? []) {
      try {
        new vm.Script(`(async () => {${[].concat(e.script?.exec ?? []).join("\n")}\n})`); // read, never run
      } catch (err) {
        problems.push(`a ${e.listen} script that does not parse (${err.message})`);
      }
    }
    // Some tools read the raw address, others its parts; both must ask for the same thing.
    const asked = (url?.query ?? []).filter((q) => !q.disabled).map((q) => [q.key, q.value ?? ""].map(received));
    const inRaw = [...new URLSearchParams(raw.replace(/#.*$/, "").split("?").slice(1).join("?"))];
    if (asked.length && JSON.stringify(asked) !== JSON.stringify(inRaw)) problems.push("a raw address whose query is not the one of its parts");
    // Postman writes the header of both kinds of form itself; the multipart one holds a boundary that only it knows.
    if (FORMS[mode] && ownHeader !== undefined) problems.push("a Content-Type of its own on a form, which Postman writes itself");
    else if (mode && !FORMS[mode] && ownHeader === undefined) problems.push("Content-Type");
    else problems.push(...[bodyProblem(key, mode && (FORMS[mode] ?? ownHeader), ownHeader)].filter(Boolean));
    if (cookieSession && !byProvider.has(key)) {
      if (headerIn(header, "Origin") === undefined) problems.push("Origin");
      const unsafe = ["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase());
      // A comment mentioning XSRF is not runnable: require code that copies the cookie into the header.
      const xsrf = (item.event ?? []).some((e) => {
        if (e.listen !== "prerequest" || e.disabled) return false;
        const script = [].concat(e.script?.exec ?? []).join("\n");
        return preRequestSetsXsrfHeader(script);
      });
      if (unsafe && !xsrf) problems.push("XSRF pre-request");
    }
    if (problems.length) notRunnable.push(`postman: ${item.name}: ${problems.join(", ")}`);
  }
}
if (inTheOpen.size) {
  console.error("Environments that would send a sign-in over an unencrypted connection; write https:// for a host that is not on this computer or its network:");
  for (const address of inTheOpen) console.error(" -", address);
  process.exit(1);
}
if (secrets.size) {
  console.error("Secrets in files that go into git. Empty the value here, keep it in your client (Postman's local value, Insomnia's private environment), and replace the secret if it was ever committed:");
  for (const secret of secrets) console.error(" -", secret);
  process.exit(1);
}
if (written.length) {
  console.error("Secrets in docs/api-clients/inventory.json, which goes into git. Write \"@secret\" there, which becomes a variable of the environment, keep its value in your client, and replace the secret if it was ever committed:");
  for (const w of written) console.error(" -", w);
  process.exit(1);
}
const unmarked = requests.filter((r) => r.webhook === undefined && /webhook/i.test(r.path));
if (unmarked.length) {
  console.error(`Requests in inventory.json that speak of a webhook and do not say who calls it ("webhook": true for a provider, false for a person who signed in): ${unmarked.map((r) => `${r.method} ${r.path}`).join(", ")}`);
  process.exit(1);
}
const astray = [...new Set([...requests.map((r) => r.path), ...(inventory.csrfPath === undefined ? [] : [inventory.csrfPath])])].filter((p) => !arrivesAsWritten(p));
if (astray.length) {
  console.error(`Paths in inventory.json that a client changes before it sends them ("//", "/../", also written %2e, "\\", a "%" without two digits, or "/:id", which is written "/{id}"): ${astray.join(", ")}`);
  process.exit(1);
}
if (nowhere.length) {
  console.error("Requests without an address: give the variable in front of the path a value such as http://localhost:8000 in every environment:");
  for (const n of nowhere) console.error(" -", n);
  process.exit(1);
}
if (otherPath.length) {
  console.error("Requests that lead to another path in one of the environments: an address is the host alone, such as https://staging.example.com, and the path stands in the request:");
  for (const o of otherPath) console.error(" -", o);
  process.exit(1);
}
if (invalid.length) {
  console.error("openapi/openapi.json is not a valid description (OpenAPI 3.1):");
  for (const i of invalid) console.error(" -", i);
  process.exit(1);
}
if (notRunnable.length) {
  console.error("Requests not runnable on import (see 07-judgment/api-clients.md § Runnable on import):");
  for (const n of notRunnable) console.error(" -", n);
  process.exit(1);
}

const made = fs.mkdtempSync(path.join(os.tmpdir(), "api-clients-"));
process.on("exit", () => fs.rmSync(made, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
const gen = spawnSync(process.execPath, [generate, "--out", made], { cwd: root, encoding: "utf8" });
if (gen.status !== 0) {
  console.error(gen.stdout || "", gen.stderr || "");
  process.exit(gen.status ?? 1);
}
const drifted = generatedGlobs.flatMap((rel) => filesUnder(made, rel)).filter((rel) => !fs.existsSync(path.join(clientsDir, rel)) || textOf(made, rel) !== textOf(clientsDir, rel));
if (drifted.length) {
  console.error("API client packs are stale. Run: node scripts/generate-api-clients.mjs && commit.");
  console.error("Drifted:", drifted.join(", "));
  process.exit(1);
}
// A generator that writes nothing changes nothing either, so the files must be there and hold every request.
const lost = generatedGlobs.filter((rel) => rel !== optional && !filesUnder(clientsDir, rel).length);
const lacking = generatedGlobs.filter((rel) => lost.includes(rel) || (rel !== optional && !filesUnder(made, rel).length)).map((rel) => `${rel}: the generator wrote nothing here (it must write into the folder given with --out)`);
for (const [client, keys] of Object.entries(held)) {
  if (!generatedGlobs.some((rel) => rel.split("/")[0] === client) || lost.some((rel) => rel.startsWith(client))) continue;
  for (const r of requests) if (!keys.has(keyOf(r.method, r.path))) lacking.push(`${client}: ${r.method} ${r.path} is not in it`);
}
if (lacking.length) {
  console.error("API client packs are incomplete; fix scripts/generate-api-clients.mjs:");
  for (const l of lacking) console.error(" -", l);
  process.exit(1);
}

// What nobody generates any more stays importable, with paths from another time. An environment of your own holds no request, so it may stay.
const isEnvironment = (rel) => {
  if (!rel.endsWith(".json")) return false;
  const doc = jsonAt(rel);
  return (Array.isArray(doc.values) && !doc.item) || (Array.isArray(doc.resources) && doc.resources.every((r) => ["workspace", "environment"].includes(r._type)));
};
const leftOver = ["openapi", "postman", "insomnia", "apidog"].flatMap((dir) => filesUnder(clientsDir, dir)).filter((rel) => /\.(?:json|ya?ml)$/i.test(rel) && !fs.existsSync(path.join(made, rel)) && !isEnvironment(rel));
if (leftOver.length) {
  console.error("Files in docs/api-clients/ that scripts/generate-api-clients.mjs does not write, so nothing keeps them true. Delete them, or let the generator write them:");
  for (const l of leftOver) console.error(" -", l);
  process.exit(1);
}

const artisanPath = path.join(root, "artisan");
if (!fs.existsSync(artisanPath)) {
  console.log("check-api-clients: packs current (no artisan — skip route parity)");
  process.exit(0);
}

const routes = spawnSync("php artisan route:list --json", {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 10 * 1024 * 1024,
  shell: true,
  env: process.env,
});
if (routes.status !== 0) {
  console.error("php artisan route:list --json failed");
  console.error(routes.stderr || routes.stdout);
  process.exit(routes.status ?? 1);
}

let routeJson = (routes.stdout || "").trim();
if (!routeJson.startsWith("[")) {
  const start = routeJson.indexOf("[");
  const end = routeJson.lastIndexOf("]");
  if (start < 0 || end < 0) {
    console.error("could not parse route:list JSON");
    console.error(routeJson.slice(0, 2000));
    process.exit(1);
  }
  routeJson = routeJson.slice(start, end + 1);
}

const artisan = JSON.parse(routeJson);
const routeKeys = new Set();
for (const row of artisan) {
  const methods = String(row.method || "")
    .split("|")
    .map((m) => m.trim().toUpperCase())
    .filter(Boolean);
  const uri = normalizePath(String(row.uri || ""));
  for (const m of methods) routeKeys.add(`${m} ${uri}`);
}

const missing = requests.filter((r) => !routeKeys.has(keyOf(r.method, r.path))).map((r) => `${r.method} ${r.path}`);
if (missing.length) {
  console.error("Inventory paths missing from artisan routes:");
  for (const m of missing) console.error(" -", m);
  process.exit(1);
}

// Adapt the prefixes to a product whose API lives elsewhere.
const apiRoutes = [...routeKeys].filter((k) => {
  const routePath = k.split(" ").slice(1).join(" ");
  if (k.startsWith("HEAD ") && routeKeys.has(k.replace("HEAD", "GET"))) return false; // the framework answers it for every GET
  if (routePath.startsWith("storage/") || routePath === "up" || routePath === "/") return false;
  return (
    routePath.startsWith("api/") ||
    routePath === "sanctum/csrf-cookie" ||
    routePath.startsWith("webhooks/")
  );
});
const inventoryKeys = new Set(requests.map((r) => keyOf(r.method, r.path)));
const uncovered = apiRoutes.filter((k) => !inventoryKeys.has(k) && !k.includes(" __probe/"));
if (uncovered.length) {
  console.error("Framework API routes missing from inventory:");
  for (const u of uncovered.slice(0, 40)) console.error(" -", u);
  process.exit(1);
}

console.log("check-api-clients: packs current + route parity ok");
