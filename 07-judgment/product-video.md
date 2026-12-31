# Judgment — a video for a product

A launch film, a demo, an app-store preview, a tutorial, a clip for a feed. An agent can make one from code, look at it and deliver it. The usual failure is a slideshow: slogans over moving colours, and at the end nobody knows what the product does.

**It does not apply** when a still picture or a sentence tells the same ([`product-images.md`](product-images.md)), or when a mechanism has to be explained and the reader should try it ([`explanatory-figures.md`](explanatory-figures.md)).

## 1. Decide before you open a tool

Write these six lines and show them to the owner with the first stills:

1. **Who watches, where, and what do they do next?** A feed, a store, the first screen of a site and a help page are four different films.
2. **One sentence** that the viewer can repeat afterwards. A second sentence is a second film.
3. **The moment of value:** the few seconds in which the product does the thing it is bought for. It is on screen as early as possible, and the rest leads to it or away from it.
4. **What is real:** a recording of the running product with fictional data. No invented screen, number, customer or review ([`creative-direction.md`](creative-direction.md) § 4).
5. **Length and shape.** A place may set limits (§ 6). Otherwise start here and cut until something is missed:

   | Film | Shape | Length |
   |------|-------|--------|
   | A loop on the first screen of a page | that of its place, often 16:9 or 4:3 | 5 to 15 s |
   | A clip for a feed | 9:16, or 4:5 where the feed is mixed | 10 to 30 s |
   | "What is this?" on the site or for a launch | 16:9, and its own upright one for phones | 30 to 90 s |
   | A tutorial | the product's own window | one task, usually below 3 min |

6. **Sound:** does it work without? In feeds and stores most people start with none.

What only the owner has: logo and type files, the places it goes to, a licence for music, a voice, permission of people who are shown. Ask for it once, with these lines; without an answer make the film without music and voice.

Does a film like this exist for the product already? Keep its look, voice and music, and change what the task asks.

## 2. Script and storyboard

- Write what is **seen** and what is **heard or read** side by side, one row for each scene, with its seconds. Read it aloud with a clock: speech decides the length, never the other way round.
- **One thing to notice in each scene,** and the eye knows where it is before it moves. A whole window shrunk into a film cannot be read: show the part that matters now, large, and mark where somebody presses. Text and voice say the same thing or one of them is silent.
- The first two seconds show the subject, not a logo. The last scene holds the next step long enough to read it twice.
- Text stays as long as a stranger needs. The BBC counts 160 to 180 words a minute, at least 0.3 s for each word ([subtitle guidelines](https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/), checked 2026-12-31).
- Show the storyboard as **stills**, one for each scene, before anything moves. A wrong idea costs a minute here and a day later.

## 3. Choose the way to make it

| The film is | Make it with | Mind |
|-------------|--------------|------|
| A walk through a running web product | The browser driven by a script (Playwright records video), then cut; or sharp pictures of its states (`look … --scale=3 --screen`) that the film moves through | Every run gives the same film again after a change of the product |
| A walk through an app on a phone or a desktop | Its simulator or emulator driven by a script (`xcrun simctl io booted recordVideo`, `adb shell screenrecord`), a screen recorder on a desktop | Clean state, full battery, no notices, fictional data |
| A command-line tool, an API, a service | The real call and its real answer, typed at reading speed; what changes for the user beside it | Do not invent a dashboard to have something to show |
| Motion, text, data and screens, in several languages or sizes | Code that draws frames: [`technologies/remotion/`](../technologies/remotion/README.md) (React) | Its licence is free for one person and for companies of up to three; larger ones pay |
| The same without React | HyperFrames (HTML, Apache-2.0) or Revideo (canvas, MIT) | No React and no licence question; fewer examples, so read their current documentation first ([`packages.md`](packages.md)) |
| Cutting, joining, scaling, loudness | FFmpeg | Its licence depends on the build: LGPL or GPL |
| People, places, a story | A camera, or licensed footage | Consent of everybody who can be recognised |
| Something nobody can film | A video model | § 7. Never for the product itself: it invents the interface |

A project that already uses one of them keeps it.

## 4. Build it so that every frame is right

- **A frame is a function of its number.** No timer, no CSS transition, no unseeded chance, no "previous frame": frames are drawn in parallel and out of order.
- Start drawing only when fonts, pictures and data are there. A frame taken too early shows the wrong font for a thirtieth of a second, and people see it.
- Movement starts fast and ends softly, and stops at its goal: limit the value at both ends, or it runs on past the edge.
- Scenes that overlap in a transition make the film shorter by the overlap. Compute the length from the parts; measure sound files, never guess.
- At 1080 px width, headlines are at least 84 px high and other text 44 px. In a wide film take the same share of the **width a phone shows it in**: at 1920 px that is about 80 px for text people must read and more for headlines, unless it is only ever seen large. Keep words 80 px from the sides and 100 px from the top and bottom, and further where an app lays its buttons over the film.
- One source for all sizes: lay the scene out again for upright and square, never crop the wide one.
- Every text comes from a list by language. Right-to-left turns the layout, the reading order and movement that means "forward" (a progress bar, one step to the next), and not a clock, a logo or a decoration. The product is recorded again in that language ([`languages.md`](languages.md), and for Arabic letters in motion [`languages/arabic/`](../languages/arabic/README.md)).
- Tests, drafts and stills are drawn small and with few frames; the full export comes last. Drafts go to a folder that Git ignores.

**On a server** (users make their own videos): a queue with progress and cancel, never a render inside the web request. A sign-in, a limit for each user and for the length, a ceiling on the cost, private results that expire. Pictures and sounds only from addresses you allow, because the render opens whatever it is given.

## 5. Sound and captions

- **Captions for everything that is said,** and for sounds that matter: WCAG 2.2 asks for it at level A (1.2.2), and most viewers in feeds need them. What is only shown needs a description or a text beside the film (1.2.3).
- Keep captions as a file (WebVTT or SRT) beside the film, and draw them into it only for places that take no file. At most two lines of about 37 characters in a wide film, three lines of about 25 in an upright one.
- Check every name, number and foreign word of an automatic transcript.
- Loudness: speech around **−16 LUFS**, the peak at most **−1 dBFS** ([Apple's audio requirements](https://podcasters.apple.com/support/893-audio-requirements), checked 2026-12-31). Clips that stand beside each other are equally loud. Music lies clearly below the voice.
- Music, voices and sounds need a licence that covers advertising and the platform. File it with [`ownership.md`](ownership.md). A cloned voice needs the person's written yes.

## 6. Where it goes

Limits change: read the page again on the day you export. All checked 2026-12-31.

| Place | What it asks |
|-------|--------------|
| Your own page | Below |
| YouTube | MP4 with fast start, H.264 High, 4:2:0, AAC-LC at 48 kHz, the frame rate of the recording; about 8 Mbit/s at 1080p30 and 12 at 60 ([encoding settings](https://support.google.com/youtube/answer/1722171)) |
| App Store preview | 15 to 30 s, up to three for each language, at most 500 MB and 30 frames a second; only what was captured in the app; the poster frame is taken at 5 s unless you choose ([specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/)) |
| Google Play | A public or unlisted YouTube address without ads or age limit; it starts muted and the first 30 s play, so the core stands in the first 10; at least 80 % is the real experience ([preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)) |
| Search results | A page whose main thing is the film, a picture at a stable address, `VideoObject` data ([Google](https://developers.google.com/search/docs/appearance/video)) |

**On your own page**

- Give `width`, `height` and a `poster`, so that nothing jumps and there is a picture at once. The poster is a frame that explains, not a black one.
- A film that people start: `controls`, `preload="none"` or `"metadata"`, a `<track kind="captions">` for each language.
- A silent loop instead of a GIF: `autoplay muted loop playsinline`, **without a sound track in the file**, a smaller format (AV1 or WebM) before the MP4. It needs a visible pause button when it runs longer than five seconds (WCAG 2.2.2), it does not start for people who asked for less motion, and it loads only when it comes near.
- A film never blocks the page and never carries the only copy of a fact.
- More than a handful of long films: a video host or a CDN that serves several qualities.

## 7. Pictures, voices or scenes made by AI

- The viewer may not be misled. In the EU, somebody who publishes a realistic artificial or altered picture, voice or scene of a real-looking person, place or event has to say so clearly, since 2 August 2026 ([AI Act, Article 50](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)); YouTube asks for the same label ([disclosure](https://support.google.com/youtube/answer/14328491)). Both checked 2026-12-31.
- Never an invented customer, review or result, and no real person without consent.
- What a machine made alone may belong to nobody: the US Copyright Office protects only what a person shaped ([report, part 2](https://www.copyright.gov/newsnet/2025/1060.html), checked 2026-12-31). A name, a mascot or a logo is therefore drawn or decisively reworked by a person.

## 8. Watch it before you say done

An agent does not see a film by reading its code. Make a sheet of its frames and open it:

`node <factory>/bin/cli.mjs watch film.mp4 sheet.png`, and `--at=12.5` for one frame in full size.

It also says how loud the film is, where it is empty, frozen or silent, whether it may flash dangerously, and whether it starts late on the web. Then go through:

- [ ] A stranger reads the sheet from left to right and says the one sentence of § 1
- [ ] The moment of value is in it, early, and it shows the real product
- [ ] Every text can be read at the size of a phone, is spelled right, is long enough on screen and collides with nothing
- [ ] The colours are those of the product: compare a frame with the page beside it
- [ ] The first and the last frame are good pictures on their own
- [ ] It works without sound; with sound, the captions fit the words
- [ ] Nothing flashes more than three times in a second (WCAG 2.3.1)
- [ ] Each language and each size was watched, not only the first
- [ ] Every claim is true today, and every borrowed thing is in the register
- [ ] The page was opened with the film in it, on a phone width

Find the three weakest scenes, repair them, and look again.

Method sources, read for ideas: Remotion's agent skills 4.0.553 (their own licence, not open source) and the pages linked above, 2026-12-31.
