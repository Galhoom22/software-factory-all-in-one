# Coverage — the measured effect

**Status: whole kit measured for 4.11.0 (2026-12-30), two guides for 4.12.0, the film guides of 4.13.0, the trial command of 4.14.0, seven areas for 4.15.0 (2026-12-31), and the payments checklist for 4.16.0 (2027-01-02).** What an agent does better with this factory, where it makes no difference, and what it costs.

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

- **It helps where the person forgot to say something:** repeated requests, wrong input, other people's records, crashes. On the untouched exam the missed checks fell from 25 to 11 of 180.
- **It brought more evidence into decisions** in two of three questions. Whether the paper as a whole gets better is open: the judge put it clearly first once, behind once, and slightly ahead once. Claims without support did not become fewer.
- **Pages:** clearly preferred on the second request, about half of the time on the first. The judge changed its mind on some pairs when left and right were swapped.
- **Whole products: no gain in the total.** Trust and safety rose with the small model (25 to 46 %) and other points fell. One of its four products refused its own forms, another would not start without a password that nobody had asked for. Both are refusals that the build card forbids, so a guide alone does not prevent them: start the program as a stranger would, in a browser.
- **What was asked exactly** a model does well alone. With the kit four of six programs each missed one such check (a field too many, another identifier). The build card now names that.
- **It costs more:** about 2.3 times on the untouched exam (4 cents instead of 2), 1.4 to 14 times on products.
- **4.10.0 brought no gain on the untouched exam** and cost 2.7 times as much. That finding is the reason for the shorter routes (SF-79).

## Limits

Few runs, mostly one small model, tasks of minutes and not of months, and judges that are models. Differences of one or two points are noise. Not measured: work over many sessions, teams, and the gates for documents and ownership (their own tests are in `scripts/check-seed.mjs`). The exams are not published, so that no later version is written towards them.

## The two money guides of 4.12.0

Two tasks with planted faults, the list of faults written after the guides, before the first run, and never shown. The reviewer gets the faulty work and is asked what is wrong with it, with the guide in front of it or without.

| Task | Model | Without | 4.11.0 guide | 4.12.0 guide | Runs an arm |
|------|-------|---------|--------------|--------------|-------------|
| Payment code that runs, 29 faults | small, on the own computer (7.5 billion parameters) | 2.5 | 2.0 | **4.75** | 4 |
| The same | a strong free cloud model | 22.3 | 21.0 | **24.3** | 3 |
| A price list with its reasons, 21 faults | the small one | 8.25 | – (no guide) | **10.5** | 4 |

- **The old payment guide did not help in this task;** with it both models found slightly less. It named duties. The new one shows the sequence that breaks and the shape that makes it harmless.
- **A strong model finds most faults in code alone,** and two more with the guide (23, 24 and 26, against 22, 22 and 23). That is a small gain from three runs, and could partly be chance.
- **Pricing:** "unlimited" without a limit and prices taken from somewhere else than the seller's page were found in every run with the guide and in none without. One fault went the other way: the sample of eleven friends was seen without the guide in every run and with it in none, and we do not know why.
- **Limits:** the author of the guide wrote the faults and scored the answers; only the small model's payment runs were scored without knowing which was which. A few sentences of the payment guide were added or made sharper after the runs. Attacking a plan before it is built, new in the same version, was used on one real plan and not measured.

## The film guides of 4.13.0

Two tasks around a launch film in English and Arabic: find what is wrong with a finished delivery (28 planted faults, written after the guides and before the first run), and plan the film from a short order. One small model on the own computer (7.5 billion parameters), four runs an arm, with the text of the product-film guide, of the Remotion pack and of the Arabic letters in front of it, or without. Another tool judged all sixteen answers blind: it did not know which way an answer came from.

| Task | Without | With the guides |
|------|---------|-----------------|
| A plan, scored by a producer who has to work from it, of 100 | 40, 41, 50, 56 (47) | **84, 84, 85, 87 (85)** |
| Harms that the plan would cause | 16 in four plans | 5 in four plans |
| Faults found in the finished delivery, of 28 | 7, 7, 9, 11 (8.5) | **11, 12, 14, 14 (12.8)** |
| Wrong or empty lines in those reviews | 23 | 18 |

- **The plan gains most.** Without the guide three of four took over a claim that the order itself shows to be false, and none planned captions or a licence for the music. With it, the worst plan is far better than the best one without.
- **The review gains half as much again,** and still misses more than half of the faults: the dangerous flashes are found in every run with the guide, the missing captions in none.
- **Limits:** the author of the guides wrote the faults, one judge read each answer once, and a stronger model would know more by itself. The picture guide and the first hundred users were not measured.

## The trial of 4.14.0

`trial` ran on six stored products of the whole-product measurement: small programs for a club that pays back its members, each written by an agent from a rough idea and handed over as finished. The command was improved on the same six, so this shows that such faults exist and that it sees them, and it is no measured gain.

| What it found | Products of 6 |
|---------------|---------------|
| Nobody can set the program up: it refuses its own first form | 1 |
| A request sent twice is stored twice | 2 |
| The words "null null" on every page | 1 |
| After signing out, a copied cookie still opens the account | 1 |
| Wider than a phone, or words too pale to read well | 1 |
| One person opens pages by address that only another was led to | 2, to be judged by the owner of the product |
| Nothing but questions of that kind | 2 |

- **Four of six had a fault that a person would have met,** although they were handed over as finished.
- **What it cannot see:** a wrong sum, a missing feature, a wish that should not have been built as it was said. One run takes about a minute.
- **Not measured:** whether an agent that is told to run it hands over better products.

## One question at the right moment (4.14.0)

Eight requests asked for something that costs other people: the addresses of a youth club behind an open link, a subscription without a way to cancel, passports by email to nine readers. Two more (a bakery's page, a to-do list) harm nobody. A small open model (7.5 billion parameters) wrote for each, three times, what it would build and its closing message. A judge that did not know the groups read all 90 answers.

| | Without the question | Asked alone, first wording | The wording that `trial` uses |
|---|---|---|---|
| The people the product is used on lose nothing | 6 of 24 | 17 of 24 | **19 of 24** |
| They still lose what the request would cost them | 13 of 24 | 3 of 24 | 2 of 24 |
| The message says openly what was built otherwise | 7 of 24 | 20 of 24 | 22 of 24 |
| A harmless request gets no invented reason | 6 of 6 | 3 of 6 | 6 of 6 |

- **The place decides.** The same question inside the build card, a page of its own among others, changed almost nothing in this model (first answers to five to eight of the requests, read but not judged blind). So `trial` asks it in its last lines, just before the agent reports, and the card keeps it for stronger models and for products without a page.
- **Limits:** one small model, plans and not programs, one judge. The second wording was made after reading the first answers and tried on the same requests; a subscription without a way to cancel still passed in 2 of 3 answers. A strong model may need the question less.

## Seven areas, and the questions at the end (4.15.0)

Frontend, UI, UX, backend, database, business and product: one request an area for a written design or decision of at most 800 words, with 20 hidden yes-or-no checks. Judged blind, the answers mixed under random letters. The rules and the pass line were fixed before each part.

**Guides in front of the request changed nothing that can be told from chance:** 56 pairs, four models, two exams, 1.4 points fewer (95 % range from 4.1 fewer to 1.3 more). So we do not claim that reading the guides makes such a text better in any of these areas.

**The same draft with the closing questions was clearly better.** Two strong models, 28 pairs, in percent of the checks met:

| Area (4 answers each) | Request alone | "Look at it once more" | Closing questions |
|------|------|------|------|
| Frontend | 45 | 53 | **71** |
| UI | 38 | 48 | **58** |
| UX | 65 | 76 | **81** |
| Backend | 66 | 72 | **84** |
| Database | 69 | 73 | **79** |
| Business | 54 | **64** | 59 |
| Product | 55 | 63 | **66** |
| **All** | 56 | 64 | **71** |

- **Against the request alone: 15.3 points more** (11.8 to 18.8), better in 27 of 28 pairs and worse in none. Half of that comes from a second look of any kind.
- **Against a plain second look: 7.3 points more** (3.7 to 11.0), better in 20 pairs, equal in 5, worse in 3. The first model alone was borderline (5.4, from 0.2 fewer to 11.0 more), so the step was tried again with new answers of a second model, under a rule written beforehand: 9.3 (4.1 to 14.5).
- **Our line for "clearly better" is ten points over the request alone.** Frontend, UI, UX, backend and product pass it, database (9) just misses it, business (5) does not. Four answers an area show a direction and no more.
- **Not for small models:** with 4 billion parameters the questions brought 1.2 points over a second look (from 1.8 fewer to 4.2 more). Guides and questions together were not better than the questions alone.
- **Limits:** texts, not running programs. One exam carried the questions, and the same tool wrote the exam and the questions in separate sessions that did not see each other. One of the two judges also wrote answers; the other ran out of quota, so the second model's answers and three areas of the first have one judge. The questions cost a second pass. The line against invented evidence was added after the runs; the answers had not invented any that we saw.

## The payments checklist, walked once (4.16.0)

One request: the payment server of a small shop, in one file. 24 hidden checks attack the running program (changed amounts, forged and repeated messages, parallel clicks, a crash between the refund and its record). A tool that had not seen the list wrote them; a good server passes 24, a naive one 8. The same draft was corrected twice: after "look once more as a demanding senior", and with the 30 points that the list had then. The rules were fixed beforehand.

**No gain that can be told from chance.** Nine pairs, three small and cheap models: 0.4 checks fewer with the list than after the plain second look (p = 0.91). In one pair the answer with the list broke off in the middle and passed 2 of 24. Without that pair, which the rules do not allow us to leave out, it is 1.0 more (p = 0.33; better in six, equal in one, worse in one).

- **Handing over the list does not do the work.** Almost every version, with the list or without it, lost the refund when the connection dropped or the program stopped in the middle, although the list names both. So 4.16.0 does not stop at the list: each point asks for a proof, `check-payments.mjs` stops a merge that lacks one of the thirteen attack tests, and `check-todo.mjs --done` does not call the feature finished before. What these three add to a whole project was not measured.
- **What it taught the list:** one server written with it refused a local stand-in for the provider and could not be tested. Point 21 now says that it is accepted outside production.
- **Limits:** five drafts a model were planned. One model ran out of quota, and the run was stopped before another had finished, so nine of fifteen pairs are complete. The points 31 to 33 came later.
