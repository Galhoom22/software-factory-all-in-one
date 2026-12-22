#!/usr/bin/env node
/**
 * Compares the version each technology pack pins with the latest stable release in its official registry.
 *
 *   node scripts/list-stale-pins.mjs              ask the registries; exit 1 when a pack is behind or a registry did not answer
 *   node scripts/list-stale-pins.mjs --self-test  offline: the comparison works and every pack is listed below
 *
 * Run it before a release and whenever you refresh packs (07-judgment/playbook-freshness.md). It needs the network,
 * so it is not a merge gate. A difference is a prompt to read the official release notes, never a reason to swap the number alone.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PACKS = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "technologies");

const get = async (url, as = "json") => {
  const res = await fetch(url, { headers: { "User-Agent": "software-factory-pin-check" }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res[as]();
};
const newest = (versions) =>
  versions
    .filter((v) => /^\d+(\.\d+)+$/.test(v))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .at(-1);
const npm = (name) => async () => (await get(`https://registry.npmjs.org/-/package/${name}/dist-tags`)).latest;
const pypi = (name) => async () => (await get(`https://pypi.org/pypi/${name}/json`)).info.version;
const packagist = (name) => async () => newest((await get(`https://repo.packagist.org/p2/${name}.json`)).packages[name].map((p) => p.version.replace(/^v/, "")));
const maven = (url) => async () => newest([...(await get(url, "text")).matchAll(/<version>([^<]+)/g)].map((m) => m[1]));
const github = (repo, tag) => async () => newest((await get(`https://api.github.com/repos/${repo}/releases?per_page=60`)).filter((r) => !r.prerelease).map((r) => tag.exec(r.tag_name)?.[1] ?? ""));
const google = (artifact) => maven(`https://dl.google.com/dl/android/maven2/${artifact}/maven-metadata.xml`);

// slug: [how many version parts the pack pins, latest stable release]
const SOURCES = {
  alpinejs: [3, npm("alpinejs")],
  android: [3, google("androidx/compose/compose-bom")],
  "android-room": [3, google("androidx/room3/room3-runtime")],
  "android-workmanager": [3, google("androidx/work/work-runtime")],
  angular: [3, npm("@angular/core")],
  dart: [3, async () => (await get("https://storage.googleapis.com/dart-archive/channels/stable/release/latest/VERSION")).version],
  django: [3, pypi("django")],
  electron: [3, npm("electron")],
  fastapi: [3, pypi("fastapi")],
  filament: [1, packagist("filament/filament")],
  flutter: [
    3,
    async () => {
      const { current_release, releases } = await get("https://storage.googleapis.com/flutter_infra_release/releases/releases_linux.json");
      return releases.find((r) => r.hash === current_release.stable).version;
    },
  ],
  go: [3, async () => (await get("https://go.dev/dl/?mode=json"))[0].version.replace("go", "")],
  inertiajs: [1, npm("@inertiajs/core")],
  kotlin: [3, github("JetBrains/kotlin", /^v(\d+\.\d+\.\d+)$/)],
  "kotlin-multiplatform": [2, github("JetBrains/kotlin", /^v(\d+\.\d+\.\d+)$/)],
  laravel: [1, packagist("laravel/framework")],
  livewire: [1, packagist("livewire/livewire")],
  nextjs: [3, npm("next")],
  nodejs: [3, async () => (await get("https://nodejs.org/dist/index.json")).find((r) => r.lts).version.replace("v", "")],
  php: [2, async () => newest(Object.values(await get("https://www.php.net/releases/?json")).map((r) => r.version))],
  python: [3, async () => newest((await get("https://www.python.org/api/v2/downloads/release/?is_published=true&pre_release=false")).map((r) => r.name.replace("Python ", "")))],
  react: [3, npm("react")],
  "react-native": [3, npm("react-native")],
  rust: [3, async () => /\[pkg\.rust\]\s*version = "([\d.]+)/.exec(await get("https://static.rust-lang.org/dist/channel-rust-stable.toml", "text"))[1]],
  "spring-boot": [3, async () => (await get("https://api.spring.io/projects/spring-boot/releases"))._embedded.releases.find((r) => r.current).version],
  sveltekit: [3, npm("@sveltejs/kit")],
  swift: [3, github("swiftlang/swift", /^swift-(\d+(?:\.\d+)+)-RELEASE$/)],
  symfony: [3, async () => (await get("https://symfony.com/releases.json")).symfony_versions.stable],
  tailwindcss: [1, npm("tailwindcss")],
  tauri: [3, async () => (await get("https://crates.io/api/v1/crates/tauri")).crate.max_stable_version],
  typescript: [3, npm("typescript")],
  vue: [3, npm("vue")],
  wordpress: [2, async () => (await get("https://api.wordpress.org/core/version-check/1.7/")).offers[0].version],
};

// No single registry number decides these pins; check them on the vendor's own pages.
const BY_HAND = {
  "aspnet-core": "pinned to the .NET LTS",
  csharp: "pinned to the .NET LTS",
  css: "dated standard",
  dotnet: "pinned to the LTS, not to the newest release",
  "dotnet-maui": "pinned to the .NET LTS",
  html: "living standard",
  java: "pinned to the LTS, not to the newest release",
  javascript: "yearly standard",
  "laravel-go": "beta, documentation only",
  "laravel-rust": "beta, documentation only",
  "shopify-themes": "dated documentation",
  swiftdata: "ships with Xcode",
  swiftui: "ships with Xcode",
  uikit: "ships with Xcode",
  webextensions: "manifest format",
};

// A date (2026-11-21) or a prerelease (3.1.0-alpha) on the pin line is not the pin.
const pins = (readme, version, parts) => {
  const wanted = version.split(".").slice(0, parts).join("\\.");
  return new RegExp(`(?<![\\d.-])v?${wanted}(?![\\d-])`).test(readme);
};

const slugs = fs.readdirSync(PACKS, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "_pack-template").map((d) => d.name);

function selfTest() {
  const problems = [];
  for (const [text, version, parts, expected] of [
    ["**Go 1.27** (current **go1.27.5**)", "1.27.5", 3, true],
    ["**Go 1.27** (current **go1.27.4**)", "1.27.5", 3, false],
    ["current **v26.15.1**", "26.15.1", 3, true],
    ["released **1.27.51**", "1.27.5", 3, false],
    ["**Laravel 13.x**", "13.48.0", 1, true],
    ["**Laravel 13.x**", "14.0.0", 1, false],
    ["**Laravel 13.x** (released 2026-03-17)", "17.0.0", 1, false],
    ["**Room 3.0.3**; the page also lists **3.1.0-alpha**", "3.1.0", 3, false],
  ]) {
    if (pins(text, version, parts) !== expected) problems.push(`"${text}" against ${version}: expected ${expected}`);
  }
  if (newest(["1.9.0", "1.10.0", "2.0.0-beta"]) !== "1.10.0") problems.push("newest() must sort by number and skip prereleases");
  for (const slug of slugs) if (!(slug in SOURCES) && !(slug in BY_HAND)) problems.push(`technologies/${slug}/ is in neither SOURCES nor BY_HAND`);
  for (const slug of [...Object.keys(SOURCES), ...Object.keys(BY_HAND)]) if (!slugs.includes(slug)) problems.push(`${slug} is listed but technologies/${slug}/ does not exist`);
  return problems;
}

if (process.argv.includes("--self-test")) {
  const problems = selfTest();
  if (problems.length) {
    console.error(`list-stale-pins self-test: FAIL\n  - ${problems.join("\n  - ")}`);
    process.exit(1);
  }
  console.log(`list-stale-pins self-test: ok (${Object.keys(SOURCES).length} packs with a registry, ${Object.keys(BY_HAND).length} checked by hand)`);
} else {
  const results = await Promise.all(
    Object.entries(SOURCES).map(async ([slug, [parts, latest]]) => {
      try {
        const version = await latest();
        if (!/^\d+(\.\d+)*$/.test(version ?? "")) throw new Error(`unexpected version "${version}"`);
        // Only the pin line counts: a version mentioned further down is not the pin.
        const pinLine = fs.readFileSync(path.join(PACKS, slug, "README.md"), "utf8").split(/\r?\n/).find((l) => l.startsWith("**Pinned slice"));
        return { slug, version, state: pins(pinLine ?? "", version, parts) ? "current" : "BEHIND" };
      } catch (error) {
        return { slug, version: "", state: `NO ANSWER (${error.message})` };
      }
    }),
  );
  for (const { slug, version, state } of results) if (state !== "current") console.log(`${state}  ${slug}  latest ${version || "unknown"}`);
  const current = results.filter((r) => r.state === "current").length;
  console.log(`list-stale-pins: ${current}/${results.length} packs name the latest release`);
  console.log(`Check by hand: ${Object.entries(BY_HAND).map(([slug, why]) => `${slug} (${why})`).join(", ")}`);
  if (current < results.length) process.exitCode = 1;
}
