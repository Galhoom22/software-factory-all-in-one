# Electron — quality bar (Clean Code · architecture · patterns)

Works with Ponytail: smallest complete change that still meets this bar. Defaults live in [`best-practices.md`](best-practices.md) and [`electron-45/`](electron-45/README.md). Cross-cutting rules live in factory homes below — **do not duplicate them**.

## 1. Clean Code (always on)

Source: [`07-judgment/code-quality.md`](../../07-judgment/code-quality.md).

| Rule | Electron shape |
|------|----------------|
| Names reveal intent | IPC channels named for the action (`orders:export`), not `message` or `data` |
| Functions do one thing | One IPC handler per action; validation at its top |
| Trust boundaries are explicit | Renderer input is untrusted; the main process validates sender and arguments ([Security](https://www.electronjs.org/docs/latest/tutorial/security)) |
| Errors are part of the design | Handlers return a serialisable result with an error field the renderer shows, because a thrown error reaches the renderer as its message only ([ipcMain](https://www.electronjs.org/docs/latest/api/ipc-main)); no silent failures |

## 2. Architecture

| Prefer | Avoid |
|--------|-------|
| Main process for native work; renderer for UI; a small preload API through `contextBridge` | Node.js integration in renderers |
| A typed, minimal IPC surface shared by main and preload | Exposing `ipcRenderer` or generic "send anything" channels |
| Heavy work off the main process (utility processes, workers) | Blocking the main process, which freezes every window ([Performance](https://www.electronjs.org/docs/latest/tutorial/performance)) |
| Bundled renderer code | Loading many unbundled modules at start-up |

## 3. Design patterns (judgment only)

Source: [`07-judgment/design-patterns.md`](../../07-judgment/design-patterns.md). The process model already separates concerns; add layers only when the IPC surface grows.

## 4. Human review + current docs

- Human bar: [`human-code-review.md`](../../07-judgment/human-code-review.md) — the 20-item security checklist walked for every new window, preload or IPC channel.
- Freshness: [`context7-docs.md`](../../07-judgment/context7-docs.md) — re-read the [breaking changes](https://www.electronjs.org/docs/latest/breaking-changes) for the pinned major this session.
