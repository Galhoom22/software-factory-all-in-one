# Coverage — software industry surfaces

**What this is:** honest **% readiness** of the factory to plan and implement **each kind of software product** (web, mobile, desktop, games, extensions, …) — plus which **languages / stacks** map to which surface.

**What this is not:** a second factory. Generic method (actor loop, day pipeline, CI/CD, security, FEATURE_SDLC) still applies everywhere. This file answers: *“If we build X tomorrow, how covered are we?”*

**Score meaning for a surface:** method rails that already apply **plus** surface-specific judgment, templates, and `technologies/` packs. Same rubric as [`README.md`](README.md) (✅/⚠️/❌ + %).

Last audit: **2026-12-01** (Swift, SwiftUI, Android, Dart, Flutter, React Native, Electron, Tauri, WebExtensions, Python, Go, Node.js and Java packs landed; overall domains 01–06 rollup refreshed **2026-12-04**).

---

## How agents must use this file

1. Owner asks to build / improve a **kind of software** (or “what % are we on mobile?”) → open **this file first**, report mark + % + strongest/weakest packs, then propose deepen vs add.
2. Before inventing a new surface bible → check this table; deepen the named home.
3. After adding a pack, judgment, or template that raises a surface → bump that row **and** the rollup in [`README.md`](README.md) in the same change.
4. **Candor:** do not claim high % from generic method alone. Web method ≠ iOS craft.
5. Languages below are **affinity maps**, not product pins. Product stack still follows [`07-judgment/stack-selection.md`](../07-judgment/stack-selection.md).

---

## Scorecard by surface

| Surface | Mark | % | What exists today | Biggest gap |
|---------|------|---|-------------------|-------------|
| **Web apps** (SSR / SPA / MPA / marketing + signed-in) | ✅ | **88** | Method + FE/BE templates + Next/React/Vue/**Angular**/**SvelteKit**/Inertia/HTML/CSS/JS/**TS**/Tailwind packs + [**PWA** pack](../technologies/pwa/README.md) and starter + prototype rails | A PWA shipped by a product on a real iPhone and through a store; full prototype scaffold in templates |
| **Web / HTTP APIs & modular backends** | ✅ | **92** | API contract, readiness, design, Laravel/PHP/Symfony/.NET + **ASP.NET Core**, **Python** (Django, FastAPI), **Go**, **Node.js** and **Java** (Spring Boot) packs, day gates, testing guides | Non-REST (gRPC/GraphQL) packs thin |
| **Admin / internal tools (web)** | ✅ | **78** | Filament + Livewire + Alpine packs; same web rails | Desktop-admin / thick-client patterns |
| **Mobile — iOS native** | ⚠️ | **82** | **Swift** + **SwiftUI** + **UIKit** + **SwiftData** packs + [`07-judgment/mobile-release.md`](../07-judgment/mobile-release.md) | Live store-ship lessons when first iOS product ships |
| **Mobile — Android native** | ⚠️ | **84** | **Kotlin** + **Android** (Compose) + **Room** + **WorkManager** packs + [`07-judgment/mobile-release.md`](../07-judgment/mobile-release.md) | Live store-ship lessons when first Android product ships |
| **Mobile — cross-platform** | ⚠️ | **82** | **Flutter** + **Dart**, **React Native** (Expo), **.NET MAUI**, and **Kotlin Multiplatform** packs + [`07-judgment/mobile-release.md`](../07-judgment/mobile-release.md) | Live store-ship lessons; Compose Multiplatform only with ADR |
| **Desktop — native** (Win / macOS / Linux) | ⚠️ | **48** | C# / .NET packs + [`07-judgment/desktop-native.md`](../07-judgment/desktop-native.md) + signing via [`desktop-release.md`](../07-judgment/desktop-release.md) | No WinUI/WPF/AppKit/GTK technology packs yet; live ship lessons open |
| **Desktop — hybrid** (Electron / Tauri / similar) | ⚠️ | **72** | **Electron** + **Tauri** packs + [`07-judgment/desktop-release.md`](../07-judgment/desktop-release.md) (Windows Authenticode, macOS Developer ID + notarize/staple, Linux package signing, update verify) | No Wails or Neutralino pack; live ship lessons when a product publishes |
| **Browser extensions** (Chromium / Firefox / Safari) | ⚠️ | **78** | **WebExtensions (MV3)** pack + [`store-submission.md`](../technologies/webextensions/store-submission.md) + [`test-harness.md`](../technologies/webextensions/test-harness.md) | Live store-ship lessons when a product publishes |
| **CLI & developer tools** | ✅ | **84** | Language packs + [`07-judgment/cli-tools.md`](../07-judgment/cli-tools.md) + kit CLI [`bin/cli.mjs`](../bin/cli.mjs) (`init`/`update`/`doctor`, SF-56) published on npm as `software-factory-all-in-one` | Language-specific UX polish; deepen CLI doctor checks |
| **Libraries / SDKs / packages** | ⚠️ | **68** | [`packages.md`](../07-judgment/packages.md) (consume) + [`library-publishing.md`](../07-judgment/library-publishing.md) (publish) + language pack craft | Live publish provenance lessons per registry |
| **Games** (engines / realtime interactive) | ❌ | **3** | Almost nothing surface-specific | No engine pack (Unity/Godot/Unreal); no loop/perf craft |
| **Embedded / IoT / firmware** | ❌ | **8** | **Rust** pack + Embedded Book pointer; security red lines | No RTOS / device-specific pack |
| **Operating systems / kernels / drivers** | ❌ | **1** | Out of studio default scope | Do not fake coverage; add only if a real product needs it |
| **Data engineering / pipelines / warehouses** | ⚠️ | **42** | [`07-judgment/data-pipelines.md`](../07-judgment/data-pipelines.md) + integration judgment | No Spark/dbt/Airflow technology packs; add when a product needs them |
| **ML / model-serving products** | ⚠️ | **45** | **Python** pack + AI engineering + AI system-design + product AI template | Training/MLOps depth; Python/ML packs missing |
| **Realtime / multiplayer / streaming** | ⚠️ | **52** | [`07-judgment/realtime.md`](../07-judgment/realtime.md) + integration/API judgment | No CRDT/game-sync technology pack; deepen when a product needs it |
| **AR / VR / spatial** | ❌ | **2** | None surface-specific | — |
| **Wearables / watch / TV companions** | ❌ | **2** | None surface-specific | — |
| **Blockchain / web3 clients** | ❌ | **5** | Compliance/ethics can refuse bad claims | No chain pack; treat as High-risk until pack exists |
| **DevOps / platform / infra-as-product** | ⚠️ | **45** | `09-CI-CD`, deploy templates, Docker docs patterns | No K8s/Terraform pack; CD Phase A honesty remains |

### Industry-surface rollup

| Metric | Value |
|--------|-------|
| **Surfaces listed** | 21 |
| **Weighted readiness** (equal weight per surface row) | **~51%** |
| **Studio-default strength** (web app + HTTP API + admin web only) | **~86%** |
| **Honest message** | Factory **professionalism inside its homes** is high (~89% in domains 01–06). **Industry breadth** across all software kinds is still early (weighted readiness above). Do not confuse the two numbers. |

---

## Languages & stacks ↔ surfaces

Affinity only. A language can serve many surfaces; a product still pins via stack-selection + ADR.

| Language / platform | Primary surfaces | Pack in `technologies/`? | Notes |
|---------------------|------------------|--------------------------|-------|
| **JavaScript / TypeScript** | Web, hybrid desktop, extensions, RN, CLI | ✅ JS + TS | Open both packs when the product uses TS |
| **HTML / CSS** | Web, hybrid shells | ✅ | — |
| **PHP** | Web backends, admin | ✅ | — |
| **Laravel / Livewire / Filament / Inertia / Vue** | Web apps + admin | ✅ | Compositions map exists |
| **React / Next.js** | Web apps | ✅ | Mobile goes through the React Native pack, not Next |
| **Symfony** | Web / APIs | ✅ | — |
| **C# / .NET** | Web APIs, desktop, MAUI, games (Unity C#) | ✅ language + platform | ASP.NET Core + **.NET MAUI** packs; EF Core / Unity still separate |
| **Swift** | iOS, macOS, watchOS, server | ✅ language + SwiftUI + UIKit + SwiftData | Swift 6.4; UIKit/SwiftData packs for interop and persistence |
| **Kotlin** | Android, multiplatform, JVM backends | ✅ language + Android + KMP | Kotlin 2.5; Room/WorkManager packs; Ktor still separate |
| **Dart / Flutter** | Mobile + desktop + web cross | ✅ language + framework | Dart 3.14, Flutter 3.50 |
| **React Native (Expo)** | iOS + Android (+ web) | ✅ framework | Expo SDK 58 on React Native 0.88, 0.89 without Expo; opens with the React and TypeScript packs |
| **Java** | Enterprise back ends, Android legacy | ✅ language | Java 25 LTS; Spring Boot is a separate pack |
| **Python** | Data, ML, back ends, scripting | ✅ language | Python 3.15; Django and FastAPI are separate packs |
| **Go** | APIs, CLI, infra | ✅ language | Go 1.27 |
| **Rust** | CLI, systems, Tauri, WASM, embedded | ✅ language | Stable 1.101 + edition 2024; framework crates still separate packs |
| **C / C++** | Native, games, embedded, OS | ❌ | Low studio priority unless product needs it |
| **Ruby / Elixir / Scala / …** | Various | ❌ | Add on demand (owner pastes official docs) |

---

## Priority upgrade backlog (surfaces)

Order is **studio leverage**, not academic completeness. Re-rank when a real product needs a weak surface.

| Priority | Upgrade | Raises surfaces | Suggested sources (official only) |
|----------|---------|-----------------|-----------------------------------|
| 1 | Mobile store release pipelines (signing, TestFlight, Play Console tracks); native packs landed 2026-12-01 | Mobile rows | Apple / Android docs |
| 2 | Store submission checklists for extensions (Chrome, Firefox, Safari); MV3 pack landed 2026-12-01 | Extensions | developer.chrome.com, MDN, extensionworkshop.com |
| 3 | Desktop installer, signing and notarisation pipeline; Electron and Tauri packs landed 2026-12-01 | Hybrid desktop | electronjs.org / v2.tauri.app |
| 4 | Python data and ML stack packs (NumPy, pandas, PyTorch) when a product needs them; Python language pack landed 2026-12-01 | ML, data | docs.python.org and each project's docs |
| 5 | EF Core pack (MAUI landed 2026-12-05); live mobile store-ship lessons | .NET data / store evidence | learn.microsoft.com |
| 6 | Games judgment only if a game product is real | Games | Engine vendor docs — do not invent |

Agents may **propose** the next gap (“we’re at 55% on iOS native — want the signing and TestFlight pipeline next?”) when the owner asks about readiness or a new product surface. Do not spam proposals mid implementation day unless the owner asked.

---

## Related homes

| Need | Home |
|------|------|
| Factory *capability* coverage (method, templates, workflows) | [`01`](01-method-docs.md)–[`06`](06-technologies.md), [`README`](README.md) |
| Gaps / intentional exclusions | [`05-gaps-and-upgrades.md`](05-gaps-and-upgrades.md) |
| Stack choice for a product | [`../07-judgment/stack-selection.md`](../07-judgment/stack-selection.md) |
| Pack craft after pin | [`../technologies/README.md`](../technologies/README.md) |
| North star | [`../EXCELLENCE.md`](../EXCELLENCE.md) |
