# Remotion 4 — stop using these

| Stop using | Use instead |
|------------|-------------|
| `<OffthreadVideo>` and `<Html5Video>` in new films | `<Video>` from `@remotion/media`; the older ones only where it cannot read a file |
| CSS transitions, keyframes and animation classes | `useCurrentFrame()` with `interpolate()` |
| `getVideoMetadata()` from `@remotion/renderer` | Mediabunny; version 5 removes the function |
| `renderMediaOnLambda()` and its relatives from `@remotion/lambda` | The same names from `@remotion/lambda/client` |
| `bundle(entry, onProgress, options)` and `getCompositions(url, options)` | One object with names |
| A flag that the command does not know | Correct it: version 4 warns and goes on, version 5 stops |
| `--concurrency=1` as a cure for flicker | Repair the scene that keeps its own time |

Source: [changes in version 5](https://www.remotion.dev/docs/5-0-migration) and [flickering](https://www.remotion.dev/docs/flickering), checked 2026-12-31.
