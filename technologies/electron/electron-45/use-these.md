# Electron 45 — use these

Prefer on Electron **45.x** unless the product ADR pins older.

| Prefer | Why / source |
|--------|--------------|
| Context isolation and the renderer sandbox left on (defaults) | Core of the security model ([Context isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation), [Sandbox](https://www.electronjs.org/docs/latest/tutorial/sandbox)) |
| A preload script that exposes narrow functions with `contextBridge` | Renderers never touch `ipcRenderer` directly ([Security](https://www.electronjs.org/docs/latest/tutorial/security) item 20) |
| `ipcRenderer.invoke` + `ipcMain.handle`, with the sender and arguments validated | Request-response IPC with a checked boundary ([IPC](https://www.electronjs.org/docs/latest/tutorial/ipc), [Security](https://www.electronjs.org/docs/latest/tutorial/security) item 17) |
| A custom protocol for local content | Instead of `file://` (Security item 18) |
| A Content Security Policy on every page | Limits injected scripts (Security item 7) |
| `UtilityProcess` for heavy Node.js work | Keeps the main process responsive ([Process model](https://www.electronjs.org/docs/latest/tutorial/process-model)) |
| The asynchronous `safeStorage` methods (for example `decryptStringAsync`) | The synchronous ones are deprecated in 45 and removed in 46; data from `encryptString` decrypts with `decryptStringAsync` ([Breaking changes](https://www.electronjs.org/docs/latest/breaking-changes)) |
| Fuses set at package time: cookie encryption on (never off again later: existing cookie stores become unreadable), and `runAsNode` off once nothing uses `child_process.fork` (with that fuse off, `fork` throws — move the work to a utility process first) | Removes features attackers use ([Fuses](https://www.electronjs.org/docs/latest/tutorial/fuses)) |
| Signing on every platform, notarisation on macOS, an update server | Trusted installs and updates ([Code signing](https://www.electronjs.org/docs/latest/tutorial/code-signing), [Updating applications](https://www.electronjs.org/docs/latest/tutorial/updates)) |
