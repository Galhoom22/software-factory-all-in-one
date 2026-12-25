# Electron — best practices (modern baseline)

Defaults for agents writing **Electron** apps under this pack. Version notes live in [`electron-45/`](electron-45/README.md).

## 1. Security checklist

The [security checklist](https://www.electronjs.org/docs/latest/tutorial/security) has 20 items; apply all of them. The ones that most often decide whether an app is exploitable:

1. Load only secure content (HTTPS, never remote code over HTTP).
2. Never enable Node.js integration for remote content.
3. Keep **context isolation** on — the default since Electron 12 ([Context isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation)).
4. Keep the **renderer sandbox** on — the default since Electron 20 ([Sandbox](https://www.electronjs.org/docs/latest/tutorial/sandbox)).
5. Handle session permission requests from remote content explicitly.
6. Never disable `webSecurity`; never enable `allowRunningInsecureContent`, experimental features or `enableBlinkFeatures`.
7. Define a **Content Security Policy**.
8. Disable or limit navigation and the creation of new windows; never pass untrusted content to `shell.openExternal`.
9. **Validate the sender of every IPC message.**
10. Prefer a custom protocol over `file://`.
11. Review which **fuses** you can turn off (for example `runAsNode`, but only after moving any `child_process.fork` use to a utility process, because `fork` throws with that fuse off) and turn on cookie encryption, for good: turning it off in a later release leaves existing cookie stores unreadable ([Fuses](https://www.electronjs.org/docs/latest/tutorial/fuses)).
12. **Never expose Electron APIs, especially IPC, to untrusted web content:** a preload script exposes narrow functions through `contextBridge`, never `ipcRenderer` itself or its event callbacks, because the event object gives access to the whole IPC system.
13. Use a current version of Electron; only the latest three stable majors are supported ([support policy](https://www.electronjs.org/docs/latest/tutorial/electron-timelines)).

## 2. Process model and IPC

- The **main process** owns windows and native APIs; **renderers** run web content; **preload scripts** bridge them through `contextBridge` ([Process model](https://www.electronjs.org/docs/latest/tutorial/process-model)).
- Use `ipcRenderer.invoke` with `ipcMain.handle` for request-response, and validate every argument in the main process ([IPC](https://www.electronjs.org/docs/latest/tutorial/ipc)).

## 3. Performance ([Performance checklist](https://www.electronjs.org/docs/latest/tutorial/performance))

- Measure first; then: do not include modules carelessly, do not load and run code too soon, never block the main process or the renderer, drop unnecessary polyfills and blocking network requests, bundle your code, and call `Menu.setApplicationMenu(null)` when you do not need the default menu.

## 4. Delivery

- **Sign** the app on every platform, and on macOS **notarise** it with Apple ([Code signing](https://www.electronjs.org/docs/latest/tutorial/code-signing)).
- Ship **auto-update** through an update server, cloud object storage with release metadata, or update.electronjs.org for open-source apps ([Updating applications](https://www.electronjs.org/docs/latest/tutorial/updates)).
- Read the [breaking changes](https://www.electronjs.org/docs/latest/breaking-changes) for every major you cross.
