# Decision log

The canonical record of **why** this repository is the way it is: the reasoning and the **rejected alternatives** behind decisions that have closed. It is the guard against silently relitigating a settled decision.

**Consult it before acting.** Before proposing a change, reopening a question, or picking an approach, check here first: the path under consideration may already be a decided-and-recorded one, or an explicitly rejected one. If it is, follow the record (or make the case to revisit it); do not quietly re-decide.

**When a seam closes, record the verdict in both places.** Capture the *what*, *why* and rejected alternatives **here** (the cross-ticket index) **and** in the GitHub issue's `## Decision` section (the per-ticket record), keeping the two in sync. This file does not replace the issue tracker, which stays the system of record for a single ticket's status.

See the [`design-decision-forks`](../.claude/rules/design-decision-forks.md) rule for how a fork is surfaced and driven to resolution before its verdict lands here.

## How to add an entry

Oldest first, one entry per closed decision, so **a new entry is appended to the end of the file**. Keep it terse; the issue carries the depth. Each entry is preceded by exactly one blank line, which `.claude/skills/decision-log/scripts/check-decision-log-order.mjs` enforces along with the date order. The file is marked `merge=union` in `.gitattributes`, so two branches that each append an entry merge without a conflict.

```markdown
## YYYY-MM-DD: <short decision title> (<#issue or area>)

**Decision.** <what was decided, in a sentence or two>

**Why.** <the reasoning that settled it>

**Rejected.** <the alternatives considered, and why each lost>

**Companion.** <link to the GitHub issue holding the full reasoning>
```

---

## 2026-12-11: Started from the add-on template (repository setup)

**Decision.** This repository started from `UAMS-Web/statamic-addon-template` at `541fc6d`, with the namespace `UAMSWeb\Aether\Proofreading` and the package `uams-web/aether-proofreading`. It has no `LICENSE`, and `composer.json` has no `license` field.

**Why.** Every add-on in the Aether ecosystem starts this way, and the first sync of the repository brings the template's copy of the synced files up to date. The license waits on the general decision from UAMS legal in `UAMS-Web/uams-statamic#261`.

**Rejected.** Copying a license from an existing add-on: legal has not decided which license applies. A namespace outside `UAMSWeb\Aether\`: the ecosystem keeps one prefix.

**Companion.** `UAMS-Web/aether-proofreading#2`.

## 2026-12-14: The `statamic/cms` floor is `^6.43.2` (#21)

**Decision.** `composer.json` requires `statamic/cms` `^6.43.2`. The repository owner decided this for every repository.

**Why.** `uams-web/patches-statamic-cms` pins an exact 6.43 release and the version in use is on the 6.43 or later line, so the older releases the constraint allowed are not the ones in use. CI did test the floor, in its lowest `statamic/cms` job.

**Rejected.** Keeping `^6.35`: it promised releases that are not the ones in use.

**Companion.** `UAMS-Web/aether-proofreading#21`.

## 2026-12-14: CI runs the browser test on every pull request (#24)

**Decision.** CI builds a disposable local Statamic site and runs the proofreading browser test on every pull request. The UAMS content security policy check stays outside CI.

**Why.** It is the only test that asserts entry text stays in the browser, so a regression is stopped before merge.

**Rejected.** A scheduled run only, and a manual check before releases: both let a regression merge.

**Companion.** `UAMS-Web/aether-proofreading#24`; built by `UAMS-Web/aether-proofreading#26`.
