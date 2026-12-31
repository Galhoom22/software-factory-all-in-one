# Remotion — best practices

Read against the official pages on 2026-12-31; the two render commands were run on Windows that day.

## 1. Shape of a project

- One `<Composition>` for each film and size, registered in the root file, with `width`, `height`, `fps` and `durationInFrames`. Upright, square and wide are three compositions around the same scenes, and each scene asks `useVideoConfig()` for its size.
- A scene is one component. `<Sequence>` gives it its place in time, and inside it the frame counts from 0.
- Texts, prices and languages come in as props with a schema, so that one film is made in ten versions by ten files of data ([schemas](https://www.remotion.dev/docs/schemas)).
- Files lie in `public/` and are named with `staticFile()`.
- Add packages with `npx remotion add <package>`: all `remotion` and `@remotion/*` packages must have exactly the same version.

## 2. Time

- Everything moves by `useCurrentFrame()`. Remotion draws frames in several tabs at once and out of order, so whatever keeps its own time comes out wrong ([flickering](https://www.remotion.dev/docs/flickering)).
- Write seconds, not frames: `2 * fps`. A film then survives a change of the frame rate.
- `interpolate()` goes on beyond its range unless both ends are set to `clamp`.
- `<TransitionSeries>` lets two scenes run at the same time during a transition. The film is as long as its scenes minus its transitions.
- When speech sets the length, measure the file in `calculateMetadata()` and return `durationInFrames` ([page](https://www.remotion.dev/docs/calculate-metadata)).

## 3. Wait for what is loading

- `<Img>`, and `<Video>` and `<Audio>` from `@remotion/media`, hold the frame until they are ready. A CSS `background-image` does not.
- For your own data use `useDelayRender()`: go on when it is there, cancel with the error when it fails. After 30 seconds without an answer the render stops ([page](https://www.remotion.dev/docs/delay-render)).
- Load a font by its weights and subsets, and measure text only afterwards ([fonts](https://www.remotion.dev/docs/fonts)).

## 4. Make it

```bash
npx remotion still src/index.ts <id> out/scene-2.png --frame=45   # look at a moment first
npx remotion render src/index.ts <id> out/film.mp4 --color-space=bt709 --scale=0.5    # a small draft
npx remotion render src/index.ts <id> out/film.mp4 --color-space=bt709                # the real one: H.264
```

- **Without `--color-space=bt709` version 4 gives wrong colours.** Tried on 2026-12-31: a cream background came out white, and the green of the brand was another green. For the most exact colours the [documentation](https://www.remotion.dev/docs/cli/render) adds `--image-format=png`, which is slower.
- Then look at the result: `node <factory>/bin/cli.mjs watch out/film.mp4 out/sheet.png`.
- A transparent film: frames as PNG with `--image-format=png --pixel-format=yuva420p --codec=vp9` for browsers, ProRes 4444 for editing programs ([transparent videos](https://www.remotion.dev/docs/transparent-videos)). Safari shows no transparent WebM: test there or lay the film on the page's colour.
- On Windows, props come from a file (`--props=props.json`): the shell removes the quotation marks from text ([render](https://www.remotion.dev/docs/cli/render)).
- `out/` stays out of Git.

## 5. Parts for a purpose

Read the page before you use one, and add it with `npx remotion add`.

| You need | Part | Mind |
|----------|------|------|
| Captions from speech | [`@remotion/whisper-webgpu`](https://www.remotion.dev/docs/whisper-webgpu), run on your own machine | Needs a fitting graphics card. Correct names and numbers by hand before they are drawn |
| Captions in the film | [`@remotion/captions`](https://www.remotion.dev/docs/captions/displaying) | Split into pages of a few words by time, never by guess |
| A map with a route | [Maps](https://www.remotion.dev/docs/maps): a still map with lines over it is enough for most films; MapLibre needs no key | Turn off the map's own animation and wait for its tiles in every frame. Show the credit the map data asks for |
| Bars or waves that follow a sound | [`@remotion/media-utils`](https://www.remotion.dev/docs/audio/visualization) | Smooth over a few frames, or it flickers |
| 3D | [`@remotion/three`](https://www.remotion.dev/docs/three) | Movement from the frame, not from the library's own loop |
| A person without the background | [`@remotion/video-matting`](https://www.remotion.dev/docs/video-matting) | Look at hair and hands in full size |
| A film inside your application, with changing data | [`<Player>`](https://www.remotion.dev/docs/player) | It plays, it does not render |
| A person goes on in DaVinci Resolve or Premiere | [OpenTimelineIO](https://www.remotion.dev/docs/opentimeline) | Text and effects arrive as rendered clips: list them, so that nothing is missing in silence |

The makers offer [agent skills](https://www.remotion.dev/docs/ai/skills) with recipes for each part. They follow every release, so take them for a large film; vet them first ([`agent-skills.md`](../../07-judgment/agent-skills.md)).

## 6. Films for users, on a server

What every such service needs stands in [`product-video.md`](../../07-judgment/product-video.md) § 4. For Remotion:

- Render in a queue worker or with [`@remotion/lambda`](https://www.remotion.dev/docs/lambda). Bundle the project once at deploy, not for every film.
- Check the props against the schema of the composition on the server, not only in the form ([security](https://www.remotion.dev/docs/security)).
- A service that renders for others needs the company licence that fits it: read the terms before you build.
