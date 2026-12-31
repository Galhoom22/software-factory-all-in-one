# Judgment — pictures for a product

The hero of a page, screenshots for an app store, the card that appears when somebody shares a link, a product photo, a picture made by AI. Each has a job and a place that crops, shrinks and compresses it. The usual failures: a stock photo that says nothing, a store screenshot nobody can read, a shared link without a picture.

**Look and idea** come from [`creative-direction.md`](creative-direction.md). A picture of how something works is [`explanatory-figures.md`](explanatory-figures.md). A film is [`product-video.md`](product-video.md).

## 1. Give each picture its job

Write one line for each: *"on ___, it makes ___ understand ___"*. A picture without an ending to that sentence goes. Then take the first row that does it:

| Job | Best picture |
|-----|--------------|
| "What is this?" | The product itself, at work, with believable fictional data |
| "Does it fit me?" | The product in the hands, room or trade of this customer |
| "How large, what is it made of, what comes with it?" | A photo with something of known size, a close-up, everything laid out |
| "Is it real?" | The real workshop, team or result, with consent |
| A mood | Rarely worth its weight. Colour and type do it for nothing |

A screenshot is taken by a script, so that it is right again after each release: `node <factory>/bin/cli.mjs look <page> <picture.png> <width> <height>`, with `--do` to sign in or to open a menu, and `--scale=3 --screen` for the exact pixels of a store: 440 × 956 becomes 1320 × 2868. Before it: a clean state, no test names, no personal data, the same clock and language everywhere.

## 2. The set a product needs at launch

A website needs the first two rows, an app in a store its store's rows, a shop the last. The rest is waste.

All sizes checked 2026-12-31 on the linked pages; read them again on the day.

| Picture | What the place asks |
|---------|---------------------|
| **Share card** (`og:image`) | 1200 × 630, below 8 MB, one line of large text, nothing important at the edges; also `og:image:width`, `height`, `type` and `alt` ([Open Graph](https://ogp.me/), the sizes from Meta's developer page "Images in Link Shares"). An absolute address. One for each important page, in its language |
| **Icon of the site and the app** | Recognisable at 16 px; its own drawing for small sizes. Installed web apps: [`technologies/pwa/`](../technologies/pwa/README.md) |
| **App Store screenshots** | 1 to 10 for each device size and language, PNG or JPEG in the exact pixels of the list, for example 1320 × 2868 ([sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)) |
| **Google Play screenshots** | 2 to 8 for phones, at least four of 1080 px or more to be recommended, at most 8 MB; text covers no more than a fifth; no "best", "free", "no. 1", no price, no call to act; alt text up to 140 characters ([preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)) |
| **Google Play feature graphic** | 1024 × 500, JPEG or PNG without transparency, the subject in the middle |
| **Goods in Google's listings** | The product alone, large, without text, watermark, border or placeholder ([image rules](https://support.google.com/merchants/answer/6324350)) |

**Store screenshots sell in the order they stand.** The first two say what the app is for, one benefit each, a few large words above a real screen. Read them at the size of a thumb. Never show a feature that is not in this version.

## 3. Prepare the files

- Cut from the largest original and keep it. Export for the width at which it is shown, twice that for sharp screens, not more.
- Photos: AVIF or WebP with a JPEG behind it. Interface, line and logo: SVG, or PNG or lossless WebP when it cannot be SVG. On a page, text belongs in HTML and not in the picture: it is translated, enlarged and read aloud. (A store screenshot and a share card carry their own few words.)
- `width` and `height` on every `<img>`, `srcset` with `sizes` for several widths, `<picture>` when an upright screen needs **another cut** and not only a smaller one.
- The main picture of the first screen is in the HTML, with `fetchpriority="high"` and never `loading="lazy"`; the ones below are lazy ([web.dev on LCP](https://web.dev/articles/optimize-lcp), checked 2026-12-31). A CSS background is not found by image search.
- File names that say what is shown. Remove the place and the device from the data of a photo; keep the note that a picture was made by AI.
- Dark theme: look at every picture on it. A white box in a black page is a fault.

## 4. Alt text

Ask what is lost without the picture, and write that ([W3C decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/), checked 2026-12-31):

| The picture | Alt |
|-------------|-----|
| Is a link or a button | Where it leads or what it does |
| Says something the text does not | That, in one sentence |
| Shows words | The same words |
| Only decorates, or repeats the text beside it | `alt=""`, and never leave the attribute out |

## 5. A picture made by AI

Good for a mood, a texture, a background, a first idea. **Never for** the product's own interface or goods, a customer, a result ("before and after"), a real person or place.

1. Describe the subject, the light, the angle, the material and what must stay empty for text. Never ask for the style of a living artist or of a brand.
2. Make several, choose one, then look at hands, letters, reflections, repeated patterns and shadows at full size.
3. Rework it: cut, colours of the product, real text on top.
4. Read the tool's terms for commercial use, and write the picture, the tool and the date into the register ([`ownership.md`](ownership.md)). Who owns it, and when it has to be labelled: [`product-video.md`](product-video.md#7-pictures-voices-or-scenes-made-by-ai) § 7.
5. In Google's product listings the picture must carry the IPTC mark `TrainedAlgorithmicMedia` ([AI-made content](https://support.google.com/merchants/answer/14743464), checked 2026-12-31).

## 6. Look before you say done

- [ ] Every picture was opened at the size and in the frame of its place: on a phone, as a card in a chat, in the store's row
- [ ] The one line from § 1 comes true for somebody who does not know the product
- [ ] Screens in the pictures match the product as it is today, in the language of the page
- [ ] Nothing jumps while the page loads, and the first screen's picture is light (compare its weight with the rest of the page)
- [ ] Contrast of text over a picture is measured where the picture is brightest
- [ ] No personal data, foreign logo, invented review or unlicensed file
- [ ] The share card was fetched from outside, by a person who is not signed in
