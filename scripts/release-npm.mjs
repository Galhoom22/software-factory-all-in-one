#!/usr/bin/env node
/**
 * Release from the **public kit** git root: raise package.json, rebuild the generated lists, run the gates, commit them
 * with CHANGELOG.md, tag that commit and push both. The release page on GitHub is yours to create then; the last lines say how. Write the notes of the new version in CHANGELOG.md first and leave them uncommitted.
 * Refuse nested planning checkouts (no .git beside package.json) so tags do not land on the wrong remote.
 *
 *   npm run release:patch|minor|major
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RECORDS } from "./kit-files.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The whole command line must be one bump word: an ignored "--dry-run" would release for real.
const bump = process.argv.slice(2).join(" ").toLowerCase();
if (!["patch", "minor", "major"].includes(bump)) {
  console.error("usage: npm run release:patch|minor|major");
  process.exit(2);
}
// `npm run release:patch --dry-run` keeps the flag for npm itself and passes it only here.
if (process.env.npm_config_dry_run === "true") {
  console.error("release-npm: there is no dry run; nothing was released.");
  process.exit(2);
}

if (!fs.existsSync(path.join(root, ".git"))) {
  console.error(
    "release-npm: run from a clone of Galhoom22/software-factory-all-in-one (package.json at the git root).\n" +
      "From a planning nest, bump CHANGELOG + package.json, sync, then: gh release create vX.Y.Z (tag push runs publish-npm.yml).",
  );
  process.exit(1);
}

function die(msg) {
  console.error(`release-npm: ${msg}`);
  process.exit(1);
}
const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
/** A step that must succeed; its own output explains a failure. */
function step(cmd, args, options = {}) {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", ...options });
  return !r.error && r.status === 0;
}

// The tag must sit on a commit of main (publish-npm.yml refuses any other), and carry nothing but the release.
if (git("branch", "--show-current").stdout.trim() !== "main") die("switch to main first; nothing was released.");
if (git("fetch", "origin", "main").status !== 0) die("could not reach origin; nothing was released.");
if (git("rev-parse", "HEAD").stdout !== git("rev-parse", "origin/main").stdout) die("main differs from origin/main; pull or merge first. Nothing was released.");
const touched = git("status", "--porcelain").stdout.split("\n").filter(Boolean).map((l) => l.slice(3));
// scripts/build-manifest.mjs writes these from the rest of the kit, and package.json is on their list.
const GENERATED = ["routing-manifest.json", ...RECORDS];
if (touched.some((p) => p !== "CHANGELOG.md" && !GENERATED.includes(p))) die(`only CHANGELOG.md may hold uncommitted changes, found: ${touched.join(", ")}. Nothing was released.`);

const packageFile = path.join(root, "package.json");
const before = fs.readFileSync(packageFile, "utf8");
const generated = GENERATED.map((f) => [path.join(root, f), fs.readFileSync(path.join(root, f))]);
const parts = JSON.parse(before).version.split(".").map(Number);
const at = ["major", "minor", "patch"].indexOf(bump);
const next = parts.map((n, i) => (i < at ? n : i === at ? n + 1 : 0)).join(".");
const tag = `v${next}`;
// A pushed tag never moves (SF-16), so the notes, the free tag and the green gates all come before it.
if (spawnSync(process.execPath, [path.join(root, "scripts", "release-notes.mjs"), next]).status !== 0) die(`CHANGELOG.md has no notes for ${next}; nothing was released.`);
if (git("ls-remote", "--tags", "origin", `refs/tags/${tag}`).stdout.trim() || git("tag", "--list", tag).stdout.trim()) die(`${tag} already exists; nothing was released.`);

fs.writeFileSync(packageFile, before.replace(`"version": "${parts.join(".")}"`, `"version": "${next}"`));
// Windows starts npm.cmd only through a shell; the command line is fixed text.
if (!step(process.execPath, [path.join(root, "scripts", "build-manifest.mjs")]) || !step("npm test", [], { shell: true })) {
  fs.writeFileSync(packageFile, before);
  for (const [file, bytes] of generated) fs.writeFileSync(file, bytes);
  die("the gates failed; every file is back as it was and nothing was released.");
}
if (!step("git", ["commit", "-m", `chore(release): ${next}`, "--", "package.json", "CHANGELOG.md", ...GENERATED])) die("the commit failed; nothing was pushed.");
if (!step("git", ["tag", "-a", tag, "-m", tag])) die("the tag failed; the release commit is local and nothing was pushed.");
// Both or neither, and only this tag: following tags (an option, or a setting of this machine) would send every other tag of this clone.
if (!step("git", ["push", "--atomic", "--no-follow-tags", "origin", "HEAD:refs/heads/main", `refs/tags/${tag}`])) die(`the push was not confirmed. The commit and ${tag} exist here; whether they reached GitHub, only GitHub knows (a connection can break after it accepted them). Look first: git ls-remote origin main ${tag}`);
console.log(`${tag} pushed. publish-npm.yml publishes it to npm via Trusted Publishing (OIDC).

One step is left, the release page on GitHub (SF-16):
  node scripts/release-notes.mjs ${next} ../notes-${next}.md
  gh release create ${tag} --verify-tag --title "${tag}" --notes-file ../notes-${next}.md`);
