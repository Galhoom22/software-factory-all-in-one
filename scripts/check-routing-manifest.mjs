#!/usr/bin/env node
/** CI wrapper: verify routing-manifest.json matches a fresh build (SF-58). */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const r = spawnSync(process.execPath, [path.join(here, "build-manifest.mjs"), "--check"], {
  stdio: "inherit",
});
process.exit(r.status ?? 1);
