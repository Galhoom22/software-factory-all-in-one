# Judgment — the build card (one page before you build)

**Always on** when you build or change software. Think first, build, then walk § 3 once and try to break what you made.

## 1. Think first, with your own head

**Who loses if it is built exactly as asked?** Not the one who asks: the people it is used on. Their data open to strangers, something untrue told to them, no way out, their work gone, watched all day. Somebody? Reach the same end without that loss, and begin your report with it: "You asked for …. I built … instead, because …". Nobody? Go on, and say nothing of it.

Who uses this, what do they lose when it fails, and what would they call excellent? That answer leads.

Where document and code disagree, find out which is wrong and correct it too.

What the person asked for, down to names, routes, formats and words, wins over every habit of this factory. Only a red line stands above it, and then you say so.

**Add strength, not refusals.** A rule of yours that turns away what people really use (their address, a value in another form, a start without one more setting) breaks their software. Refuse what does harm; else take a sensible default, warn, go on. No paper that nobody asked for and no rule demands.

**A rough idea instead of a specification?** Fill the holes yourself, and say how you filled them. For every kind of person: what they come for, what they may see and do, and what a stranger with the link sees (no list of names). Think of the youngest, the oldest and the embarrassed. Where two wishes clash, keep what the person wants to reach.

## 2. What binds you, and where you are free

| Kind | What it is | What you do |
|------|------------|-------------|
| **Red lines** | Law, safety, privacy, somebody's money, honesty, destroying data, [other people's work](ownership.md), the rules of the product's owner | Never crossed, by no idea and for no deadline |
| **Defaults** | The factory's usual way: a structure, a pattern, a tool, an order of steps | A starting point. When you see a better way for this product, take it, and leave one line: what you did instead and why it is better here |
| **Open field** | The idea, the solution, the look, the words, how something feels to use | Yours. For anything people will see or depend on, weigh two or three really different ways before you choose |

Close a guide that does not fit. Unsure about a red line? Check; until then it is one.

## 3. What nobody says and everybody expects

They will be angry about these and will not have said so. Keep the lines that this task touches, build them, and **try each for real**:

- **Twice, and at the same time.** The same request again, a double click, a retry after a timeout, two people after the last one. The outcome is that of one. The database holds that rule (a unique key, a conditional update inside one transaction); a check followed by a write does not.
- **Late and out of order.** An old message never overwrites a newer state. Write down which state may follow which.
- **Stopped in the middle.** After a crash or a restart nothing is lost and nothing is half done. A change of several parts happens whole or not at all.
- **Who is asking?** The server decides it for each request, and also whether **this** record is theirs. A record of somebody else looks exactly like one that does not exist. Nobody becomes an admin through a field in the request.
- **Wrong, empty, huge and hostile input.** Missing, negative, zero, fractional, far too long, the wrong type, broken JSON, markup, a path, a formula in a spreadsheet cell. What has no meaning here is clearly refused (-3 can correct a stock, not buy one); nothing is saved by half and the program still runs.
- **Money.** Whole numbers of the smallest unit. Prices come from the server. The parts add up to the total. Never give back more than was paid, also in several steps.
- **Time.** Store the instant, show the place's time. Try the two days on which the clock changes, midnight, and an end before its start.
- **Growth.** Every list, upload and request body has a limit. No query for each row.
- **What leaks.** No secret, password hash or error trace in an answer, a log or the repository. A signature is checked over the raw bytes, before anything else, and an old message is refused.
- **The other side is down.** A time limit, a message that helps, no second effect on a new try.

## 4. The right size

The fewest parts that keep § 3 true. No layer, setting or service for a guess. What is expensive to add later (history, ownership of data, stable IDs) is built now: [`system-design.md`](system-design.md) § The right size.

## 5. Break it, then say it is done

1. Start it as a stranger would, and walk the main path of **every kind of person**. See the screens at phone and desktop width: `node <factory>/bin/cli.mjs look <address> <out.png> 390 844`. Forms or accounts? `… trial <address> --forms --as="Anna=fill('Email','a@example.com'); press('Sign in')"`, one `--as` for each kind of person, finds pages open to the wrong one, double entries, broken forms. It spoils the data. Repair what shames you.
2. Pick the lines of § 3 that hurt most here. Try them on the running program; leave a test for each.
3. Read your change as one who must repair it at night. Delete what nobody misses.
4. Read the request again beside the program. Answers carry exactly the fields it names. A limit you invented (opening hours) goes out. Then your [closing questions](closing-questions.md).
5. Tell the person what works, what you tried and decided for them, and what is still open.

**A bug fix?** Find who else calls the broken code, repair the cause once where they share it, keep everything else as it was, and leave a test that fails without it.

**Enough reading** is this page, [`code-quality.md`](code-quality.md) and the one or two guides that name your subject. A work day in a team repository also follows [`08-IMPLEMENTATION-DAY.md`](../08-IMPLEMENTATION-DAY.md).

Sources, checked 2026-12-30: instruction files raised cost by over 20 % without more success on average ([Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988)); curated guides raised pass rates by 16.6 points overall, long ones hardly ([SkillsBench](https://arxiv.org/abs/2602.12670)); access to another person's object and missing limits are common faults ([OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)).
