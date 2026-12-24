#!/usr/bin/env node
/**
 * Writes every file of docs/api-clients/ that people import, from one list: docs/api-clients/inventory.json.
 * OpenAPI 3.1 (openapi/openapi.json), Postman collection v2.1 and environment, Insomnia export (format 4), Apidog variables.
 *
 * Usage: node scripts/generate-api-clients.mjs     (then commit the result; check-api-clients.mjs compares it in CI)
 *        node scripts/generate-api-clients.mjs --out <folder>     writes there instead; this is how the check compares
 * Start from docs/api-clients/inventory.example.json; the README beside it explains each field.
 * The same inventory always gives the same bytes. Exit 0 = written, 1 = the inventory cannot be used.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

const clients = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "api-clients");
const fail = (msg) => {
  console.error(`generate-api-clients: ${msg}`);
  process.exit(1);
};

const [option, target = clients, ...more] = process.argv.slice(2);
if (option !== undefined && (option !== "--out" || target === clients || more.length)) fail(`takes only --out <folder>, got ${process.argv.slice(2).join(" ")}; nothing was written`);

let inventory;
try {
  inventory = JSON.parse(fs.readFileSync(path.join(clients, "inventory.json"), "utf8"), (name, value) => {
    if (Number.isInteger(value) && !Number.isSafeInteger(value)) throw new Error(`${name} is about ${value}, a number with more digits than JSON readers keep, so another one would go out; write it as a text`);
    return value;
  });
} catch (err) {
  fail(`cannot read docs/api-clients/inventory.json (${err.message})`);
}
const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
if (!isMap(inventory) || !Array.isArray(inventory.folders ?? [])) fail("the inventory is an object with a list of folders");
/** A misspelt field would be left out without a word. "$schema" and names with "_" in front are yours. */
function onlyKnown(what, value, known) {
  if (!isMap(value)) fail(`${what} is an object, not ${JSON.stringify(value)}`);
  const other = Object.keys(value).filter((name) => !/^[_$]/.test(name) && !known.includes(name));
  if (other.length) fail(`${what} has the unknown field ${other.join(", ")}; it knows ${known.join(", ")}`);
}
const isText = (value) => typeof value === "string" && value.trim() !== "";
onlyKnown("the inventory", inventory, ["title", "version", "auth", "baseUrl", "frontendUrl", "csrfPath", "sessionCookie", "folders"]);
const { title = "API", version = "1.0.0", auth = "none", folders = [] } = inventory;
const { baseUrl = "http://localhost:8000", frontendUrl = "http://localhost:3000", csrfPath = "/sanctum/csrf-cookie", sessionCookie = "session" } = inventory;
const JSON_TYPE = /^application\/(?:[\w.+-]+\+)?json(?=\s*(?:;|$))/i;
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
if (!["cookie-session", "bearer", "none"].includes(auth)) fail(`auth must be cookie-session, bearer or none, not "${auth}"`);
for (const [name, url] of Object.entries({ baseUrl, frontendUrl })) if (!/^https?:\/\/[^/\\?#@{}\s]+$/.test(url) || !URL.canParse(url)) fail(`${name} is an address without a path, a user or a password, such as http://localhost:8000`);
/** Clients resolve "..", also written %2e%2e, and turn "\\" into "/", so such a path would lead somewhere else. */
function arrivesAsWritten(p) {
  const plain = p.replace(/[{}]/g, "");
  try {
    return !p.includes("//") && decodeURIComponent(new URL(`http://host${plain}`).pathname) === decodeURIComponent(plain);
  } catch {
    return false; // "%" without its two digits
  }
}
if (!/^\/[^?#\s]*$/.test(csrfPath) || !arrivesAsWritten(csrfPath)) fail(`csrfPath is a path such as /sanctum/csrf-cookie, not "${csrfPath}"`);
if (![title, version, sessionCookie].every(isText)) fail('title, version and sessionCookie are texts, such as "1.0.0"');
if (!/^[!#$%&'*+.^_`|~\w-]+$/.test(sessionCookie)) fail(`sessionCookie is the name of a cookie, without spaces and signs such as ";", not "${sessionCookie}"`);
for (const f of folders) {
  onlyKnown("a folder", f, ["name", "requests"]);
  if (!Array.isArray(f.requests ?? [])) fail(`the requests of the folder "${f.name}" are a list`);
}
const names = folders.map((f) => f.name);
if (names.some((name, i) => !isText(name) || names.indexOf(name) !== i)) fail("every folder needs a name of its own");
if (!folders.some((f) => f.requests?.length)) fail("the inventory lists no request (folders[].requests[])");
const kindOf = (value) => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value);
/** Counted in whole steps: as a division, 1000000.19 / 0.01 leaves a rest that is not there. */
function isMultiple(value, step) {
  const [a, b] = [value, step].map((number) => {
    const [digits, exponent = 0] = String(number).split("e");
    const [whole, fraction = ""] = digits.split(".");
    return { units: BigInt(whole + fraction), places: fraction.length - Number(exponent) };
  });
  const places = Math.max(a.places, b.places);
  const inUnits = ({ units, places: own }) => units * 10n ** BigInt(places - own);
  return inUnits(a) % inUnits(b) === 0n;
}
/** What a schema says of one kind of value; it says nothing of another kind. */
const LIMITS = {
  minimum: ["number", (v, limit) => v >= limit],
  maximum: ["number", (v, limit) => v <= limit],
  exclusiveMinimum: ["number", (v, limit) => v > limit],
  exclusiveMaximum: ["number", (v, limit) => v < limit],
  minLength: ["string", (v, limit) => [...v].length >= limit],
  maxLength: ["string", (v, limit) => [...v].length <= limit],
  pattern: ["string", (v, pattern) => new RegExp(pattern, "u").test(v)],
  minItems: ["array", (v, limit) => v.length >= limit],
  maxItems: ["array", (v, limit) => v.length <= limit],
  uniqueItems: ["array", (v, wanted) => !wanted || v.every((item, i) => v.findIndex((other) => isDeepStrictEqual(other, item)) === i)],
  multipleOf: ["number", isMultiple],
  minProperties: ["object", (v, limit) => Object.keys(v).length >= limit],
  maxProperties: ["object", (v, limit) => Object.keys(v).length <= limit],
};
/** A form sends text, so 5 and "5" are the same there: each field is whatever its schema can read it as. */
class Field {
  constructor(value) {
    this.readings = [value, String(value), /^(?:true|false|-?(?:0|[1-9]\d*)(?:\.\d+)?)$/.test(value) ? JSON.parse(value) : value];
  }
}
/** The words that are not compared. What holds as far as it was read may still break one of them. */
const UNREAD = /"(?:format|\$ref|\$dynamicRef|unevaluated\w+)":/;
/** True only when nothing is left open: no word unread, and no field of a form that fits in one reading only. */
function surelyFits(value, schema) {
  return !UNREAD.test(JSON.stringify(schema)) && [0, 1, 2].every((i) => !misfit(readAs(value, i), schema, ""));
}
/** The value with every field of a form in one of its three readings. */
function readAs(value, i) {
  if (value instanceof Field) return value.readings[i];
  if (Array.isArray(value)) return value.map((item) => readAs(item, i));
  return isMap(value) ? Object.fromEntries(Object.entries(value).map(([name, item]) => [name, readAs(item, i)])) : value;
}
/** The names of the fields that a schema has or requires, at any depth. */
function namesIn(schema) {
  if (schema === null || typeof schema !== "object") return [];
  const own = isMap(schema) ? [...Object.keys(isMap(schema.properties) ? schema.properties : {}), ...(Array.isArray(schema.required) ? schema.required : [])] : [];
  return [...own, ...Object.values(schema).flatMap(namesIn)];
}
/** A form as the server reads it: "tags[]" and "tags[0]" are elements of a list, "user[name]" is a field of an object. A name that the schema writes with its brackets stays whole. */
function fieldsOf(form, schema) {
  const written = namesIn(schema);
  const root = {};
  for (const [name, value] of Object.entries(form)) {
    const isWhole = written.includes(name) || !/^[^[\]]+(?:\[[^[\]]*\])+$/.test(name);
    const steps = isWhole ? [name] : name.split("[").map((step) => step.replace(/\]$/, ""));
    let at = root;
    for (const [i, step] of steps.entries()) {
      const key = step || String(Object.keys(at).length);
      if (i === steps.length - 1) at[key] = new Field(value);
      else at = Object.hasOwn(at, key) && !(at[key] instanceof Field) ? at[key] : (at[key] = {});
    }
  }
  const withLists = (part) => {
    if (part instanceof Field) return part;
    const inside = Object.entries(part).map(([key, item]) => [key, withLists(item)]);
    return inside.every(([key]) => /^\d+$/.test(key)) ? inside.map(([, item]) => item) : Object.fromEntries(inside);
  };
  return Object.fromEntries(Object.entries(root).map(([name, part]) => [name, withLists(part)]));
}
const listOf = (value) => [value ?? []].flat();
/** The first place where an example breaks the schema written for it, or "". Formats and references stay with the tests of the API. */
function misfit(value, schema, at) {
  if (schema === false) return `${at} is not in the schema`;
  if (!isMap(schema)) return "";
  if (value instanceof Field) {
    const found = value.readings.map((reading) => misfit(reading, schema, at));
    return found.includes("") ? "" : found[0];
  }
  const kind = kindOf(value);
  const types = listOf(schema.type);
  if (types.length && !types.some((type) => type === kind || (type === "integer" && Number.isInteger(value)))) return `${at} is of type ${kind}, but the schema says ${types.join(" or ")}`;
  const isSame = (other) => [0, 1, 2].some((i) => isDeepStrictEqual(other, readAs(value, i)));
  if ((schema.enum && !listOf(schema.enum).some(isSame)) || (Object.hasOwn(schema, "const") && !isSame(schema.const))) return `${at} is none of the values in the schema`;
  const broken = Object.entries(LIMITS).find(([word, [of, holds]]) => schema[word] !== undefined && of === kind && !holds(value, schema[word]));
  if (broken) return `${at} breaks ${broken[0]} ${schema[broken[0]]} of the schema`;
  if (["anyOf", "oneOf"].some((word) => schema[word] && !listOf(schema[word]).some((choice) => !misfit(value, choice, at)))) return `${at} fits none of the choices in the schema`;
  if (listOf(schema.oneOf).filter((choice) => surelyFits(value, choice)).length > 1) return `${at} fits more than one choice of oneOf in the schema`;
  if (schema.not !== undefined && surelyFits(value, schema.not)) return `${at} is what the schema rules out with "not"`;
  const inside = listOf(schema.allOf).map((part) => [value, part, at]);
  if (schema.if !== undefined) {
    if (misfit(value, schema.if, at)) inside.push([value, schema.else, at]);
    else if (surelyFits(value, schema.if)) inside.push([value, schema.then, at]);
  }
  if (kind === "array") {
    const { prefixItems = [], items, contains, minContains = 1, maxContains = Infinity } = schema;
    inside.push(...value.map((item, i) => [item, i < prefixItems.length ? prefixItems[i] : items, `${at}[${i}]`]));
    if (contains !== undefined && (value.filter((item) => !misfit(item, contains, at)).length < minContains || value.filter((item) => surelyFits(item, contains)).length > maxContains)) return `${at} breaks contains of the schema`;
  }
  if (kind === "object") {
    const absent = listOf(schema.required).find((name) => !Object.hasOwn(value, name));
    if (absent !== undefined) return `${at} has no "${absent}", which the schema requires`;
    const { properties = {}, patternProperties = {}, additionalProperties, propertyNames, dependentRequired = {}, dependentSchemas = {} } = schema;
    for (const [name, item] of Object.entries(value)) {
      const says = [...(Object.hasOwn(properties, name) ? [properties[name]] : []), ...Object.entries(patternProperties).filter(([pattern]) => new RegExp(pattern, "u").test(name)).map(([, part]) => part)];
      inside.push(...(says.length ? says : [additionalProperties]).map((part) => [item, part, `${at}.${name}`]), [name, propertyNames, `the name ${at}.${name}`]);
      const partner = Object.hasOwn(dependentRequired, name) && listOf(dependentRequired[name]).find((other) => !Object.hasOwn(value, other));
      if (partner) return `${at} has "${name}" without "${partner}", which the schema requires beside it`;
      if (Object.hasOwn(dependentSchemas, name)) inside.push([value, dependentSchemas[name], at]);
    }
  }
  return inside.map((part) => misfit(...part)).find(Boolean) ?? "";
}

const seen = new Set();
const shapes = new Map();
const paramsOf = (p) => [...p.matchAll(/\{([\w-]+)\}/g)].map((m) => m[1]);
for (const folder of folders) {
  for (const r of folder.requests ?? []) {
    onlyKnown("a request", r, ["name", "method", "path", "query", "headers", "body", "form", "schema", "responses", "public", "webhook", "tokenFrom"]);
    const key = `${r.method} ${r.path}`;
    if (!isText(r.name) || !METHODS.includes(r.method) || !isText(r.path) || !/^\/[^?#\s]*$/.test(r.path)) fail(`a request needs a name, a method in capitals and a path that starts with "/" and has no query and no space: ${JSON.stringify(r)}`);
    if (seen.has(key)) fail(`${key} is listed twice`);
    if (!arrivesAsWritten(r.path)) fail(`${key}: a client changes "//", "/./", "/../" (also written %2e), "\\" and a "%" without two digits, so the request would go somewhere else`);
    for (const mark of ["public", "webhook"]) if (r[mark] !== undefined && typeof r[mark] !== "boolean") fail(`${key}: ${mark} is true or false, without quotes`);
    if (r.webhook === undefined && /webhook/i.test(r.path)) fail(`${key}: say "webhook": true when a provider calls it, so that no sign-in goes with it, or false when a person who signed in does`);
    if (r.tokenFrom !== undefined && auth !== "bearer") fail(`${key}: tokenFrom is for "auth": "bearer"`);
    if (r.tokenFrom !== undefined && !(isText(r.tokenFrom) && /^[\w-]+(?:\.[\w-]+)*$/.test(r.tokenFrom))) fail(`${key}: tokenFrom is the place of the token in the answer, such as data.token`);
    if (r.body !== undefined && r.form) fail(`${key} has a body and a form; keep one`);
    // OpenAPI takes /users/{id} and /users/{userId} for the same path, and wants every name in a path once.
    const shape = r.path.replace(/\{[\w-]+\}/g, "{}");
    if (/[{}]/.test(r.path.replace(/\{[\w-]+\}/g, ""))) fail(`${key}: write a path parameter as {name}, with letters, digits, "_" and "-"`);
    if (new Set(paramsOf(r.path)).size !== paramsOf(r.path).length) fail(`${key} names the same parameter twice`);
    if ((shapes.get(shape) ?? r.path) !== r.path) fail(`${r.path} and ${shapes.get(shape)} are the same path; give the parameters the same names`);
    for (const part of ["query", "headers", "form", "responses"]) if (r[part] !== undefined && !isMap(r[part])) fail(`${key}: ${part} is an object with a name for each value`);
    const answers = Object.entries(r.responses ?? { default: "-" });
    if (!answers.length || answers.some(([status, says]) => !/^(?:[1-5](?:\d\d|XX)|default)$/.test(status) || typeof says !== "string" || !says.trim())) fail(`${key}: responses names at least one status, such as "200", and says what each means`);
    if (r.schema !== undefined) {
      if (!isMap(r.schema)) fail(`${key}: schema is a JSON Schema object`);
      if (r.body === undefined && !r.form) fail(`${key}: schema describes a body or a form, and this request has none`);
      if (/"\$ref":"#/.test(JSON.stringify(r.schema))) fail(`${key}: "$ref" leads to a part that openapi.json does not have; write the schema out`);
      let problem;
      try {
        problem = r.body !== undefined ? misfit(r.body, r.schema, "body") : misfit(fieldsOf(r.form, r.schema), r.schema, "form");
      } catch (err) {
        problem = `the schema cannot be read (${err.message})`;
      }
      if (problem) fail(`${key}: ${problem}. The example and the schema describe the same request, so correct the wrong one`);
    }
    const headers = Object.keys(r.headers ?? {}).map((name) => name.toLowerCase());
    if (headers.some((name, i) => !/^[!#$%&'*+.^_`|~\w-]+$/.test(name) || headers.indexOf(name) !== i)) fail(`${key}: a header has a name without spaces, and stands there once`);
    if (Object.values(r.headers ?? {}).some((value) => /[\r\n]/.test(value))) fail(`${key}: the value of a header is one line`);
    for (const part of ["query", "headers", "form"]) for (const [name, value] of Object.entries(r[part] ?? {})) if (value === null || typeof value === "object") fail(`${key}: ${part}.${name} needs a text, a number, true or false`);
    for (const [name, value] of Object.entries(r.headers ?? {})) {
      if (/^(?:proxy-)?authorization$|^cookie$|^(?:x-)?(?:csrf|xsrf)-?token$/i.test(name)) fail(`${key}: ${name} signs somebody in, which "auth" does; a webhook goes out without it, and what stands here is committed`);
      if (/^(?:host|content-length|transfer-encoding|connection)$/i.test(name)) fail(`${key}: ${name} belongs to the client, which writes the right one itself`);
      if (/^content-type$/i.test(name) && !(r.body !== undefined && JSON_TYPE.test(value))) fail(`${key}: a Content-Type of its own is for a JSON body, such as application/vnd.api+json; a client writes that of a form itself, and without a body there is none`);
      if (/idempoten\w*-(?:key|token)$/i.test(name) && value !== "@attempt") fail(`${key}: ${name} is "@attempt", one key for one attempt, because a retry with a new key runs the action twice`);
    }
    if (/\{\{\s*\$/.test(JSON.stringify([r.query, r.headers, r.body, r.form]))) fail(`${key}: "{{$…}}" is a function of Postman that no other client knows; the header values "@uuid" and "@attempt" work in all of them`);
    if (auth === "bearer") {
      const TOKEN = /\{\{token\}\}/;
      if ((r.webhook || r.public) && TOKEN.test(JSON.stringify([r.query, r.headers, r.body, r.form]))) fail(`${key}: "{{token}}" would send the token of the person who signed in with a request that goes out without a sign-in`);
      if (TOKEN.test(JSON.stringify(r.query ?? {}))) fail(`${key}: "{{token}}" in the query puts the token into the address, which logs and other sites keep; "auth" sends it in the header`);
    }
    shapes.set(shape, r.path);
    seen.add(key);
  }
}

const id = (...parts) => createHash("sha256").update(parts.join(" ")).digest("hex");
const uuid = (...parts) => id(...parts).replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*$/, "$1-$2-4$3-8$4-$5");
/** The client variable of each path parameter, one of its own: {token} must not send the secret, and {user-id} is no name in Insomnia. */
const variableNames = new Map();
const isFree = (param) => /^(?!attempt_)[a-z_]\w*$/i.test(param) && !["baseurl", "frontendurl", "token"].includes(param.toLowerCase());
for (const param of [...new Set([...shapes.values()].flatMap(paramsOf))].sort((a, b) => isFree(b) - isFree(a))) {
  let name = isFree(param) ? param : `path_${param.replaceAll("-", "_")}`;
  while ([...variableNames.values()].includes(name)) name = `path_${name}`;
  variableNames.set(param, name);
}
const isFile = (value) => value === "@file";
const isUpload = (r) => Object.values(r.form ?? {}).some(isFile);
const ownType = (r) => Object.entries(r.headers ?? {}).find(([name]) => /^content-type$/i.test(name))?.[1];
const mediaType = (r) => (r.body !== undefined ? (ownType(r) ?? "application/json").match(JSON_TYPE)[0].toLowerCase() : !r.form ? "" : isUpload(r) ? "multipart/form-data" : "application/x-www-form-urlencoded");
const inSession = (r) => auth === "cookie-session" && !r.webhook;
const withToken = (r) => auth === "bearer" && !r.public && !r.webhook;
const unsafe = (r) => ["POST", "PUT", "PATCH", "DELETE"].includes(r.method);

const operationIds = new Map();
/** Two paths may differ only in their signs (/a-b and /a/b), and OpenAPI wants each ID once. */
for (const r of folders.flatMap((folder) => folder.requests ?? [])) {
  const plain = `${r.method.toLowerCase()}${r.path.replace(/[^A-Za-z0-9]+(\w)?/g, (_, c = "") => c.toUpperCase())}`;
  let operationId = plain;
  for (let n = 2; [...operationIds.values()].includes(operationId); n++) operationId = `${plain}${n}`;
  operationIds.set(r, operationId);
}
/** Each request that must not run twice keeps the key of its attempt in a variable of its own. */
const attemptOf = (r) => (Object.values(r.headers ?? {}).includes("@attempt") ? `attempt_${operationIds.get(r)}` : undefined);

// What a person may have to fill in: the addresses, a token and the IDs of the paths. The scripts fill the attempts.
const ids = [...variableNames.values()].sort();
const attempts = [...operationIds.keys()].flatMap((r) => attemptOf(r) ?? []).sort();
const variables = { baseUrl, ...(auth === "cookie-session" && { frontendUrl }), ...(auth === "bearer" && { token: "" }), ...Object.fromEntries([...ids, ...attempts].map((name) => [name, ""])) };
const isVariable = (name) => Object.hasOwn(variables, name);
const inPostman = (name) => `{{${name}}}`;
const inInsomnia = (name) => `{{ _.${name} }}`;
/** "{{orderId}}" in a value is the variable of that name; every other text arrives as it stands. Insomnia reads "{{", "{%" and "{#" as its own signs, so they are quoted for it: "{%" whole, or it would read the result once more, and the others brace by brace, or "{# … #}" would vanish as a comment. */
const forInsomnia = (text) => String(text).replace(/\{\{([\w-]+)\}\}|\{%|\{(?=[{#])/g, (all, name) => (name === undefined ? `{{ '${all}' }}` : isVariable(name) ? inInsomnia(name) : `{{ '{' }}${all.slice(1)}`));
/** Insomnia takes "%41" in a query for the letter "A", unless the request says that its address is encoded already. */
const isEscaped = (r) => Object.entries(r.query ?? {}).flat().some((text) => /%[\da-f]{2}/i.test(text));
/** Postman sends these signs of a query as they are, and a server would read "+" as a space. */
const forPostmanQuery = (text) => String(text).replace(/\{\{([\w-]+)\}\}|[%+{}|\\^`]/g, (all, name) => (name && isVariable(name) ? all : encodeURIComponent(all)));

/** The headers a client must send; Postman and Insomnia write that of a form themselves. The inventory's own come last and win. */
const headersOf = (r, variable, uuidTag, asText = String) => {
  const own = Object.entries(r.headers ?? {}).map(([name, value]) => [name, value === "@uuid" ? uuidTag : value === "@attempt" ? variable(attemptOf(r)) : asText(value)]);
  const usual = [
    ["Accept", "application/json"],
    ...(r.body !== undefined ? [["Content-Type", "application/json"]] : []),
    ...(inSession(r) ? [["Origin", variable("frontendUrl")], ["Referer", `${variable("frontendUrl")}/`]] : []),
  ];
  return [...usual.filter(([name]) => !own.some(([o]) => o.toLowerCase() === name.toLowerCase())), ...own];
};

/** One schema for all examples of one place: what only some have is optional, a whole number beside a fraction is a number, and kinds that differ stand side by side. */
function common(a, b) {
  const kinds = [...(a.anyOf ?? [a])];
  for (const kind of b.anyOf ?? [b]) {
    const at = kinds.findIndex((k) => isAlike(k, kind));
    if (at < 0) kinds.push(kind);
    else kinds[at] = merged(kinds[at], kind);
  }
  return kinds.length > 1 ? { anyOf: kinds } : kinds[0];
}
/** Nothing is known of the items of an empty list or of a missing property, so their schema has no type and fits any other. */
const isAlike = (a, b) => !a.type || !b.type || a.type === b.type || [a, b].every(({ type }) => ["integer", "number"].includes(type));
function merged(a, b) {
  if (!a.type || !b.type) return a.type ? a : b;
  if (a.type === "array") return { type: "array", items: common(a.items, b.items) };
  if (a.type === "object") {
    const names = [...new Set([...Object.keys(a.properties), ...Object.keys(b.properties)])];
    const at = (schema, name) => (Object.hasOwn(schema.properties, name) ? schema.properties[name] : {});
    return { type: "object", required: a.required.filter((name) => b.required.includes(name)), properties: Object.fromEntries(names.map((name) => [name, common(at(a, name), at(b, name))])) };
  }
  if (a.format !== b.format) return { type: a.type };
  return { ...a, type: a.type === b.type ? a.type : "number" };
}

function schemaOf(value) {
  if (Array.isArray(value)) return { type: "array", items: value.length ? value.map(schemaOf).reduce(common) : {} };
  if (value === null) return { type: "null" };
  if (typeof value === "object") return { type: "object", required: Object.keys(value), properties: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, schemaOf(v)])) };
  return { type: Number.isInteger(value) ? "integer" : typeof value, example: value };
}
/** Only a form uploads: in a JSON body "@file" is a text like any other. */
function schemaOfForm(form) {
  const fields = Object.entries(form).map(([name, value]) => [name, isFile(value) ? { type: "string", format: "binary" } : schemaOf(value)]);
  return { type: "object", required: Object.keys(form), properties: Object.fromEntries(fields) };
}

const paths = {};
for (const folder of folders) {
  for (const r of folder.requests ?? []) {
    const params = [
      ...paramsOf(r.path).map((name) => ({ name, in: "path", required: true, schema: { type: "string" } })),
      ...Object.entries(r.query ?? {}).map(([name, value]) => ({ name, in: "query", schema: schemaOf(value) })),
      // OpenAPI has other places for these two.
      ...Object.entries(r.headers ?? {}).filter(([name]) => !/^(?:accept|content-type)$/i.test(name)).map(([name, value]) => ({ name, in: "header", required: true, schema: ["@uuid", "@attempt"].includes(value) ? { type: "string", format: "uuid" } : schemaOf(value) })),
    ];
    const type = mediaType(r);
    (paths[r.path] ??= {})[r.method.toLowerCase()] = {
      tags: [folder.name],
      summary: r.name,
      operationId: operationIds.get(r),
      ...(params.length && { parameters: params }),
      ...(type && { requestBody: { required: true, content: { [type]: { schema: r.schema ?? (r.body !== undefined ? schemaOf(r.body) : schemaOfForm(r.form)) } } } }),
      responses: Object.fromEntries(Object.entries(r.responses ?? { default: "See docs/API_CONTRACT.md" }).map(([status, description]) => [status, { description }])),
      ...((r.public || r.webhook) && auth !== "none" && { security: [] }),
    };
  }
}
const scheme = { "cookie-session": { type: "apiKey", in: "cookie", name: sessionCookie }, bearer: { type: "http", scheme: "bearer" } }[auth];
const openapi = {
  openapi: "3.1.0",
  info: { title, version, description: "Generated from docs/api-clients/inventory.json. docs/API_CONTRACT.md decides." },
  servers: [{ url: baseUrl, description: "local" }],
  ...(scheme && { security: [{ session: [] }], components: { securitySchemes: { session: scheme } } }),
  tags: folders.map((f) => ({ name: f.name })),
  paths,
};

/** The scripts of both clients: "pm" is Postman's name for its own things, "insomnia" the other's. */
const tokenScript = (r, client) => (r.tokenFrom ? [`if (${client}.response.code < 300) ${client}.environment.set('token', ${client}.response.json()${r.tokenFrom.split(".").map((part) => `[${JSON.stringify(part)}]`).join("")});`] : []);
/** No answer, "accepted" (202), a temporary error or "still running" leave open whether the action ran, so the same key goes out again. */
const attemptScripts = (r, client) => {
  const name = attemptOf(r);
  if (!name) return { before: [], after: [] };
  return {
    before: ["// One key for one attempt. To start a new one before the server has decided, empty the variable.", `if (!${client}.environment.get('${name}')) ${client}.environment.set('${name}', ${client}.variables.replaceIn('{{$guid}}'));`],
    after: [`if (${client}.response.code < 500 && ![202, 408, 409, 425, 429].includes(${client}.response.code)) ${client}.environment.set('${name}', ''); // decided: the next send is a new attempt`],
  };
};

/** A login changes the token, so each unsafe request fetches its own. */
const csrfScript = [
  "const origin = pm.variables.replaceIn('{{frontendUrl}}');",
  `pm.sendRequest({ url: pm.variables.replaceIn(${JSON.stringify(`{{baseUrl}}${csrfPath}`)}), method: 'GET', header: { Accept: 'application/json', Origin: origin, Referer: origin + '/' } }, (err, res) => {`,
  "  if (err) { console.error('the CSRF cookie could not be fetched', err); return; }",
  "  const cookie = 'XSRF-TOKEN';",
  "  let token = res.cookies.get(cookie);",
  "  if (!token) res.headers.each((h) => { if (/^set-cookie$/i.test(h.key) && h.value.startsWith(cookie + '=')) token = h.value.split(';')[0].slice(cookie.length + 1); });",
  "  if (token) pm.request.headers.upsert({ key: 'X-XSRF-TOKEN', value: decodeURIComponent(token) });",
  "});",
];
/** A value as an address carries it; a {{variable}} stays one. */
const inAddress = (value) => encodeURIComponent(value).replace(/%7B%7B([\w-]+)%7D%7D/g, (all, name) => (isVariable(name) ? inPostman(name) : all));
const script = (listen, exec) => ({ listen, script: { type: "text/javascript", exec } });
/** Postman reads ":name" only as a whole part of a path; in /files/{id}.pdf the variable stands there itself. */
const wholeParam = /^\{([\w-]+)\}$/;
const postmanPath = (r) => r.path.slice(1).split("/").map((part) => (wholeParam.test(part) ? part.replace(wholeParam, ":$1") : part.replace(/\{([\w-]+)\}/g, (_, name) => inPostman(variableNames.get(name)))));
const postmanBody = (r) => {
  if (r.body !== undefined) return { mode: "raw", raw: JSON.stringify(r.body, null, 2), options: { raw: { language: "json" } } };
  if (!r.form) return undefined;
  const mode = isUpload(r) ? "formdata" : "urlencoded";
  return { mode, [mode]: Object.entries(r.form).map(([key, value]) => (isFile(value) ? { key, type: "file", src: [] } : { key, value: String(value), type: "text" })) };
};
const postman = {
  info: { _postman_id: uuid(title, "collection"), name: title, description: openapi.info.description, schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  ...(auth === "bearer" && { auth: { type: "bearer", bearer: [{ key: "token", value: inPostman("token"), type: "string" }] } }),
  item: folders.map((folder) => ({
    name: folder.name,
    item: (folder.requests ?? []).map((r) => {
      const query = Object.entries(r.query ?? {});
      const params = r.path.split("/").flatMap((part) => part.match(wholeParam)?.[1] ?? []);
      const attempt = attemptScripts(r, "pm");
      const before = [...(inSession(r) && unsafe(r) ? csrfScript : []), ...attempt.before];
      const after = [...tokenScript(r, "pm"), ...attempt.after];
      const event = [...(before.length ? [script("prerequest", before)] : []), ...(after.length ? [script("test", after)] : [])];
      return {
        name: r.name,
        ...(event.length && { event }),
        ...(r.webhook && { protocolProfileBehavior: { disableCookies: true } }), // a provider has no session
        request: {
          method: r.method,
          ...(auth === "bearer" && !withToken(r) && { auth: { type: "noauth" } }),
          header: headersOf(r, inPostman, "{{$guid}}").map(([key, value]) => ({ key, value })),
          ...(postmanBody(r) && { body: postmanBody(r) }),
          url: {
            raw: `{{baseUrl}}/${postmanPath(r).join("/")}${query.length ? `?${query.map((pair) => pair.map(inAddress).join("=")).join("&")}` : ""}`,
            host: ["{{baseUrl}}"],
            path: postmanPath(r),
            ...(query.length && { query: query.map(([key, value]) => ({ key: forPostmanQuery(key), value: forPostmanQuery(value) })) }),
            ...(params.length && { variable: params.map((key) => ({ key, value: inPostman(variableNames.get(key)) })) }),
          },
          description: Object.entries(r.responses ?? {}).map(([status, text]) => `${status}: ${text}`).join("\n"),
        },
      };
    }),
  })),
};

const environment = {
  id: uuid(title, "environment"),
  name: `${title} — local`,
  values: Object.entries(variables).map(([key, value]) => ({ key, value, type: key === "token" ? "secret" : "default", enabled: true })),
  _postman_variable_scope: "environment",
};

/** A request sent by a script has no cookies there, so the token comes from the jar, where the answers of this host put it. */
const insomniaCsrfScript = [
  "const host = insomnia.variables.replaceIn('{{baseUrl}}').replace(/^\\w+:\\/\\/|:\\d+$/g, '');",
  "const cookie = insomnia.cookies.all().filter((c) => c.key === 'XSRF-TOKEN' && (host === c.domain || host.endsWith('.' + c.domain))).pop();",
  `if (cookie) insomnia.request.headers.upsert({ key: 'X-XSRF-TOKEN', value: decodeURIComponent(cookie.value) }); else console.error(${JSON.stringify(`no CSRF cookie yet: send GET ${csrfPath} first`)});`,
];
const insomniaScripts = (r) => {
  const attempt = attemptScripts(r, "insomnia");
  const before = [...(inSession(r) && unsafe(r) ? insomniaCsrfScript : []), ...attempt.before];
  const after = [...tokenScript(r, "insomnia"), ...attempt.after];
  return { ...(before.length && { preRequestScript: before.join("\n") }), ...(after.length && { afterResponseScript: after.join("\n") }) };
};
const insomniaBody = (r) => {
  if (r.body !== undefined) return { mimeType: "application/json", text: forInsomnia(JSON.stringify(r.body, null, 2)) };
  if (!r.form) return {};
  return { mimeType: mediaType(r), params: Object.entries(r.form).map(([name, value]) => (isFile(value) ? { name: forInsomnia(name), type: "file", fileName: "" } : { name: forInsomnia(name), value: forInsomnia(value) })) };
};
const workspace = `wrk_${id(title).slice(0, 32)}`;
const insomnia = {
  _type: "export",
  __export_format: 4,
  __export_source: "generate-api-clients.mjs",
  resources: [
    { _id: workspace, _type: "workspace", parentId: null, name: title, description: openapi.info.description },
    { _id: `env_${id(title, "environment").slice(0, 32)}`, _type: "environment", parentId: workspace, name: "local", data: variables },
    ...folders.flatMap((folder, place) => {
      const group = `fld_${id(title, folder.name).slice(0, 32)}`;
      return [
        { _id: group, _type: "request_group", parentId: workspace, name: folder.name, metaSortKey: place },
        ...(folder.requests ?? []).map((r, i) => ({
          _id: `req_${id(title, r.method, r.path).slice(0, 32)}`,
          _type: "request",
          parentId: group,
          name: r.name,
          metaSortKey: i, // without it the app shows the last one first
          method: r.method,
          url: `${inInsomnia("baseUrl")}${r.path.replace(/\{([\w-]+)\}/g, (_, name) => inInsomnia(variableNames.get(name)))}`,
          parameters: Object.entries(r.query ?? {}).map(([name, value]) => ({ name: forInsomnia(isEscaped(r) ? inAddress(name) : name), value: forInsomnia(isEscaped(r) ? inAddress(value) : value) })),
          ...(isEscaped(r) && { settingEncodeUrl: false }),
          headers: headersOf(r, inInsomnia, "{% uuid 'v4' %}", forInsomnia).map(([name, value]) => ({ name, value })),
          authentication: withToken(r) ? { type: "bearer", token: inInsomnia("token") } : {},
          body: insomniaBody(r),
          ...insomniaScripts(r),
          ...(r.webhook && { settingSendCookies: false, settingStoreCookies: false }),
        })),
      ];
    }),
  ],
};

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const files = {
  "openapi/openapi.json": json(openapi),
  "postman/api.postman_collection.json": json(postman),
  "postman/local.postman_environment.json": json(environment),
  "insomnia/api.insomnia.json": json(insomnia),
  "apidog/local.env": Object.entries(variables).map(([key, value]) => `${key}=${value}\n`).join(""),
};
for (const [rel, text] of Object.entries(files)) {
  const file = path.join(target, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
console.log(`generate-api-clients: ${seen.size} requests → ${Object.keys(files).join(", ")}`);
