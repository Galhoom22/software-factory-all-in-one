# Remotion 4 — common mistakes

| Mistake | What goes wrong | Fix |
|---------|-----------------|-----|
| The preview looked right, so the film was delivered | The preview plays in one tab and in order, the render does not | Look at the rendered file ([`best-practices.md`](../best-practices.md) § 4) |
| A value runs past its end | The title goes on moving, or grows beyond the edge | `clamp` on both sides |
| The sum of the scenes is taken as the length | Black frames at the end after a transition | Subtract every transition |
| Text is measured before the font is there | It is laid out for the wrong font and jumps | Measure after `loadFont()` has finished |
| `fitText()` gets an empty text | The size is infinite; version 5 throws | Handle the empty case first |
| Mixed versions of `@remotion/*` | Errors that name neither package | One version for all, without `^` |
| Speed is changed with `playbackRate` | The voice gets higher | `preservePitch` on `<Video>` and `<Audio>` |
| `volume` as a fade over the whole film | The callback counts from the start of the sound, not of the film | Compute with the sound's own frame |
| Letters of a joined script are animated one by one | The word falls apart | [`languages/arabic/`](../../../languages/arabic/README.md#letters-in-motion) |
