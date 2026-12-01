# Electron 45 — stop using these

Sources: [Breaking API Changes (45.0)](https://www.electronjs.org/docs/latest/breaking-changes), [Security checklist](https://www.electronjs.org/docs/latest/tutorial/security).

**Rule for agents:** do not introduce the left column in new code.

## Changed or deprecated in 45

| Stop using | Use instead |
|------------|-------------|
| `safeStorage.isEncryptionAvailable()`, `encryptString()`, `decryptString()` (deprecated; removed in 46) | The asynchronous `safeStorage` methods |
| Node.js module shims and the `Buffer`, `setImmediate`, `clearImmediate` globals in sandboxed preload scripts (removed) | Code that does not rely on them in the preload |
| `contentTracing.enableHeapProfiling()` (removed) | Current tracing APIs; recordings now use the Perfetto protobuf format |
| Expecting subframe workers to get Node.js integration without `nodeIntegrationInSubFrames` | Leave Node.js out of renderers; it now needs that option explicitly |
| WebContents source ids with `getUserMedia` and `chromeMediaSource: 'desktop'` (now an "Invalid state" error) | `chromeMediaSource: 'tab'` with an id from `webContents.getMediaSourceId()`, or `ses.setDisplayMediaRequestHandler`; `'desktop'` keeps screen and window ids from `desktopCapturer.getSources` |

## Unsafe settings (security checklist)

| Stop using | Use instead |
|------------|-------------|
| `nodeIntegration: true` for remote content | Node.js only in the main process and the preload |
| `contextIsolation: false`, `sandbox: false` | The defaults |
| `webSecurity: false`, `allowRunningInsecureContent: true` | The defaults |
| `experimentalFeatures`, `enableBlinkFeatures` | Stable web features |
| `allowpopups` on `<webview>` | No pop-ups, or a controlled new-window handler |
| Exposing `ipcRenderer` or its callbacks through the preload | Narrow functions through `contextBridge` |
| `shell.openExternal` with untrusted URLs | An allow-list of schemes and hosts |
| `file://` for app content | A custom protocol |
| Unsupported Electron majors | One of the latest three stable majors |
