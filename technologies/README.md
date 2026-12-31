# Technologies — reusable stack references

**What this is:** a growing library of **per-technology** packs. Goal: when an agent writes code in that stack, the result is **modern syntax**, **Clean Code**, **sound architecture**, and **patterns only when earned** — using **today’s** official standards, not memory.

**What this is not:** a second SRS, a full vendor-manual mirror, a silent upgrade of a product’s pinned versions, or permission to force one stack onto every product.

**Select before craft:** which language/framework/packages a product uses is decided by **that product’s requirements** ([`07-judgment/stack-selection.md`](../07-judgment/stack-selection.md)). Packs teach **how to write well** in a chosen stack. They never mean “always use TALL / always use Next / always use Filament.”

**TALL / VILT / PHP compositions:** which packs to open together → [`php-laravel-compositions.md`](php-laravel-compositions.md).

**Packages over reinvention:** for non-trivial capabilities, prefer a **verified** ecosystem package when it saves cost and raises professionalism — see [`07-judgment/packages.md`](../07-judgment/packages.md). Never add a package for a few obvious lines.

## Does this meet the quality bar?

| Need | How the library meets it |
|------|--------------------------|
| Latest standards / modern syntax | Version slice `use-these.md` + `stop-using.md`; **automatic** re-check of official docs before coding |
| Clean Code | Each pack’s `quality.md` (the stack form) + the always-on, stack-neutral [`07-judgment/code-quality.md`](../07-judgment/code-quality.md) and its [`code-quality/`](../code-quality/README.md) packs |
| Clean / modular architecture | `quality.md` + product `ARCHITECTURE.md` (framework pack when present) |
| Good design patterns | Link to [`07-judgment/design-patterns.md`](../07-judgment/design-patterns.md) — problem→naive→enhance; no pattern-for-show |
| Auto search without owner ask | **Hard rule below** — Context7 / official vendor pages every non-trivial coding session on that stack |

If a pack is missing a row above, deepen that pack — do not invent a parallel bible outside `technologies/`.

## Layout

```text
software-factory-all-in-one/technologies/
  README.md                 ← this file (agent protocol)
  _pack-template/           ← copy when adding Laravel, Next.js, …
  php/                      ← first language pack
    README.md
    official-refs.md
    best-practices.md
    quality.md              ← Clean Code + architecture + patterns in PHP form
    php-8.6/
      use-these.md
      stop-using.md
      common-mistakes.md
  laravel/                  ← Laravel 13 pack
  tailwindcss/              ← Tailwind CSS v4 pack
  alpinejs/                 ← Alpine.js 3.x pack
  livewire/                 ← Livewire 4.x pack
  filament/                 ← Filament 5.x pack
  javascript/               ← ECMAScript / JavaScript language pack
  typescript/               ← TypeScript 7.1 language pack
  kotlin/                   ← Kotlin 2.5 language pack
  html/                     ← HTML Living Standard pack
  css/                      ← CSS (Snapshot 2026) pack
  inertiajs/                ← Inertia.js 3.x pack
  vue/                      ← Vue 3 pack
  react/                    ← React 19 pack
  symfony/                  ← Symfony 8 pack
  php-laravel-compositions.md ← TALL / VILT / PHP pack map
  nextjs/                   ← Next.js 16 pack
  csharp/                   ← C# 14 (.NET 10) pack
  dotnet/                    ← .NET 10 LTS platform pack
  rust/                      ← Rust 1.101 + edition 2024 pack
  swift/                     ← Swift 6.4 language pack
  swiftui/                   ← SwiftUI (27 SDKs) + Apple app delivery pack
  android/                   ← Android with Jetpack Compose 1.13 pack
  android-room/              ← Jetpack Room 3.0.x pack
  android-workmanager/       ← WorkManager 2.12 pack
  dart/                      ← Dart 3.14 language pack
  flutter/                   ← Flutter 3.50 pack
  react-native/              ← React Native pack (Expo SDK 58 on 0.88; 0.89 without a framework)
  electron/                  ← Electron 45 pack
  tauri/                     ← Tauri 2 pack
  webextensions/             ← Browser extensions (Manifest V3) pack
  pwa/                       ← Progressive web apps pack (install, offline, updates, push)
  remotion/                  ← Remotion 4 pack (videos and pictures from React)
  python/                    ← Python 3.15 language pack
  go/                        ← Go 1.27 language pack
  nodejs/                    ← Node.js 26 LTS runtime pack
  java/                      ← Java 25 LTS language pack
  django/                    ← Django 6.1 pack
  fastapi/                   ← FastAPI 0.170 pack
  spring-boot/               ← Spring Boot 4.2 pack
  angular/                   ← Angular 22 pack
  sveltekit/                 ← SvelteKit 3 + Svelte 5 pack
  aspnet-core/               ← ASP.NET Core 10 pack
  uikit/                     ← UIKit (iOS interop) pack
  swiftdata/                 ← SwiftData pack
  dotnet-maui/               ← .NET MAUI 10 pack
  kotlin-multiplatform/      ← Kotlin Multiplatform 2.5 pack
  wordpress/                 ← WordPress 7.2 pack (themes, blocks, plugins)
  shopify-themes/            ← Shopify themes pack (Liquid, sections, blocks; dated 2026 slice)
  laravel-go/                ← Laravel for Go 0.x (beta) pack
  laravel-rust/              ← Laravel for Rust 0.x (beta) pack
```

| Folder naming | Rule |
|---------------|------|
| Top-level slug | Lowercase, hyphenated (`php`, `spring-boot`, `android-room`); every pack folder is named in this README, as a row of the tree above (`check-structure.mjs` fails a pack folder this README does not name) |
| Previous version slice | Holds only what differs from the current slice and says so in its first line; the reader opens both |
| Version slice | `<name>-<exact line>`, named for the slug or the product's short name (`php-8.6`, `tailwindcss-v4`, `laravel-go-0.x`, `maui-10`, `kmp-2.5`); each pack's `README.md` names its current slice |
| Required files | See [`_pack-template/README.md`](_pack-template/README.md) — always include `quality.md` |

## How agents must use a pack (hard rules)

**Current docs gate** (a pack that says "Context7: ID open" has none yet: resolve it on first use and send it upstream)**:** Context7 MCP and/or official vendor pages this session — [`07-judgment/context7-docs.md`](../07-judgment/context7-docs.md). Packs distill craft; they do not replace a freshness check on non-trivial APIs.

**Before** treating a stack as the product default: run [`07-judgment/stack-selection.md`](../07-judgment/stack-selection.md) (requirements → options → recommendation → ADR/SRS pin). Do not invent a product stack from pack availability.

When the task writes or reviews code in a stack the product **already pinned** (or the owner named for a greenfield after selection):

1. **Open the pack first** — `best-practices.md`, `quality.md`, and the version slice that matches the product's pin (`use-these` / `stop-using` / `common-mistakes`). A product still pinned to a beta line opens the retained beta slice, never the stable one.
2. **Automatic latest check (no owner ask):** re-verify the pinned line on the **official** vendor site and/or Context7 in that session before non-trivial code. Memory and old chat are not evidence of “latest.” Same duty applies when the owner **names** a stack to work with — see **Owner names a stack** below. For a pack marked **beta**, this check also looks for the stable release and, when it has shipped, runs **Beta packs and graduation** below in the same session.
3. **Apply the full bar:** modern syntax **and** Clean Code **and** architecture fit **and** patterns only when earned (see pack `quality.md`). In every `stop-using.md` the left column stays out of new code; when you touch old code, migrate it in the same change if that is cheap. A change fails the bar when its syntax is old, when it is modern but unreadable or layered wrong, or when it is so clever that the intent is hidden.
4. **Product SRS wins** for which version the product runs. If the pack is ahead of SRS, do not upgrade silently — propose an ADR.
5. **If the pack is missing** for a stack the owner named **or the owner pastes an official docs URL**: create/deepen it from `_pack-template/` the same session, fill from that URL + related official pages today, update [`coverage/`](../coverage/README.md), and land it through a pull request to the factory repository.
6. Prefer **deepening** an existing pack over a second folder with the same slug.

## Owner names a stack (hard trigger — no ask)

When the owner says they will **use / work on / build with** a technology (e.g. “we’ll use Laravel”, “start with Filament”, in any language), treat that as an immediate cue — **do not wait** for “update the factory” or a docs URL paste:

1. **Search latest (same session):** open official vendor docs and/or Context7 for that stack’s **current stable** line. Memory and old chat are not evidence.
2. **Compare to the factory pack:** read `technologies/<slug>/` (or note that it is missing). Match version slice, `use-these` / `stop-using`, `official-refs` dates, and `quality.md` against what official docs say **today**.
3. **If current:** say so briefly and proceed with advice/coding from the pack + product SRS pin.
4. **If stale or missing:** update or create the pack from `_pack-template/` the **same session** (latest line + use/stop/mistakes + quality + dated official-refs), bump [`coverage/`](../coverage/README.md), and propose it upstream as a pull request (SF-14); a vendored copy is never edited in place. The factory is a **starting point that must stay current**, not a frozen snapshot.
5. **Product SRS still wins** for what that product *runs*. If the pack moves ahead of a product pin, update the pack and **propose** an ADR — do not silently bump production versions.
6. Still run [`07-judgment/stack-selection.md`](../07-judgment/stack-selection.md) when the question is “which stack?” — this trigger is for **freshness of craft**, not for forcing one stack onto every product.

## Beta packs and graduation (hard trigger — no ask)

A pack whose pinned line the **vendor itself labels beta or preview** is marked **✅ (beta)** in the packs table. Its rules are as sourced as any other pack; what differs is how long they last. A 0.x line the vendor publishes as its stable channel (whose minor releases may still break, as some frameworks warn) is **not** beta: pin it and read the release notes on every bump, as an ordinary pack.

**While beta:**

- **Product use:** [`stack-selection.md`](../07-judgment/stack-selection.md) may recommend a beta framework only with the pre-1.0 risk named in the product ADR. Pin exact versions in the manifest and lockfile, and upgrade only through the vendor's published upgrade procedure; where none exists, re-read the docs pages the product relies on before each upgrade.
- **Pack scope:** the pack README keeps a **Graduation to stable** section that names the stable-release signal for that framework and lists the official topics not yet distilled. Until they are distilled, an agent opens those pages on demand under rule 2 above.

**Graduation trigger:** whenever a session opens a beta pack, check the signal its README names, such as the docs version header, the beta notice on the installation page, or the package registry. Once the vendor declares a stable line, graduate the pack in that same session, without waiting to be asked.

**Graduation steps (one pull request):**

1. **New slice:** add `<slug>-<stable line>/` from the stable docs, with use / stop / mistakes, and date the check. When the stable line is still 0.x, name the slice for the first stable release (`<slug>-0.N/`), so it never shares a name with the beta slice.
2. **Re-verify everything:** check every rule in `best-practices.md` and `quality.md`, and every beta-slice rule you carry forward, against the stable docs. Put each renamed or removed API in the new slice's `stop-using.md` with its replacement. Delete from the pack-level files any claim no stable page confirms ([SF-37](../DECISIONS.md#sf-37-nothing-enters-the-kit-without-a-trusted-relevant-and-current-source)); if the beta docs still confirm it and the beta slice lacks it, move it into the beta slice first. Leave the beta slice's own claims in place: they stay true for the beta line, sourced from the beta docs (see step 6).
3. **Close the topic gap:** distill every topic in the README's not-yet-distilled list. Do security first (authentication, authorization, CSRF, sessions, rate limiting, hashing), then operations (migrations, queues, scheduling, errors and logging, caching, mail, file storage).
4. **Record the stable contract** in `official-refs.md`: the version and support policy, how breaking changes are announced, the changelog or upgrade-guide URL, the package registry entry and the Context7 ID.
5. **Re-mark:** pin the exact stable version in the README, drop the beta marker in the packs table, and raise the coverage score only after steps 1–4. Then add a CHANGELOG entry and run the pack's cold-reader check ([`ARCHITECTURE.md`](../ARCHITECTURE.md) § 5).
6. **Keep the beta slice** as the upgrade guide while any product still runs a beta release. Title it as historical, with the date its claims were last checked against the beta docs; when the stable line is 0.x, rename it to the beta range it covers (for example `<slug>-0.x-beta/`, "0.x before 0.N") and update every link to it. Products on the beta get an ADR proposal that uses the new slice's `stop-using.md` as their migration list; the product SRS still decides when they move.

## Adding the next technology

1. Copy [`_pack-template/`](_pack-template/) → `technologies/<slug>/` and rename its `slug-version/` folder to `<slug>-<exact line>`.
2. Fill from **official** docs only (date the check in `official-refs.md`).
3. Add version slice + `quality.md`.
4. Link in the table below; bump coverage %; open a pull request.

## Packs present

| Pack | Current slice | Quality bar file | Status |
|------|---------------|------------------|--------|
| [`php/`](php/README.md) | [`php-8.6/`](php/php-8.6/README.md) | [`quality.md`](php/quality.md) | ✅ |
| [`laravel/`](laravel/README.md) | [`laravel-13/`](laravel/laravel-13/README.md) | [`quality.md`](laravel/quality.md) | ✅ |
| [`tailwindcss/`](tailwindcss/README.md) | [`tailwindcss-v4/`](tailwindcss/tailwindcss-v4/README.md) | [`quality.md`](tailwindcss/quality.md) | ✅ |
| [`alpinejs/`](alpinejs/README.md) | [`alpinejs-v3/`](alpinejs/alpinejs-v3/README.md) | [`quality.md`](alpinejs/quality.md) | ✅ |
| [`livewire/`](livewire/README.md) | [`livewire-4/`](livewire/livewire-4/README.md) | [`quality.md`](livewire/quality.md) | ✅ |
| [`filament/`](filament/README.md) | [`filament-5/`](filament/filament-5/README.md) | [`quality.md`](filament/quality.md) | ✅ |
| [`javascript/`](javascript/README.md) | [`javascript-es2026/`](javascript/javascript-es2026/README.md) | [`quality.md`](javascript/quality.md) | ✅ |
| [`typescript/`](typescript/README.md) | [`typescript-7.1/`](typescript/typescript-7.1/README.md) | [`quality.md`](typescript/quality.md) | ✅ |
| [`kotlin/`](kotlin/README.md) | [`kotlin-2.5/`](kotlin/kotlin-2.5/README.md) | [`quality.md`](kotlin/quality.md) | ✅ |
| [`html/`](html/README.md) | [`html-living/`](html/html-living/README.md) | [`quality.md`](html/quality.md) | ✅ |
| [`css/`](css/README.md) | [`css-2026/`](css/css-2026/README.md) | [`quality.md`](css/quality.md) | ✅ |
| [`inertiajs/`](inertiajs/README.md) | [`inertiajs-v3/`](inertiajs/inertiajs-v3/README.md) | [`quality.md`](inertiajs/quality.md) | ✅ |
| [`vue/`](vue/README.md) | [`vue-3/`](vue/vue-3/README.md) | [`quality.md`](vue/quality.md) | ✅ |
| [`react/`](react/README.md) | [`react-19/`](react/react-19/README.md) | [`quality.md`](react/quality.md) | ✅ |
| [`symfony/`](symfony/README.md) | [`symfony-8/`](symfony/symfony-8/README.md) | [`quality.md`](symfony/quality.md) | ✅ |
| [`php-laravel-compositions.md`](php-laravel-compositions.md) | TALL + VILT + Symfony map | — | ✅ |
| [`nextjs/`](nextjs/README.md) | [`nextjs-16/`](nextjs/nextjs-16/README.md) | [`quality.md`](nextjs/quality.md) | ✅ |
| [`csharp/`](csharp/README.md) | [`csharp-14/`](csharp/csharp-14/README.md) | [`quality.md`](csharp/quality.md) | ✅ |
| [`dotnet/`](dotnet/README.md) | [`dotnet-10/`](dotnet/dotnet-10/README.md) | [`quality.md`](dotnet/quality.md) | ✅ |
| [`rust/`](rust/README.md) | [`rust-1.101/`](rust/rust-1.101/README.md) | [`quality.md`](rust/quality.md) | ✅ |
| [`swift/`](swift/README.md) | [`swift-6.4/`](swift/swift-6.4/README.md) | [`quality.md`](swift/quality.md) | ✅ |
| [`swiftui/`](swiftui/README.md) | [`swiftui-27/`](swiftui/swiftui-27/README.md) | [`quality.md`](swiftui/quality.md) | ✅ |
| [`android/`](android/README.md) | [`android-compose-1.13/`](android/android-compose-1.13/README.md) | [`quality.md`](android/quality.md) | ✅ |
| [`android-room/`](android-room/README.md) | [`room-3.0/`](android-room/room-3.0/README.md) | [`quality.md`](android-room/quality.md) | ✅ |
| [`android-workmanager/`](android-workmanager/README.md) | [`workmanager-2.12/`](android-workmanager/workmanager-2.12/README.md) | [`quality.md`](android-workmanager/quality.md) | ✅ |
| [`dart/`](dart/README.md) | [`dart-3.14/`](dart/dart-3.14/README.md) | [`quality.md`](dart/quality.md) | ✅ |
| [`flutter/`](flutter/README.md) | [`flutter-3.50/`](flutter/flutter-3.50/README.md) | [`quality.md`](flutter/quality.md) | ✅ |
| [`react-native/`](react-native/README.md) | [`react-native-0.88/`](react-native/react-native-0.88/README.md) with Expo; [`react-native-0.89/`](react-native/react-native-0.89/README.md) without | [`quality.md`](react-native/quality.md) | ✅ |
| [`electron/`](electron/README.md) | [`electron-45/`](electron/electron-45/README.md) | [`quality.md`](electron/quality.md) | ✅ |
| [`tauri/`](tauri/README.md) | [`tauri-2/`](tauri/tauri-2/README.md) | [`quality.md`](tauri/quality.md) | ✅ |
| [`webextensions/`](webextensions/README.md) | [`webextensions-mv3/`](webextensions/webextensions-mv3/README.md) | [`quality.md`](webextensions/quality.md) | ✅ |
| [`pwa/`](pwa/README.md) | [`pwa-2026/`](pwa/pwa-2026/README.md) | [`quality.md`](pwa/quality.md) | ✅ |
| [`remotion/`](remotion/README.md) | [`remotion-4/`](remotion/remotion-4/README.md) | [`quality.md`](remotion/quality.md) | ✅ |
| [`python/`](python/README.md) | [`python-3.15/`](python/python-3.15/README.md) | [`quality.md`](python/quality.md) | ✅ |
| [`go/`](go/README.md) | [`go-1.27/`](go/go-1.27/README.md) | [`quality.md`](go/quality.md) | ✅ |
| [`nodejs/`](nodejs/README.md) | [`nodejs-26/`](nodejs/nodejs-26/README.md) | [`quality.md`](nodejs/quality.md) | ✅ |
| [`java/`](java/README.md) | [`java-25/`](java/java-25/README.md) | [`quality.md`](java/quality.md) | ✅ |
| [`django/`](django/README.md) | [`django-6.1/`](django/django-6.1/README.md) | [`quality.md`](django/quality.md) | ✅ |
| [`fastapi/`](fastapi/README.md) | [`fastapi-0.170/`](fastapi/fastapi-0.170/README.md) | [`quality.md`](fastapi/quality.md) | ✅ |
| [`spring-boot/`](spring-boot/README.md) | [`spring-boot-4.2/`](spring-boot/spring-boot-4.2/README.md) | [`quality.md`](spring-boot/quality.md) | ✅ |
| [`angular/`](angular/README.md) | [`angular-22/`](angular/angular-22/README.md) | [`quality.md`](angular/quality.md) | ✅ |
| [`sveltekit/`](sveltekit/README.md) | [`sveltekit-3/`](sveltekit/sveltekit-3/README.md) | [`quality.md`](sveltekit/quality.md) | ✅ |
| [`aspnet-core/`](aspnet-core/README.md) | [`aspnet-core-10/`](aspnet-core/aspnet-core-10/README.md) | [`quality.md`](aspnet-core/quality.md) | ✅ |
| [`uikit/`](uikit/README.md) | [`uikit-ios/`](uikit/uikit-ios/README.md) | [`quality.md`](uikit/quality.md) | ✅ |
| [`swiftdata/`](swiftdata/README.md) | [`swiftdata-1/`](swiftdata/swiftdata-1/README.md) | [`quality.md`](swiftdata/quality.md) | ✅ |
| [`dotnet-maui/`](dotnet-maui/README.md) | [`maui-10/`](dotnet-maui/maui-10/README.md) | [`quality.md`](dotnet-maui/quality.md) | ✅ |
| [`kotlin-multiplatform/`](kotlin-multiplatform/README.md) | [`kmp-2.5/`](kotlin-multiplatform/kmp-2.5/README.md) | [`quality.md`](kotlin-multiplatform/quality.md) | ✅ |
| [`wordpress/`](wordpress/README.md) | [`wordpress-7.2/`](wordpress/wordpress-7.2/README.md) | [`quality.md`](wordpress/quality.md) | ✅ |
| [`shopify-themes/`](shopify-themes/README.md) | [`shopify-themes-2026/`](shopify-themes/shopify-themes-2026/README.md) | [`quality.md`](shopify-themes/quality.md) | ✅ |
| [`laravel-go/`](laravel-go/README.md) | [`laravel-go-0.x/`](laravel-go/laravel-go-0.x/README.md) | [`quality.md`](laravel-go/quality.md) | ✅ (beta) |
| [`laravel-rust/`](laravel-rust/README.md) | [`laravel-rust-0.x/`](laravel-rust/laravel-rust-0.x/README.md) | [`quality.md`](laravel-rust/quality.md) | ✅ (beta) |
