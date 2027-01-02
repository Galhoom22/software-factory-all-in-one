#!/usr/bin/env node
/**
 * Checks tracked payment code for common secret, request, webhook and proof mistakes.
 * Usage: node scripts/check-payments.mjs [--self-test]
 * It reads text; whether a test really proves its point, a reviewer and prove-test.mjs have to say.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const PROVIDER = /(?:stripe|paddle|paypal|braintree|adyen|checkout(?:\.com)?|mollie|razorpay|square|lemonsqueezy|polar[-_]sh|paymob|tap[-_]payments|moyasar|hyperpay|fawry|klarna|cashier|omnipay)/i;
const HOST = /(?:api\.)?(?:stripe\.com|paddle\.com|paypal\.com|braintreegateway\.com|adyen\.com|checkout\.com|mollie\.com|razorpay\.com|squareup\.com|lemonsqueezy\.com|polar\.sh|paymob\.com|tap\.com|moyasar\.com|hyperpay\.com|fawry\.com|klarna\.com)/i;
const CODE = /\.(?:[cm]?[jt]sx?|php|py|rb|go|rs|java|kt|swift|dart|cs|sql|sh|ya?ml|toml|xml|json|properties|ini|conf|env(?:\.\w+)?)$/i;
const MANIFEST = /(?:^|\/)(?:package\.json|composer\.json|requirements(?:\.txt)?|pyproject\.toml|Pipfile|Gemfile|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(?:\.kts)?|packages\.config|Directory\.Packages\.props)$/i;
const LOCK = /(?:lock|lockfile|\.sum|\.resolved|shrinkwrap)/i;
const PROOFS = [
  ["price-tampered", "a changed client price, discount, tax or total is refused"],
  ["currency-tampered", "a changed client currency is refused"],
  ["same-key-at-once", "two simultaneous requests with one idempotency key cause one charge"],
  ["same-key-other-body", "reusing a key with another body returns 409 or 422"],
  ["signature-missing-or-forged", "a missing or forged webhook signature is refused"],
  ["signature-too-old", "an old webhook is refused or the provider replay substitute is tested"],
  ["signature-over-parsed-body", "changed raw body bytes or order are refused"],
  ["event-twice", "handling one event twice causes one effect"],
  ["return-without-payment", "opening the success address alone completes nothing"],
  ["state-backwards", "late failed or pending state cannot undo paid or refunded"],
  ["wrong-mode-key", "test key in production and live key elsewhere are refused at start"],
  ["handler-fails", "an exception inside a payment route or webhook answers 5xx and grants nothing"],
  ["double-click-storm", "many fast requests with one idempotency key charge once and all get the first outcome"],
];
const KNOWN = new Map(PROOFS);
const excluded = (file) => /(^|\/)(?:vendor|node_modules|software-factory-all-in-one)\//i.test(file) || /(?:^|\/)[^/]*\.min\.[^/]+$/i.test(file) || /(?:^|\/)check-payments\.mjs$/i.test(file);
const normalize = (f) => f.replace(/\\/g, "/");
const packageName = /(?:^|[/@])(?:stripe|paddle|paypal|braintree|adyen|checkout|mollie|razorpay|square|lemonsqueezy|polar-sh|paymob|tap-payments|moyasar|hyperpay|fawry|klarna|cashier|omnipay)(?=$|[/@])/i;
const mavenName = (group, artifact) => `${group.replace(/\./g, "/")}/${artifact}`;
const tomlNames = (text) => [
  ...[...text.matchAll(/^\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_.-]+))\s*=/gm)].map((m) => m[1] ?? m[2] ?? m[3]),
  ...[...text.matchAll(/^\s*\[(?:[^\]\n]*?\.)?(?:dependencies|dev-dependencies|build-dependencies)\.([^\]"']+)\]\s*$/gm)].map((m) => m[1]),
  ...[...text.matchAll(/(?:^|[\s,{])package\s*=\s*["']([^"']+)["']/gm)].map((m) => m[1]),
  ...[...text.matchAll(/["']([A-Za-z0-9][A-Za-z0-9._-]*)(?:\[[^\]]*\])?\s*(?:[<>=!~]=?[^"']*)?["']/g)].map((m) => m[1]),
];
/** Dependency names as each manifest format writes them. */
function dependencyNames(text, file) {
  const lower = path.basename(file).toLowerCase();
  const json = (fields) => {
    try {
      const data = JSON.parse(text);
      return fields.flatMap((field) => Object.keys(data?.[field] ?? {}));
    } catch {
      return [...text.matchAll(/["']([^"']+)["']\s*:/g)].map((m) => m[1]);
    }
  };
  if (lower === "package.json") return json(["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]);
  if (lower === "composer.json") return json(["require", "require-dev"]);
  if (/^requirements(?:\.txt)?$/.test(lower)) return text.split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter((l) => l && !l.startsWith("-")).map((l) => /^([A-Za-z0-9][A-Za-z0-9._-]*)/.exec(l)?.[1]).filter(Boolean);
  if (["pyproject.toml", "pipfile", "cargo.toml"].includes(lower)) return tomlNames(text);
  if (lower === "gemfile") return [...text.matchAll(/^\s*gem\s*\(?\s*["']([^"']+)["']/gm)].map((m) => m[1]);
  if (lower === "go.mod") return [...text.matchAll(/^\s*(?:require\s+)?([A-Za-z0-9._/~-]+\.[A-Za-z0-9._/~-]+)\s+v[\w.+~-]+/gm)].map((m) => m[1]);
  if (lower === "pom.xml") return [...text.matchAll(/<dependency\b[^>]*>([\s\S]*?)<\/dependency>/gi)].map(([, block]) => {
    const group = /<groupId>\s*([^<]+?)\s*<\/groupId>/i.exec(block)?.[1] ?? "";
    const artifact = /<artifactId>\s*([^<]+?)\s*<\/artifactId>/i.exec(block)?.[1] ?? "";
    return mavenName(group, artifact);
  });
  if (/^build\.gradle(?:\.kts)?$/.test(lower)) return [
    ...[...text.matchAll(/['"]([A-Za-z0-9_.-]+):([A-Za-z0-9_.-]+)(?::[^'"]+)?['"]/g)].map((m) => mavenName(m[1], m[2])),
    ...[...text.matchAll(/group\s*:\s*['"]([^'"]+)['"][^\n]*?name\s*:\s*['"]([^'"]+)['"]/g)].map((m) => mavenName(m[1], m[2])),
  ];
  if (lower === "packages.config") return [...text.matchAll(/<package\b[^>]*\bid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1].replace(/\./g, "/"));
  if (lower === "directory.packages.props") return [...text.matchAll(/<(?:PackageVersion|PackageReference)\b[^>]*\bInclude\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1].replace(/\./g, "/"));
  return [...text.matchAll(/node_modules\/([^"\s]+)|["']([^"']+)["']\s*[:=]|(?:github\.com|pkg\.go\.dev|pypi\.org|rubygems\.org|repo1\.maven\.org)\/([^\s"']+)/gi)].map((m) => m[1] ?? m[2] ?? m[3] ?? "");
}
function hasPaymentPackage(text, file) {
  return dependencyNames(text, file).some((name) => packageName.test(name.replace(/\./g, "/")));
}
// A library that only draws the provider's fields in a browser; every other payment package means a server that takes money.
const BROWSER_PACKAGE = /(?:^|[/-])(?:js|react|vue|angular|svelte|web|browser|elements)(?=$|[/-])|-js$/i;
function hasServerPackage(text, file) {
  if (!MANIFEST.test(file) || !hasPaymentPackage(text, file)) return false;
  if (path.basename(file) !== "package.json") return true;
  return [...text.matchAll(/["']([^"'\s]+)["']\s*:/g)].some(([, name]) => packageName.test(name) && !BROWSER_PACKAGE.test(name));
}
function hasPayment(text, file) {
  return file === "docs/PAYMENTS.md" || /payment-proof\s*:/i.test(text) || (MANIFEST.test(file) && hasPaymentPackage(text, file)) || (CODE.test(file) && HOST.test(stripComments(text)));
}
const RULES = [
  ["provider-secret", providerSecret],
  ["wildcard-cors", (s) => /Access-Control-Allow-Origin["']?\s*[:,=]?\s*["']?\*["']?|allowed_origins["']?\s*(?:=>|[:=])\s*\[\s*["']\*["']\s*\]|\bcors\s*\(\s*\)|\borigin\s*:\s*(?:["']\*["']|true)|allow_origins\s*=\s*\[\s*["']\*["']\s*\]/i.test(s)],
  ["reserialized-webhook", (s) => /(?:JSON\.stringify\s*\(\s*(?:req|request)\.body|JSON\.stringify\s*\(\s*body|json_encode\s*\(\s*\$request->(?:all|input)\s*\(|json\.dumps\s*\([^\n)]*\))[^\n]*(?:signature|hmac|constructEvent)|(?:signature|hmac|constructEvent)[^\n]*(?:JSON\.stringify|json_encode|json\.dumps)\s*\(/i.test(s)],
  ["non-constant-time-signature", badSignatureCompare],
  ["floating-money", (s, file) => ((/(?:\$\w+\s*->\s*float\s*\(\s*['"](?:price|amount|total|subtotal|tax|vat|fee|discount|balance|cost)|\b(?:price|amount|total|subtotal|tax|vat|fee|discount|balance|cost)\b\s+(?:float|double|real)\b|\b(?:float|double|real)\b(?:\s*\([^)]*\))?\s+[`"']?(?:price|amount|total|subtotal|tax|vat|fee|discount|balance|cost)\b)/i.test(s) && /(?:migration|migrate|schema|database|\.sql|\$table|CREATE\s+TABLE|ALTER\s+TABLE)/i.test(`${file} ${s}`)) || /(?:parseFloat|Number\.parseFloat|floatval|\(float\)|\bfloat\s*\()/i.test(s) && /(?:req(?:uest)?\.(?:body|query|params)\.[\w.]*\b(?:price|amount|total|subtotal|tax|vat|fee|discount|balance|cost)\b|\$request->(?:input|query|post)\s*\(\s*['"](?:price|amount|total|subtotal|tax|vat|fee|discount|balance|cost)|request\.(?:data|args|form)[^\n]*\b(?:price|amount|total|subtotal|tax|vat|fee|discount|balance|cost)\b)/i.test(s))],
  ["raw-card-data", (s, file) => /\breq(?:uest)?(?:\.(?:body|data|form))?\.(?:card_number|cardNumber|pan|cvv|cvc|card_cvc)\b|\$request->(?:input|query|post)\s*\(\s*['"](?:card_number|cardNumber|pan|cvv|cvc|card_cvc)|(?:validate|rules|fillable|allowed|columns?|fields?|CREATE\s+TABLE|ALTER\s+TABLE)[^\n]*\b(?:card_number|cardNumber|pan|cvv|cvc|card_cvc)\b|\b(?:card_number|cardNumber|cvv|cvc|card_cvc)\b[^\n]*(?:=>|:|\b(?:column|field|request|input|fillable)\b)/i.test(s) && !/(?:scrub|redact|mask|denylist)/i.test(`${file} ${s}`)],
  ["disabled-signature-tolerance", (s) => /(?:tolerance\s*[:=]\s*(?:0|null|false)|(?:SKIP|DISABLE|BYPASS)_[A-Z_]*(?:WEBHOOK_)?(?:SIGNATURE|VERIFICATION)|(?:WEBHOOK_)?(?:SIGNATURE|VERIFICATION)_[A-Z_]*(?:SKIP|DISABLE|BYPASS))/i.test(s)],
];
function providerSecret(s) {
  return [...s.matchAll(/(?:sk_live_|sk_test_|rk_live_|whsec_|pdl_live_|pdl_sdbx_|egy_sk_live_)([A-Za-z0-9]{16,})/gi)]
    .some(([, tail]) => /[a-z]/i.test(tail) && /\d/.test(tail) && !/(?:test|fake|dummy|example|secret|placeholder|changeme|xxx|1234)/i.test(tail));
}
function badSignatureCompare(line) {
  if (/(?:timingSafeEqual|hash_equals|compare_digest|secure_compare|ConstantTime|constant_time)/i.test(line)) return false;
  const checks = /([\w$]+(?:->\w+|(?:\.[\w]+)+)?)\s*(?:===|==|!==|!=)\s*([\w$]+(?:->\w+|(?:\.[\w]+)+)?)/g;
  for (const [, left, right] of line.matchAll(checks)) {
    const signature = /[sS]ignature|SIGNATURE|[hH]mac|HMAC|[dD]igest|(?:^|[^A-Za-z])sig(?![a-z])|Sig(?![a-z])/;
    const header = /header|expected|computed|calculated|received/i;
    if ((signature.test(left) && signature.test(right) && left.toLowerCase() !== right.toLowerCase()) || (signature.test(left) && header.test(right)) || (header.test(left) && signature.test(right))) return true;
  }
  return false;
}
function allowed(lines, i, name) {
  const comment = `${lines[i - 1] ?? ""}\n${lines[i] ?? ""}`;
  const re = new RegExp(`payment-check:\\s*allow\\s+${name}\\s+because\\s+([^\\r\\n*]+)`, "i");
  const reason = re.exec(comment)?.[1]?.trim().replace(/[*/]+$/, "").trim();
  return !!reason && reason.split(/\s+/).length >= 3;
}
const ADVICE = {
  "provider-secret": "a provider key is embedded in source; load it from protected environment configuration",
  "wildcard-cors": "wildcard CORS exposes payment endpoints to every site; allow only product origins",
  "reserialized-webhook": "a parsed body is re-serialized before signature verification; verify exact raw request bytes",
  "non-constant-time-signature": "signature values use an ordinary comparison; use a constant-time comparison",
  "floating-money": "money in a floating column loses cents; use a whole number of the smallest unit, or decimal",
  "raw-card-data": "raw card data reaches application input or storage; keep card entry with the payment provider",
  "disabled-signature-tolerance": "webhook freshness verification is disabled; enforce the provider replay window",
  "swallowed-error": "a catch block hides the failure, so the provider or buyer hears success; pass the error on or answer 4xx/5xx",
};
function stripComments(text) {
  let out = "", quote = "", escaped = false, line = false, block = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (line) { if (c === "\n") { line = false; out += c; } else out += " "; continue; }
    if (block) { if (c === "*" && n === "/") { out += "  "; i++; block = false; } else out += c === "\n" ? "\n" : " "; continue; }
    if (quote) { out += c; if (escaped) escaped = false; else if (c === "\\") escaped = true; else if (c === quote) quote = ""; continue; }
    if (c === "'" || c === '"' || c === "`") { quote = c; out += c; continue; }
    if ((c === "/" && n === "/") || (c === "#" && (i === 0 || /[\s;]/.test(text[i - 1])))) { line = true; out += c === "/" ? "  " : " "; if (c === "/") i++; continue; }
    if (c === "/" && n === "*") { block = true; out += "  "; i++; continue; }
    out += c;
  }
  return out;
}
// A word that every match of the rule holds: lines far from one are not read again and again.
const HINT = {
  "provider-secret": /sk_|whsec|pdl_|rk_/i,
  "wildcard-cors": /origin|cors/i,
  "reserialized-webhook": /stringify|json_encode|dumps/i,
  "non-constant-time-signature": /sig|hmac|digest/i,
  "floating-money": /float|double|real/i,
  "raw-card-data": /card|pan|cv[vc]/i,
  "disabled-signature-tolerance": /tolerance|skip|disable|bypass/i,
};
function staticFindings(file, text) {
  const original = text.split(/\r?\n/), lines = stripComments(text).split(/\r?\n/), found = [];
  const rules = [...RULES, ["reserialized-webhook", reserializedBody]];
  for (const [name, test] of (TEST_FILE.test(file) ? rules.filter(([rule]) => rule === "provider-secret") : rules)) {
    const near = lines.flatMap((line, i) => HINT[name].test(line) ? [i] : []);
    let last = -1; // The end of the last reported statement: one fault is told once, where it stands.
    for (let end = 0; end < lines.length; end++) for (let start = end; start > Math.max(last, end - 15); start--) {
      if (!near.some((i) => i >= start && i <= end)) continue;
      if (!test(lines.slice(start, end + 1).join("\n"), file)) continue;
      last = end;
      const excused = original.slice(start, end + 1).some((_, k) => allowed(original, start + k, name));
      const told = `${file}:${start + 1}: ${name}: ${ADVICE[name]}`;
      if (!excused && !found.includes(told)) found.push(told);
      break;
    }
  }
  for (const line of swallowedErrors(file, text)) {
    const told = `${file}:${line + 1}: swallowed-error: ${ADVICE["swallowed-error"]}`;
    if (!found.includes(told)) found.push(told);
  }
  return found;
}
function reserializedBody(s) {
  const expressions = [
    /JSON\.stringify\s*\(\s*(?:req|request)\.body/i,
    /json_encode\s*\(\s*\$request->(?:all|input)\s*\(/i,
    /json\.dumps\s*\(\s*request\.json/i,
  ];
  if (!expressions.some((re) => re.test(s))) return false;
  if (/(?:signature|hmac|constructEvent|createHmac)/i.test(s)) return true;
  const name = /(?:const|let|var)\s+(\w+)\s*=\s*JSON\.stringify|\$(\w+)\s*=\s*json_encode|(\w+)\s*=\s*json\.dumps/i.exec(s);
  const variable = name?.[1] ?? name?.[2] ?? name?.[3];
  return !!variable && new RegExp(`(?:createHmac|hmac|signature)[\\s\\S]{0,240}\\b${variable}\\b|\\b${variable}\\b[\\s\\S]{0,240}(?:createHmac|hmac|signature)`, "i").test(s);
}
const PAY_FILE = /webhook|payment|checkout|billing|refund/i;
const LOG_CALL = /\b(?:this\.)?(?:console|logger|log)\.[A-Za-z_$][\w$]*\s*\(|\bLog::[A-Za-z_]\w*\s*\(|\berror_log\s*\(|\bprintln\s*\(|\bprint\s*\(|\breport\s*\(/g;
function matchPair(text, open, left, right) {
  let depth = 0, quote = "";
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
    if (c === "'" || c === '"' || c === "`") { quote = c; continue; }
    if (c === left) depth++;
    else if (c === right && --depth === 0) return i;
  }
  return -1;
}
const matchBrace = (text, open) => matchPair(text, open, "{", "}");
const matchParen = (text, open) => matchPair(text, open, "(", ")");
function withoutLogCalls(text) {
  let out = "", from = 0, m;
  const re = new RegExp(LOG_CALL.source, "g");
  while ((m = re.exec(text))) {
    const close = matchParen(text, m.index + m[0].length - 1);
    if (close === -1) continue;
    out += text.slice(from, m.index);
    from = close + 1;
    re.lastIndex = close + 1;
  }
  return out + text.slice(from);
}
/** Code without log calls or the words inside strings, keeping status codes and short ok/success/received answers. */
function codeOnly(text) {
  const source = withoutLogCalls(text);
  let out = "";
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c !== "'" && c !== '"' && c !== "`") { out += c; continue; }
    let j = i + 1, content = "";
    for (; j < source.length; j++) {
      if (source[j] === "\\") { content += source[j] + (source[j + 1] ?? ""); j++; continue; }
      if (source[j] === c) break;
      content += source[j];
    }
    const word = content.trim().toLowerCase();
    out += /^(?:ok|success|received)$/.test(word) ? word : content.replace(/[^\n]/g, " ");
    i = j;
  }
  return out;
}
function passesFailureOn(body) {
  return /\bthrow\b|\braise\b|\brethrow\b|\breject\s*\(|\babort\s*\(\s*[45]\d\d\b|\bstatus\s*\(\s*[45]\d\d\b|\bsendStatus\s*\(\s*[45]\d\d\b|\bhttp_response_code\s*\(\s*[45]\d\d\b|,\s*[45]\d\d\s*\)|\bstatus(?:Code)?\s*[:=]\s*['"]?[45]\d\d\b|\bnext\s*\(\s*(?:new\s+\w|[^)]*\b(?:err|error|exception|failure|e)\b)/i.test(codeOnly(body));
}
function answersSuccess(body) {
  return /\bstatus\s*\(\s*20[0-4]\b|\bsendStatus\s*\(\s*20[0-4]\b|\bhttp_response_code\s*\(\s*20[0-4]\b|,\s*20[0-4]\s*\)|\bstatus(?:Code)?\s*[:=]\s*['"]?20[0-4]\b|\b(?:ok|success|received)\s*(?:=>|:)\s*true\b|response\s*\(\s*\)\s*(?:->|\.)\s*noContent\s*\(\s*\)|response\s*\(\s*(?:ok|success|received)\b/i.test(codeOnly(body));
}
function promiseBody(handler) {
  const arrow = /^(?:async\s+)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*/.exec(handler);
  if (arrow) {
    const rest = handler.slice(arrow[0].length);
    if (!rest.startsWith("{")) return rest;
    const close = matchBrace(rest, 0);
    return close === -1 ? null : rest.slice(1, close);
  }
  if (/^(?:async\s+)?function\b/.test(handler)) {
    const open = handler.indexOf("{"), close = open === -1 ? -1 : matchBrace(handler, open);
    return close === -1 ? null : handler.slice(open + 1, close);
  }
  if (/^(?:(?:console|logger|log)\.[\w$]+|noop)$/.test(handler)) return "";
  return handler || null;
}
function swallowedErrors(file, text) {
  const source = stripComments(text);
  if (TEST_FILE.test(file) || !(PAY_FILE.test(file) || HOST.test(source))) return [];
  const original = text.split(/\r?\n/);
  const starts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === "\n") starts.push(i + 1);
  const lineAt = (index) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= index) lo = mid; else hi = mid - 1; }
    return lo;
  };
  const blocks = [];
  const add = (line, end, body) => blocks.push({ line, end, body });
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === "'" || c === '"' || c === "`") {
      for (i++; i < source.length; i++) {
        if (source[i] === "\\") i++;
        else if (source[i] === c) break;
      }
      continue;
    }
    if (c === "." && source.startsWith("catch", i + 1) && !/[\w$]/.test(source[i + 6] ?? "")) {
      let j = i + 6;
      while (/\s/.test(source[j] ?? "")) j++;
      if (source[j] !== "(") continue;
      const close = matchParen(source, j);
      if (close === -1) continue;
      const body = promiseBody(source.slice(j + 1, close).trim());
      if (body !== null) add(lineAt(i), lineAt(close), body);
      i = close;
      continue;
    }
    if (c === "c" && source.startsWith("catch", i) && !/[\w$]/.test(source[i - 1] ?? "") && !/[\w$]/.test(source[i + 5] ?? "")) {
      let j = i + 5;
      while (/\s/.test(source[j] ?? "")) j++;
      if (source[j] === "(") {
        const close = matchParen(source, j);
        if (close === -1) continue;
        j = close + 1;
        while (/\s/.test(source[j] ?? "")) j++;
      }
      if (source[j] !== "{") continue;
      const close = matchBrace(source, j);
      if (close !== -1) add(lineAt(i), lineAt(close), source.slice(j + 1, close));
      i = close === -1 ? j : close;
    }
  }
  const srcLines = source.split(/\r?\n/);
  for (let n = 0; n < srcLines.length; n++) {
    const m = /^([ \t]*)except\b[^:]*:(.*)$/.exec(srcLines[n]);
    if (!m) continue;
    const body = [m[2]];
    let end = n;
    for (let k = n + 1; k < srcLines.length; k++) {
      const line = srcLines[k];
      if (!line.trim()) { body.push(line); continue; }
      if (line.length - line.trimStart().length <= m[1].length) break;
      body.push(line);
      end = k;
    }
    add(n, end, body.join("\n"));
  }
  const hits = [];
  for (const { line, end, body } of blocks) {
    if (passesFailureOn(body) || (!answersSuccess(body) && withoutLogCalls(body).replace(/\bpass\b/g, "").replace(/[;\s]/g, "") !== "")) continue;
    let excused = false;
    for (let k = line; k <= end && !excused; k++) excused = allowed(original, k, "swallowed-error");
    if (!excused) hits.push(line);
  }
  return [...new Set(hits)];
}
const TEST_FILE = /(?:^|\/)(?:test|tests|spec|__tests__)(?:\/|$)|\.(?:test|spec)\.[^/]+$|(?:Test\.php|_test\.go|(?:^|\/)test_[^/]+\.py)$/i;
const TEST_START = /\b(?:it|test)\s*\(|\bdef\s+test_|\bfunction\s+test|#\[Test\]|\bfunc\s+Test|@Test\b/;
const SKIPPED_TEST = /\b(?:xit|xtest|markTestSkipped)\s*\(|\b(?:it|test)\s*\.\s*(?:skip|todo)\b|#\[[^\]\n]*\b(?:Skip|Disabled)\b|@(?:Disabled|Ignore|pytest\.mark\.skip(?:if)?|(?:unittest\.)?skip(?:If|Unless)?)\b|\bt\.Skip(?:Now|f)?\s*\(|\bpytest\.skip\s*\(|\braise\s+unittest\.SkipTest\b/i;
const lineStartsOf = (text) => {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  return starts;
};
const lineAtOffset = (starts, index) => {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= index) lo = mid; else hi = mid - 1; }
  return lo;
};
const indentOf = (line) => line.match(/^[ \t]*/)[0].length;
/** True when a suite, class or file that encloses this line is skipped or disabled. */
function skippedEnclosing(file, source, srcLines, origLines, atLine) {
  const ext = path.extname(file).toLowerCase();
  const starts = lineStartsOf(source);
  if ([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"].includes(ext)) {
    const re = /\b(?:describe|context)\s*\.\s*(?:skip|todo)\s*\(|\bx(?:describe|context)\s*\(/g;
    for (const m of source.matchAll(re)) {
      const open = m.index + m[0].length - 1;
      const close = matchParen(source, open);
      if (close !== -1 && atLine >= lineAtOffset(starts, m.index) && atLine <= lineAtOffset(starts, close)) return true;
    }
    return false;
  }
  if (ext === ".py") {
    if (srcLines.some((line) => !/^[ \t]/.test(line) && /^(?:pytest\.skip\s*\(|pytestmark\s*=.*skip|raise\s+unittest\.SkipTest\b)/i.test(line))) return true;
    for (let i = 0; i <= atLine; i++) {
      const m = /^([ \t]*)class\s+\w+/.exec(srcLines[i]);
      if (!m) continue;
      const indent = m[1].length;
      let end = i + 1;
      while (end < srcLines.length && (!srcLines[end].trim() || indentOf(srcLines[end]) > indent)) end++;
      if (atLine <= i || atLine >= end) continue;
      let start = i;
      while (start > 0) {
        const prev = srcLines[start - 1];
        if (!prev.trim()) break;
        if (/^\s*@/.test(prev) || /^\s/.test(prev) || /^\s*[)\]}]/.test(prev)) start--;
        else break;
      }
      const head = srcLines.slice(start, i + 1).join("\n");
      if (/@(?:unittest\.)?skip(?:If|Unless)?\b|@pytest\.mark\.skip(?:if)?\b/i.test(head)) return true;
      if (srcLines.slice(i, end).some((line) => /^\s*pytestmark\s*=.*skip/i.test(line))) return true;
    }
    return false;
  }
  if (ext === ".php") {
    if (/^markTestSkipped\s*\(/m.test(source)) return true;
    for (const m of source.matchAll(/\bclass\s+\w+/g)) {
      const open = source.indexOf("{", m.index);
      if (open === -1) continue;
      const close = matchBrace(source, open);
      const classLine = lineAtOffset(starts, m.index);
      if (close === -1 || atLine < classLine || atLine > lineAtOffset(starts, close)) continue;
      let start = classLine;
      while (start > 0 && (/^\s*#\[/.test(origLines[start - 1]) || /^\s*\*/.test(origLines[start - 1]) || /^\s*\/\*\*/.test(origLines[start - 1]) || /^\s*@/.test(origLines[start - 1]))) start--;
      const head = origLines.slice(start, classLine + 1).join("\n");
      if (/#\[[^\]]*\b(?:Skip|Disabled)\b/i.test(head) || /@(?:skip|disabled)\b/i.test(head)) return true;
      const body = source.slice(open, close);
      if (/\bfunction\s+(?:setUp|setUpBeforeClass|setUpClass)\b[^{]*\{[\s\S]*?\bmarkTestSkipped\s*\(/i.test(body)) return true;
    }
    return false;
  }
  if ([".java", ".kt"].includes(ext)) {
    for (const m of source.matchAll(/\bclass\s+\w+/g)) {
      const open = source.indexOf("{", m.index);
      if (open === -1) continue;
      const close = matchBrace(source, open);
      const classLine = lineAtOffset(starts, m.index);
      if (close === -1 || atLine < classLine || atLine > lineAtOffset(starts, close)) continue;
      let start = classLine;
      while (start > 0) {
        const prev = srcLines[start - 1];
        if (!prev.trim()) break;
        if (/^\s*@/.test(prev) || /^\s/.test(prev) || /^\s*[)\]}]/.test(prev)) start--;
        else break;
      }
      const head = srcLines.slice(start, classLine + 1).join("\n");
      if (/@(?:[\w.]+\.)?(?:Disabled|Ignore)\b/i.test(head)) return true;
    }
    return false;
  }
  if (ext === ".go") {
    if (origLines.some((line) => /^\/\/\s*(?:go:build|\+build)\b/i.test(line) && /\bignore\b/i.test(line))) return true;
    const main = /\bfunc\s+TestMain\s*\([^)]*\)\s*\{/.exec(source);
    if (main) {
      const open = source.indexOf("{", main.index);
      const close = matchBrace(source, open);
      const body = close === -1 ? "" : source.slice(open, close);
      if (!/\bm\.Run\s*\(/.test(body) || /\bos\.Exit\s*\(\s*0\s*\)/.test(body)) return true;
    }
    return false;
  }
  return false;
}
const CREDENTIAL = /(?:sk_live_|sk_test_|(?:STRIPE|PADDLE|PAYPAL|PAYMENT)_SECRET|secret[_A-Z]?key|api[_A-Z]?key|new\s+StripeClient|Stripe::setApiKey|stripe-signature|constructEvent|webhook.{0,40}(?:post|route)|(?:post|route).{0,40}webhook)/gi;
/** Payment server evidence; a public variable that holds the match is frontend evidence, not a server secret. */
function credentialEvidence(text) {
  const source = stripComments(text);
  for (const m of source.matchAll(CREDENTIAL)) {
    let start = m.index, end = m.index + m[0].length;
    while (start > 0 && /[A-Za-z0-9_$]/.test(source[start - 1])) start--;
    while (end < source.length && /[A-Za-z0-9_$]/.test(source[end])) end++;
    if (!/(?:NEXT_PUBLIC_|VITE_|PUBLIC_)/i.test(source.slice(start, end))) return true;
  }
  return false;
}
function proofMarks(text, file) {
  if (!TEST_FILE.test(file)) return [];
  const source = stripComments(text);
  const lines = text.split(/\r?\n/), srcLines = source.split(/\r?\n/), marks = [];
  const starts = srcLines.flatMap((line, i) => TEST_START.test(line) ? [i] : []);
  for (let i = 0; i < lines.length; i++) {
    const m = /payment-proof:\s*([a-z0-9-]+)/i.exec(lines[i]);
    if (!m) continue;
    const id = m[1];
    if (!KNOWN.has(id)) { marks.push({ id, error: `unknown payment-proof id ${id}` }); continue; }
    const following = starts.find((at) => at > i && at <= i + 2);
    const preceding = starts.filter((at) => at <= i).at(-1);
    const closedBeforeMark = preceding !== undefined && /;\s*$/.test(srcLines[preceding]);
    const start = following ?? (preceding !== undefined && !closedBeforeMark && i - preceding <= 15 ? preceding : undefined);
    const end = start === undefined ? -1 : starts.find((at) => at > start) ?? Math.min(start + 16, srcLines.length);
    const test = start === undefined ? "" : srcLines.slice(Math.max(0, start - 1), end).join("\n");
    const skipped = SKIPPED_TEST.test(test)
      || (start !== undefined && (skippedEnclosing(file, source, srcLines, lines, start) || skippedEnclosing(file, source, srcLines, lines, i)));
    marks.push({ id, ok: start !== undefined && !skipped });
  }
  return marks;
}
function selfTest() {
  const sample = (rule, bad, good) => {
    const check = RULES.find(([name]) => name === rule)[1];
    if (!check(bad, "src/payment.js") || check(good, "src/payment.js")) throw new Error(`${rule}: bad/good sample judged wrongly`);
  };
  const cases = [
    ["provider-secret", `const key='${"sk_" + "live_"}a9K3m7Q2v8N4x6B1'`, "const key='sk_test_fake'"],
    ["wildcard-cors", "origin: '*'", "origin: 'https://shop.example'"],
    ["reserialized-webhook", "constructEvent(JSON.stringify(req.body), sig)", "constructEvent(rawBody, sig)"],
    ["non-constant-time-signature", "signature === header", "$hmac === null"],
    ["floating-money", "const price = parseFloat(req.body.price)", "const price = Number(req.body.price)"],
    ["raw-card-data", "request.card_number", "request.card_last4"],
    ["disabled-signature-tolerance", "verify(event, { tolerance: 0 })", "verify(event, { tolerance: 300 })"],
  ];
  for (const [rule, bad, good] of cases) sample(rule, bad, good);
  const cors = RULES.find(([name]) => name === "wildcard-cors")[1];
  for (const bad of ["'allowed_origins' => ['*']", 'setHeader("Access-Control-Allow-Origin", "*")', "header('Access-Control-Allow-Origin: *')"]) if (!cors(bad)) throw new Error("wildcard-cors: bad sample judged wrongly");
  for (const [bad, good] of [
    ["const payload = JSON.stringify(req.body);\nconst sig = createHmac('sha256', secret).update(payload);", "const payload = req.body;\nconst sig = createHmac('sha256', secret).update(rawBody);"],
    ["$payload = json_encode($request->all());\n$hmac = hash_hmac('sha256', $payload, $secret);", "$payload = $request->getContent();\n$hmac = hash_hmac('sha256', $payload, $secret);"],
    ["payload = json.dumps(request.json)\nsig = hmac.new(secret, payload)", "payload = request.get_data()\nsig = hmac.new(secret, payload)"],
  ]) if (!reserializedBody(bad) || reserializedBody(good)) throw new Error("reserialized-webhook: multi-line sample judged wrongly");
  const packageSamples = [
    ["package.json", '{"dependencies":{"stripe":"^1"}}'],
    ["composer.json", '{"require":{"stripe/stripe-php":"^1"}}'],
    ["requirements.txt", "stripe==10.0.0"],
    ["pyproject.toml", '[project]\ndependencies = ["stripe>=10"]'],
    ["Pipfile", '[packages]\nstripe = "*"'],
    ["Gemfile", "gem 'stripe', '~> 13'"],
    ["go.mod", "require github.com/stripe/stripe-go/v76 v76.0.0"],
    ["Cargo.toml", '[dependencies]\nstripe = "0.1"'],
    ["pom.xml", "<dependency><groupId>com.stripe</groupId><artifactId>stripe-java</artifactId></dependency>"],
    ["build.gradle", "implementation 'com.stripe:stripe-java:20.0'"],
    ["build.gradle.kts", 'implementation("com.stripe:stripe-java:20.0")'],
    ["packages.config", '<package id="Stripe.net" version="1.0" />'],
    ["Directory.Packages.props", '<PackageVersion Include="Stripe.net" Version="1.0" />'],
  ];
  for (const [file, text] of packageSamples) if (!hasPaymentPackage(text, file)) throw new Error(`payment-package: ${file} was not recognised`);
  if (hasPaymentPackage('{"dependencies":{"react-square-grid":"^1","adyen-theme-colors-demo":"1"}}', "package.json") || hasPaymentPackage('{"description":"payment with stripe"}', "package.json")) throw new Error("payment-package: bad sample judged wrongly");
  if (!RULES.find(([name]) => name === "provider-secret")[1](`${"sk_" + "live_"}a9K3m7Q2v8N4x6B1`, "tests/payment.test.js")) throw new Error("provider-secret: a real-looking test key passed");
  if (staticFindings("tests/payment.test.js", "expect(() => verify(event, { tolerance: 0 })).toThrow();").length) throw new Error("tests: a configuration rule was applied to a test input");
  if (!staticFindings("tests/payment.test.js", `const key='${"sk_" + "live_"}a9K3m7Q2v8N4x6B1';`).length) throw new Error("tests: a real-looking key was not caught");
  if (staticFindings("src/payments.js", "// origin: '*'\nconst origin = 'https://shop.example';").length) throw new Error("comments: code in comments was scanned");
  if (!credentialEvidence("// PUBLIC_URL also configures redirects.\nconst key = process.env.STRIPE_SECRET;\nverify(constructEvent(raw, sig));")) throw new Error("credential-evidence: an independent comment hid a server secret");
  if (credentialEvidence("const key = process.env.NEXT_PUBLIC_STRIPE_SECRET;")) throw new Error("credential-evidence: a public variable was taken for a server secret");
  for (const line of ["if (signature !== expected) return;", "sig == computed", "$signature === $expectedSignature"]) if (!badSignatureCompare(line)) throw new Error(`non-constant-time-signature: passed: ${line}`);
  for (const line of ["design === header", "signature === null", "timingSafeEqual(signature, expected)"]) if (badSignatureCompare(line)) throw new Error(`non-constant-time-signature: wrongly refused: ${line}`);
  const deep = (comment) => `${"const a = 1;\n".repeat(20)}${comment}const options = {\n  origin: '*',\n};\n${"const b = 1;\n".repeat(20)}`;
  const once = staticFindings("src/payments.js", deep(""));
  if (once.length !== 1 || !once[0].startsWith("src/payments.js:22:")) throw new Error(`one fault must be told once, on its line: ${once.join(" | ")}`);
  if (staticFindings("src/payments.js", deep("").replace("  origin", "  // payment-check: allow wildcard-cors because public price list\n  origin")).length) throw new Error("an exception beside its line was not taken");
  if (!hasServerPackage('{"dependencies":{"stripe":"^1"}}', "package.json") || hasServerPackage('{"dependencies":{"@stripe/stripe-js":"^1","@stripe/react-stripe-js":"^1"}}', "package.json") || !hasServerPackage('{"require":{"laravel/cashier":"^1"}}', "composer.json")) throw new Error("server-package: bad/good sample judged wrongly");
  const marks = proofMarks("// payment-proof: event-twice\nit('one effect', () => {});", "tests/payments.test.js");
  const skipped = proofMarks("// payment-proof: event-twice\nit.skip('one effect', () => {});", "tests/payments.test.js");
  const inside = proofMarks("it('one effect', () => {\n  // payment-proof: event-twice\n});", "tests/payments.test.js");
  const detached = proofMarks("it('unrelated', () => {});\n\n// payment-proof: event-twice\nconst note = 'no test here';", "tests/payments.test.js");
  if (!marks[0]?.ok || skipped[0]?.ok || !inside[0]?.ok || detached[0]?.ok) throw new Error("proof-mark: bad/good sample judged wrongly");
  const commented = proofMarks("/*\n// payment-proof: event-twice\nit('one effect', () => {});\n*/", "tests/payments.test.js");
  if (commented[0]?.ok) throw new Error("proof-mark: a commented-out test counted");
  for (const [file, code] of [
    ["tests/payments.test.js", "// payment-proof: event-twice\ndescribe.skip('payments', () => {\n  it('one effect', () => {});\n});"],
    ["tests/payments.test.js", "// payment-proof: event-twice\nxdescribe('payments', () => {\n  it('one effect', () => {});\n});"],
    ["tests/payments.test.js", "// payment-proof: event-twice\ndescribe.todo('payments', () => {\n  it('one effect', () => {});\n});"],
    ["tests/payments.test.js", "// payment-proof: event-twice\ncontext.skip('payments', () => {\n  it('one effect', () => {});\n});"],
    ["tests/test_payment.py", "# payment-proof: event-twice\n@unittest.skip('later')\nclass PaymentTest:\n    def test_one(self):\n        pass"],
    ["tests/PaymentTest.php", "// payment-proof: event-twice\n#[Skip]\nclass PaymentTest {\n  #[Test]\n  public function test_one() {}\n}"],
    ["tests/PaymentTest.java", "// payment-proof: event-twice\n@Disabled\nclass PaymentTest {\n  @Test\n  void one() {}\n}"],
  ]) if (proofMarks(code, file)[0]?.ok) throw new Error(`proof-mark: a skipped enclosing suite counted: ${file}`);
  if (!answersSuccess("res.json({ 'received': true })") || !answersSuccess("return response('ok')") || !answersSuccess("res.status(204).end()") || answersSuccess("console.log(200)")) throw new Error("answersSuccess: bad/good sample judged wrongly");
  for (const [file, code] of [
    ["src/payment.js", "try { charge(); } catch (error) { console.error(error); res.status(200).end(); }"],
    ["src/payment.js", "try { charge(); } catch {}"],
    ["src/payment.js", "charge().catch(console.error);"],
    ["src/payment.js", "try { charge(); } catch (error) { console.error('Payment SDK may throw on decline'); res.status(200).end(); }"],
    ["src/PaymentController.php", "<?php\ntry { charge(); } catch (\\Throwable $e) {\n  Log::error($e->getMessage());\n  return response()->json(['ok' => true]);\n}\n"],
    ["src/payment.py", "try:\n    charge()\nexcept Exception:\n    pass\n"],
  ]) if (!swallowedErrors(file, code).length) throw new Error(`swallowed-error: swallowed sample not refused: ${code}`);
  const lined = swallowedErrors("src/payment.js", "try {\n  charge();\n} catch (error) {\n  console.error(error);\n}\n");
  if (lined.length !== 1 || lined[0] !== 2) throw new Error(`swallowed-error: must report the line of the catch: ${lined.join(", ")}`);
  for (const [file, code] of [
    ["src/payment.js", "try { charge(); } catch (error) { console.error(error); throw error; }"],
    ["src/payment.js", "try { charge(); } catch (error) { res.status(500).json({ error: 'failed' }); }"],
    ["src/payment.js", "try { charge(); } catch (error) { abort(500); }"],
    ["src/payment.js", "try { charge(); } catch (error) { order.state = 'unclear'; return null; }"],
    ["src/payment.js", "try { charge(); } catch (error) { console.error('}'); throw error; }"],
  ]) if (swallowedErrors(file, code).length) throw new Error(`swallowed-error: working sample refused: ${code}`);
  if (swallowedErrors("tests/payment.test.js", "try { charge(); } catch {}").length || swallowedErrors("src/order.js", "try { charge(); } catch {}").length) throw new Error("swallowed-error: test or non-payment file scanned");
  if (swallowedErrors("src/payment.js", "try { charge(); } catch (error) {\n  // payment-check: allow swallowed-error because duplicate events are harmless\n  console.error(error);\n}").length) throw new Error("swallowed-error: an exception comment was not taken");
  const rules = new Set([...RULES.map(([name]) => name), "swallowed-error"]).size;
  console.log(`check-payments: self-test ok (${rules} rules)`);
}
if (process.argv.length === 3 && process.argv[2] === "--self-test") {
  try { selfTest(); } catch (error) { console.error(`check-payments: self-test failed: ${error.message}`); process.exit(1); }
  process.exit(0);
}
if (process.argv.length !== 2) { console.error("check-payments: usage: node scripts/check-payments.mjs [--self-test]"); process.exit(2); }
const git = spawnSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 1 << 27 });
if (git.status !== 0) { console.error("check-payments: run it at the root of a git repository"); process.exit(2); }
const files = git.stdout.split("\0").filter(Boolean).map(normalize).filter((f) => !excluded(f));
const content = new Map();
for (const file of files) try { content.set(file, fs.readFileSync(file, "utf8")); } catch { /* Removed tracked files are absent from the working tree. */ }
const takesMoney = [...content].some(([file, text]) => (MANIFEST.test(file) || LOCK.test(path.basename(file))) && hasPaymentPackage(text, file) || hasPayment(text, file));
if (!takesMoney) { console.log("check-payments: no payment code here"); process.exit(0); }
const findings = [];
const scanned = [...content].filter(([f]) => CODE.test(f) && !LOCK.test(path.basename(f)) && !MANIFEST.test(f));
for (const [file, text] of scanned) findings.push(...staticFindings(file, text));
const paymentFiles = scanned.filter(([f, t]) => HOST.test(stripComments(t)) || /webhook|payment|checkout/i.test(f));
const server = [...content].some(([f, t]) => hasServerPackage(t, f)) || paymentFiles.some(([f, t]) => credentialEvidence(t));
let proofCount = 0, notNeeded = 0;
const marked = new Map(), notNeededIds = new Set();
for (const [file, text] of content) {
  for (const mark of proofMarks(text, file)) {
    if (mark.error) findings.push(`${file}: ${mark.error}; use one of ${[...KNOWN.keys()].join(", ")}`);
    else if (mark.ok) marked.set(mark.id, file);
    else findings.push(`${file}: payment-proof ${mark.id} is not attached to an active test in the next 15 lines`);
  }
}
const paydoc = content.get("docs/PAYMENTS.md") ?? "";
for (const line of paydoc.split(/\r?\n/)) {
  const m = /^\s*payment-proof-not-needed:\s*([a-z0-9-]+)\s+because\s+(.+)$/i.exec(line);
  if (!m) continue;
  if (!KNOWN.has(m[1])) findings.push(`docs/PAYMENTS.md: unknown payment-proof-not-needed id ${m[1]}; use one of ${[...KNOWN.keys()].join(", ")}`);
  else if (m[2].trim().split(/\s+/).length < 3) findings.push(`docs/PAYMENTS.md: ${m[1]} needs a reason of at least three words`);
  else notNeededIds.add(m[1]);
}
if (server) for (const [id, description] of PROOFS) {
  if (!marked.has(id) && !notNeededIds.has(id)) findings.push(`docs/PAYMENTS.md: missing proof ${id}: ${description}`);
  if (marked.has(id)) proofCount++;
  if (notNeededIds.has(id)) notNeeded++;
}
if (!server) console.log(`check-payments: frontend-only evidence (no server provider secret or webhook); proofs not required`);
if (findings.length) { console.error(`check-payments: ${findings.length} finding(s)\n${findings.map((f) => `  - ${f}`).join("\n")}`); process.exit(1); }
console.log(`check-payments: ok (${scanned.length} files, ${proofCount} proofs, ${notNeeded} not needed)`);
