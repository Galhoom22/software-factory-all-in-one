# Remotion — quality bar

The general bar is [`code-quality.md`](../../07-judgment/code-quality.md) with the packs [`react/`](../react/quality.md) and [`typescript/`](../typescript/quality.md). For films it means:

| Rule | In a film |
|------|-----------|
| Names reveal intent | Scenes are called after what they show (`PriceAppears`), not `Scene3` |
| One job | A component either places scenes in time or draws one scene |
| No magic numbers | Times, distances and colours stand at the top of the scene or come from the product's design tokens |
| Pure | The same frame gives the same picture, today and next year. Chance only through `random(seed)` |
| Small | The part that asks for the frame is as small as possible, because everything below it is drawn again for every frame |

## Review

- [ ] No CSS `transition`, `animation`, animation class, `setTimeout`, `Date.now()` or `Math.random()` in a scene
- [ ] Every `interpolate()` has both ends set
- [ ] The length is computed from the parts
- [ ] Texts are props, and the longest language was drawn
- [ ] One still for each scene and the sheet of the whole film were looked at
- [ ] The licence is settled (see [`README.md`](README.md))
