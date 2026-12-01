# Electron 45 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| Exposing `ipcRenderer.on` or passing IPC callbacks straight to the page | The page can listen to every IPC event and reach the `ipcRenderer` through the event's `sender` | Expose narrow functions only ([Security](https://www.electronjs.org/docs/latest/tutorial/security) item 20) |
| IPC handlers that trust their arguments | A compromised renderer drives native code with any input | Validate the sender and every argument in the main process (item 17) |
| Loading remote content with Node.js integration | A cross-site scripting bug becomes code execution on the user's machine | Never combine them (item 2) |
| No Content Security Policy | Injected scripts run freely | Define a CSP (item 7) |
| Unrestricted navigation and new windows | The app can be steered to attacker pages | Limit navigation and window creation (items 13–14) |
| Blocking the main process with synchronous work | Every window freezes | Move work to a utility process or worker ([Performance](https://www.electronjs.org/docs/latest/tutorial/performance)) |
| Loading every module at start-up | Slow launch | Load code when it is needed; bundle the app (same page) |
| Keeping the synchronous `safeStorage` calls | The app breaks on Electron 46 | Switch to the asynchronous methods now ([Breaking changes](https://www.electronjs.org/docs/latest/breaking-changes)) |
| Unsigned or un-notarised builds | Operating system warnings and blocked installs | Sign and notarise ([Code signing](https://www.electronjs.org/docs/latest/tutorial/code-signing)) |
| Staying on an old major | No security fixes once it leaves the latest three | Upgrade on a schedule ([support policy](https://www.electronjs.org/docs/latest/tutorial/electron-timelines)) |
