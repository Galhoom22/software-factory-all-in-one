# Judgment — native desktop vs hybrid shells

Use this when choosing **how** a desktop product is built: fully native (WinUI / AppKit / GTK / Qt, etc.) versus a hybrid shell (**Electron**, **Tauri**, or similar). Signing, notarization and installers are **not** decided here — open [`desktop-release.md`](desktop-release.md).

**When this applies:** greenfield desktop app; “rewrite in Electron” proposals; Tauri vs native debates; adding a tray/menubar companion to a web product.

**Pairs with:** [`desktop-release.md`](desktop-release.md) (signing / installers / notarization) · [`stack-selection.md`](stack-selection.md) · [`technologies/electron/`](../technologies/electron/README.md) · [`technologies/tauri/`](../technologies/tauri/README.md) · platform packs under [`technologies/`](../technologies/README.md).

**Do not duplicate** release signing steps — [`desktop-release.md`](desktop-release.md) owns that rail.

**Last checked:** 2026-12-05.

---

## 1. Rules

1. **Choose for constraints, not fashion.** Native wins on OS integration, size and platform UX; hybrid wins when the product **is** a web UI that must also run offline/on-desktop with one team.
2. **One UI stack per product surface** unless an ADR says otherwise. Do not ship Electron and a parallel native rewrite “just in case.”
3. **Security model follows the shell.** Hybrid apps inherit web + native bridges — treat IPC like an API trust boundary. Native apps still validate inputs at process and file boundaries.
4. **Release discipline is mandatory either way.** Native and hybrid both need signed installers; follow [`desktop-release.md`](desktop-release.md) before public download.
5. **Auto-update and store channels are product decisions** recorded in DECISIONS — not an accident of the template you cloned.
6. **Accessibility and OS conventions** (keyboard, High Contrast, sandbox) are part of Done for the chosen stack — not a later pass.

---

## Prefer / avoid

| Prefer | Avoid |
|--------|-------|
| Native when deep OS features, tiny binary, or platform look are the product | Electron by default “because we know React” with no size/security budget |
| Tauri / lighter hybrid when a web UI is required but Chromium-in-box is too heavy | Shipping two shells for the same app without an ADR |
| Reusing an existing web app shell with a clear IPC allowlist | Turning on node integration in the renderer for speed |
| Recording the choice in stack / ADR with rollback cost | Endless rewrite debates mid-feature |

---

## Checklist

- [ ] Constraints listed: team skills, offline needs, OS APIs, binary size, update channel, store vs direct.
- [ ] Choice recorded (SRS §2 / DECISIONS); alternatives rejected in one line each.
- [ ] Trust boundary for native↔UI / IPC named; threat model touched if new.
- [ ] Release path named → [`desktop-release.md`](desktop-release.md) for signing and installers.
- [ ] Technology pack opened for the chosen stack (electron / tauri / platform).
- [ ] A11y and platform UX expectations agreed for v1.

---

## Common mistakes

| Mistake | Cost | Prevention |
|---------|------|------------|
| Hybrid chosen with no signing plan | Blocked installs | Pair with desktop-release from day one |
| Native rewrite to “fix” web bugs | Year lost; same bugs in new clothes | Fix product issues in place unless constraints demand native |
| Node in renderer / loose IPC | Remote code execution class bugs | Allowlisted bridge; pack security checklist |
| Ignoring binary size and RAM | Support and review rejection | Budget size before picking Electron |
| Treating Tauri as “no security work” | False confidence | Still validate IPC and updater signatures |

---


## Sources

| Claim area | Official URL | Checked |
|------------|--------------|---------|
| WinUI / Windows App SDK | https://learn.microsoft.com/en-us/windows/apps/winui/ | 2026-12-05 |
| AppKit (Apple) | https://developer.apple.com/documentation/appkit | 2026-12-05 |
| GNOME HIG | https://developer.gnome.org/hig/ | 2026-12-05 |

## Kit homes
- **Signing / notarization / installers:** [`desktop-release.md`](desktop-release.md)
- [`stack-selection.md`](stack-selection.md)
- [`technologies/electron/`](../technologies/electron/README.md) · [`technologies/tauri/`](../technologies/tauri/README.md)
- [`threat-modeling.md`](threat-modeling.md) · [`ci-hardening.md`](ci-hardening.md)
