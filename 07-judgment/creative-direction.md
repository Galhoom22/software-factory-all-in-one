# Judgment — creative direction (a result that could belong to nobody else)

Open it when you make something that people look at: a page, a screen, an identity, a presentation. The factory has **no taste of its own**. It gets you past your first idea. The usual failure is a tidy, correct page that nobody remembers.

An existing product with a design (`DESIGN.md`, or the shipped screens) keeps it: skip §§ 1 to 3, unless its owner wants a new look. The open field is how the screen solves the task.

## 1. Name your autopilot, then leave it

Write down the page you would make without thinking: background, typefaces, accent colour, the first screen, the order of the parts, the picture. In 2026 that is often a cream background, an elegant serif with one word in italics, one muted accent, text left and a round object right, small capitals above headings, numbered steps, three cards, thin lines: for a bakery as for a law firm.

**Before the first line of code, write this table** into your message or your notes: one row for each of the six, the columns "autopilot" and "this one". At least four rows must really differ, **the first screen and the form of the parts among them**: new colours on the old composition are the cheapest change, and people see it. Cream called "enamel" is still cream, and an idea only in the headline is no idea.

## 2. Find the idea where the subject meets the visitor

1. What does this visitor fear, not know, or find hard to do here? What do they want to be able to say when they leave?
2. Ten concrete things from this world: tools, materials, papers, movements, places, words that only its people use.
3. Three directions that differ in **idea**, not in colour. The best ones use something from 2 to make 1 easier: the form that starts the first sentence for them, the price they can read off, the object that shows what will happen to theirs. An idea that is only a picture is half an idea.
4. **The swap test:** put a competitor's name on it. Still fits? Then it is decoration; drop it.

Take the one that helps most **and** that you would hesitate to show.

## 3. Commit

Take two levers further than is comfortable. The rest stays calm, so that the idea is seen.

- **Composition:** another axis, a map, a timetable, a sheet that unfolds, one object that carries the parts. They need not be stacked boxes.
- **Colour:** a whole world from the subject's own materials, on large surfaces.
- **Type as picture:** letters that carry the idea by their size, cut or place.
- **Drawing:** built from how the real thing is made, rich in detail. Code can repeat, rotate and vary.
- **Something to use:** a part that answers this visitor's hand, hour or question.
- **Voice:** the owner's sentences, not a brochure's.

Quiet is a decision, never a refuge: then one detail carries the page, made with extraordinary care.

## 4. What the page has to do, before it impresses

- The answers stand in the order of the visitor's questions: what is it, is it for me, can I trust it, what does it cost, what do I do now. Name their worry in plain words, and answer it.
- **The next step is the best-made part of the page.** Help them take it: what to write, what happens then, how long it takes. The way in stands on the first screen, and again where they decide.
- **It is complete at rest.** Everything can be read without scrolling effects, waiting or hovering. Nothing begins faded or empty; movement only adds. A stage that takes four screens to say one thing says it on one.
- Facts come from the owner. Never invent a customer, a number, a year, a promise or a prize.

## 5. Look at it, twice

Make a picture of the whole page at phone and desktop width and open it: `node <factory>/bin/cli.mjs look index.html phone.png 390 844`, then `1280 900`. You judge what you see, not what you wrote.

1. **As the visitor:** do I find my answer and dare to take the step? Then as a stranger beside ten other pages: would I pick this one, and what would I tell a friend? "Clean" or "elegant" sends you back to § 3.
2. **As a craftsman:** find the five weakest places, repair them, look again: collisions, empty stretches, small or pale text, uneven spacing, a clumsy drawing (make it simpler or better, never leave it), a phone view that is only the desktop squeezed.

## 6. The lines no idea may cross

Check them last, so that they correct the idea and do not shrink it.

- Text contrast at least 4.5:1 (large text 3:1); all of it works by keyboard with a visible focus; real headings, labels and links ([WCAG 2.2](https://www.w3.org/TR/WCAG22/) AA, checked 2026-12-30).
- At 320 px nothing is cut off; only wide tables scroll sideways, in a box. Motion stops for people who ask their device for less of it.
- It is fast: no large library for one effect. Nothing pressures or deceives.
- It is yours or licensed to you, never a rival's look ([`ownership.md`](ownership.md)).

Only now, as a proof-reader and not as a plan: [`ANTI-SLOP.md`](../templates/project-ui/ANTI-SLOP.md) for the usual tells in text and layout. To **prove** a version better, let independent judges compare: [`design-hill-climb.md`](design-hill-climb.md). Search engines: [`seo-geo.md`](seo-geo.md).
