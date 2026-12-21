#!/usr/bin/env node
/**
 * Bump package.json via `npm version` and push the tag from the **public kit** git root.
 * Refuse nested planning checkouts (no .git beside package.json) so tags do not land on the wrong remote.
 *
 *   node scripts/release-npm.mjs patch|minor|major
 *   npm run release:patch
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The whole command line must be one bump word: an ignored "--dry-run" would release for real.
const bump = process.argv.slice(2).join(" ").toLowerCase();
if (!["patch", "minor", "major"].includes(bump)) {
  console.error("usage: node scripts/release-npm.mjs patch|minor|major");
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

function run(cmd, args) {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", shell: false });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run("npm", ["version", bump, "-m", "chore(release): %s"]);
run("git", ["push", "--follow-tags"]);
console.log("Tag pushed. publish-npm.yml should publish to npm via Trusted Publishing (OIDC).");
