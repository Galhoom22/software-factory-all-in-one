# Electron — technology pack

**Pinned slice for new work in this pack:** **Electron 45** (stable **45.5.0**, 2026-11-24 — [release list](https://releases.electronjs.org/)). Electron supports only the **latest three stable majors** ([Electron releases](https://www.electronjs.org/docs/latest/tutorial/electron-timelines)), so staying current is part of security. Docs checked **2026-12-01**.  
**Official home:** [Electron docs](https://www.electronjs.org/docs/latest/) · [Security checklist](https://www.electronjs.org/docs/latest/tutorial/security) · [Process model](https://www.electronjs.org/docs/latest/tutorial/process-model) · [IPC](https://www.electronjs.org/docs/latest/tutorial/ipc) · [Breaking changes](https://www.electronjs.org/docs/latest/breaking-changes)

**Context7:** not connected in the session that created this pack; resolve "Electron" on first use and record the ID upstream.

## When to open this pack

- Building or reviewing a **desktop app on Electron** (Windows, macOS, Linux) with the web packs ([`typescript/`](../typescript/README.md), [`react/`](../react/README.md) and others the renderer uses).
- Hardening an Electron app: the official security checklist is the core of this pack.
- Choosing between Electron and [`tauri/`](../tauri/README.md): that choice belongs in [`stack-selection.md`](../../07-judgment/stack-selection.md) and an ADR.

## Files

| File | Purpose |
|------|---------|
| [`official-refs.md`](official-refs.md) | Curated electronjs.org URLs (dated) |
| [`best-practices.md`](best-practices.md) | Security, process model, performance and delivery defaults |
| [`quality.md`](quality.md) | Clean Code + architecture + patterns in Electron form |
| [`electron-45/`](electron-45/README.md) | Version slice: use / stop / common mistakes |

## Product vs pack

- An Electron app ships a Chromium and a Node.js runtime: every web vulnerability in the renderer can become a desktop vulnerability. Treat the renderer as untrusted.
- Signing and notarisation, auto-update and installers are release requirements, not extras — follow [`07-judgment/desktop-release.md`](../../07-judgment/desktop-release.md) ([Code signing](https://www.electronjs.org/docs/latest/tutorial/code-signing), [Updating applications](https://www.electronjs.org/docs/latest/tutorial/updates)).

## Related

- Renderer craft: [`typescript/`](../typescript/README.md), [`html/`](../html/README.md), [`css/`](../css/README.md)
- Alternative shell: [`tauri/`](../tauri/README.md)
- Release rail: [`07-judgment/desktop-release.md`](../../07-judgment/desktop-release.md)
- Industry surfaces: [`coverage/07-software-surfaces.md`](../../coverage/07-software-surfaces.md)
