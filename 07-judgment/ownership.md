# Judgment — it is ours (copyright, names, designs, patents, licences)

Open it when a product resembles another one, when it gets its name or its look, when a file, font, picture or package comes from outside, and before every launch. The aim: nobody can take the product down or send a bill for it. A factory cannot promise that no one ever complains; it can make sure that a complaint finds nothing. The last word on a name, a patent or a claim belongs to a lawyer of that country.

## 1. "It is like that other product": what is allowed

| You may | You may not |
|---------|-------------|
| Offer the **same function**. Copyright protects an expression, never an idea, a procedure or a method ([TRIPS art. 9](https://www.wto.org/english/docs_e/legal_e/27-trips_04_e.htm), [17 U.S.C. § 102(b)](https://www.law.cornell.edu/uscode/text/17/102)); in the EU neither the functionality of a program, its programming language nor the format of its data files is protected as such ([Court of Justice, C-406/10](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62010CJ0406)) | Take its **expression**: code, texts, pictures, icons, sounds, documentation, the content of its database, or its screens one by one |
| Learn from its public pages, its help and your own account, and write down what it does | Use its source, a leak, a decompiled app or somebody else's account, or break the terms you accepted |
| Use the usual parts of the trade: a cart, a calendar, a search field at the top | Look or sound so alike that a customer takes one for the other. A name, a logo, a trade dress and a registered design are each protected on their own |
| Say truthfully that you import its files or work beside it | Use its name in your product name, domain or logo, or suggest that it approves of you |

**Ask once for each central feature:** could somebody hold a patent on this method? Patents protect how something works, country by country ([WIPO](https://www.wipo.int/en/web/patents/faq_patents)). An ordinary form, list or payment needs no search. A new compression, recognition or matching method, or something a rival advertises as patented, does: search, then ask a lawyer before you build.

## 2. Build it so that it is yours

1. **Two steps with a wall between them.** First write in your own words what the product must do (needs, rules, flows). Then build from that text, with the other product closed ([`competitor-recon.md`](competitor-recon.md) § Clean-room rails). Keep the notes with their dates: they are your proof.
2. **An own idea for name, look and words** ([`creative-direction.md`](creative-direction.md)). The swap test there is also a legal test: if a rival's logo fits on your screen, change the screen.
3. **The name, before anybody prints it.** Same or similar name for related goods, in every launch country: the national register and [WIPO's Global Brand Database](https://branddb.wipo.int/), the app stores, the domain and an ordinary search. What counts is whether customers could confuse the two, not whether the spelling is identical ([USPTO](https://www.uspto.gov/trademarks/search/likelihood-confusion)). Record date, places and result; a name that matters is cleared by a lawyer.
4. **Everything from outside has a paper.** Font, icon, picture, sound, 3D model, data set, copied code: who made it, which licence, where the proof is. Work without a licence belongs to its author and may not be used, also when it is public ([No license](https://choosealicense.com/no-permission/)). "Found on the web" is not a source.
5. **Packages keep their conditions.** Keep the required notices and mark changed files under [Apache-2.0 § 4](https://www.apache.org/licenses/LICENSE-2.0), credit the creator and disclose changes when sharing [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode) material, and drop any reserved name from a changed [OFL font](https://openfontlicense.org/open-font-license-official-text/) unless you have written permission. [AGPL § 13](https://spdx.org/licenses/AGPL-3.0-only.html) requires a source offer to network users of a version you modified (licences checked 2026-12-30).
6. **What an AI made.** Ask it for an original and never for "in the style of" a living artist, a brand or a rival. In the USA a prompt alone gives no copyright; the part that a person shaped has it ([Copyright Office, 2025](https://www.copyright.gov/newsnet/2025/1060.html)). So let a person shape what must be protected, above all the logo, and read the terms of the tool. Code that looks like a known project is looked up and written anew.
7. **People who worked on it.** Freelancers, agencies and partners sign over their rights in writing, before they are paid. Without that the work may remain theirs.

## 3. The check

- Register: [`templates/implementation/OWNERSHIP.md`](../templates/implementation/OWNERSHIP.md), copied to `docs/OWNERSHIP.md` of each repository that holds code.
- Gate: [`check-ownership.mjs`](../templates/implementation/scripts/check-ownership.mjs) in CI. It refuses a picture, font, sound or video without a source and a licence, a package whose licence is missing or needs a decision for unchanged use, somebody else's copyright notice in your files, and the name of a rival you studied. `--launch` also needs recorded clearance for the name, look, contributor rights and notices.
- It reads files. Whether two screens look too alike, a person has to say: put yours and the nearest rival's side by side before launch, ask somebody who built neither which is which and what was copied, and record the answer.

## 4. When a letter arrives

Do not answer in anger and do not delete anything. Keep the letter, the history and the notes of § 2. Take the disputed part offline when that costs little. A lawyer answers, before the date in the letter. Then write the lesson down.

Facts and links checked 2026-12-30. This is engineering guidance and no legal advice.
