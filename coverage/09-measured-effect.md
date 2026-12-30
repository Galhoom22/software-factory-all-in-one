# Coverage — the measured effect

**Status: final for 4.11.0, 2026-12-30.** What an agent does better with this factory, where it makes no difference, and what it costs.

## How it was measured

The same model, the same request and the same permissions, each run in a fresh folder: without a kit (**plain**) and with a draft of the new one, and for the programs and the first papers also with the published kit (**4.10.0**). The small Claude model (Haiku) did most runs, the larger one (Sonnet) one or two for each product and page. Programs were graded by checks written before the runs and never shown to an agent. Papers, pages and products were judged by a different model that did not know who made them; pages and the last papers were judged twice, in another order.

The new kit changed during the work, so each number belongs to the draft named beside it. The final text differs from the last draft in small corrections that were not measured again.

## Results

| What | Plain | 4.10.0 | New | Runs an arm |
|------|-------|--------|-----|-------------|
| **Programs, checks nobody had stated** (exam that nobody tuned to) | 86.1 % | 86.1 % | **93.9 %** | 15 |
| The same exam, what was asked | 87 of 87 | 82 of 87, one program did not run | 87 of 87 | 15 |
| First exam, five small and exactly described programs, unstated checks | 182 of 198 | 177 of 198, one program did not run | 174 of 198 with an early draft, one program did not run | 15 |
| Its two weak tasks again after the repair (payments, booking) | 67 of 78 | 61 of 78 | **74 of 78** | 6 |
| The same two, what was asked | 42 of 42 | – | 38 of 42 | 6 |
| **Whole products from a rough idea,** small model: rubric points | 78 % | – | 78 % | 4 |
| Whole products, larger model | 90 % | – | 90 % | 3 and 2 |
| **Decision papers,** first question: evidence, of 10 | 1.7 | 3.7 | **6.0** | 3 |
| Second question, draft before the last: decision / evidence | **7.7** / **5.0** | – | 5.3 / 4.0 | 3 |
| Third question, after the guide was corrected: decision / evidence | 7.0 / 2.6 | – | 7.3 / **4.8** | 4 |
| Pages, first request: preferred, of eight judgements | 4 | – | 4 | 4 |
| **Pages,** second request: preferred, of six judgements | 1 | – | **5** | 3 |

The sentences below also use the parts behind these totals.

## What that means

- **It helps where the person forgot to say something:** repeated requests, wrong input, other people's records, crashes. On the untouched exam the missed checks fell from 25 to 11.
- **It brought more evidence into decisions** in two of three questions. Whether the paper as a whole gets better is open: the judge put it clearly first once, behind once, and slightly ahead once. Claims without support did not become fewer.
- **Pages:** clearly preferred on the second request, about half of the time on the first. The judge changed its mind on some pairs when left and right were swapped.
- **Whole products: no gain in the total.** Trust and safety rose with the small model (25 to 46 %) and other points fell. One of its four products refused its own forms, another would not start without a password that nobody had asked for. Both are refusals that the build card forbids, so a guide alone does not prevent them: start the program as a stranger would, in a browser.
- **What was asked exactly** a model does well alone. With the kit four of six programs each missed one such check (a field too many, another identifier). The build card now names that.
- **It costs more:** about 2.3 times on the untouched exam (4 cents instead of 2), 1.4 to 14 times on products.
- **4.10.0 brought no gain on the untouched exam** and cost 2.7 times as much. That finding is the reason for the shorter routes (SF-79).

## Limits

Few runs, mostly one small model, tasks of minutes and not of months, and judges that are models. Differences of one or two points are noise. Not measured: work over many sessions, teams, and the gates for documents and ownership (their own tests are in `scripts/check-seed.mjs`). The exams are not published, so that no later version is written towards them.
