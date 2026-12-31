# Remotion 4 — use these

| Use | Because |
|-----|---------|
| `<Video>` and `<Audio>` from `@remotion/media` | The recommended and fastest ones, exact to the frame ([comparison](https://www.remotion.dev/docs/video-tags)) |
| `<Img>` or `<CanvasImage>` from `remotion` | They wait for the file |
| `interpolate()` with `Easing.bezier()` or `Easing.spring()` | Movement as a function of the frame |
| `<TransitionSeries>` from `@remotion/transitions` | Scenes and transitions in one place |
| `calculateMetadata()` | Length, size and data are settled once, before the first frame |
| `useDelayRender()` instead of the bare `delayRender()` | It also works when the film is rendered in the browser ([page](https://www.remotion.dev/docs/delay-render)) |
| `loadFont()` with named weights and subsets | Loading everything can run out of time, and version 5 refuses it |
| `random(seed)` | Chance that is the same in every tab |
| `colorSpace: "bt709"`, on the command line `--color-space=bt709` | The colours of your design instead of others ([`best-practices.md`](../best-practices.md) § 4); version 5 makes it the default |
| Telling the browser that renders which WebGL to use (`--gl=angle`) | Only for 3D and shaders: in version 4 they are off by default |
