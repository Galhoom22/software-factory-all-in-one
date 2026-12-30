# Ownership — everything in this product is ours or licensed

<!-- Copy to docs/OWNERSHIP.md of each repository that holds code, and scripts/check-ownership.mjs beside it. The check reads the tables: keep their headings and columns. Why and how: 07-judgment/ownership.md of the factory. -->

`node scripts/check-ownership.mjs` compares this page with the repository, in CI. `--launch` also wants every line of "Cleared before launch" done.

## Files from outside or made for us

One line for a file or a whole folder (ending in `/`). Our own work is listed too as `own work`. Give each changed work its own line and say what changed and how you met the licence terms.

| Path | What it is | Made by, or where from | Licence | Proof |
|------|------------|------------------------|---------|-------|

## Packages that need a decision

Unchanged packages under MIT, BSD, ISC, Apache-2.0 and similar licences need no line. A package decision covers the licence in its second column. Review the decision again if the licence changes. A package that states no licence is cleared by a decision whose licence cell says `none stated` or `unknown`, and is asked again if it later states one. A lock file that the check cannot read gets one, with the report of that language's own licence tool as proof. `@scope/name-*` stands for a family of packages that belong together.

| Package or lock file | Licence | Why we may use it | Decided by, date |
|----------------------|---------|-------------------|------------------|

## Rivals we studied

Their names must not appear in the product. A sentence that has to name one ("import your data from …") gets the file in the last column.

| Name | What we learned (function only) | Allowed in |
|------|---------------------------------|------------|

## Cleared before launch

Accepted values: Result is `clear`; Proof is an existing repository-relative file or an http(s) URL; Date is written `YYYY-MM-DD` in the local calendar and is not after today.

| What | Result | Proof | Date |
|------|--------|-------|------|
| Name: registers, app stores, domains and search of every launch country | open | | |
| Look: compared side by side with the nearest rival by somebody who built neither | open | | |
| Contributors: everybody who worked on it has signed over the rights | open | | |
| Notices: the licences of the packages are shipped with the product | open | | |
