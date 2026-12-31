# Q-Stack

[![test](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml/badge.svg)](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml) [![licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

One workflow for Claude Code, from request to pull request, built from [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack).

Matt's skills are strong before the code: they question you, write the spec and split the work. Lauren's are strong after it: they run the real app, attack the change and fix the cause. Q-Stack takes the first half from Matt and the second half from Lauren.

**The skills are Matt's and Lauren's work.** Most are copied word for word. [What came from whom, and what was changed](docs/attribution.md), is listed for every skill. Neither author is involved in Q-Stack or endorses it.

**[Đọc bằng tiếng Việt](HUONG-DAN.md)**

## The workflow

Seven steps, one command each. Steps 1 to 3 are Matt's. From step 5 on, most of it is Lauren's.

| | Type | What happens | From |
|---|---|---|---|
| 1 | `/q-stack:grill <idea>` | It questions you until the idea is clear. **You confirm.** | Matt |
| 2 | `/q-stack:spec` | Writes down what was agreed | Matt |
| 3 | `/q-stack:tickets` | Splits it into small tickets in order. **You approve.** | Matt |
| 4 | `/q-stack:build <ticket or request>` | Shape first, then tests, then code. For a bug: one failing command, then the cause | Both |
| 5 | `/q-stack:prove` | Drives your real app. Passing tests are not enough | Lauren |
| 6 | `/q-stack:review` | Checks your standards and the spec (Matt), and tries to break the change (Lauren) | Both |
| 7 | `/q-stack:open-pr` | Looks for damage elsewhere, opens the pull request. **You merge.** | Both |

Every step ends by showing where you are and what to type next:

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ▶ build 2/5 · prove · review · open-pr
> **Next:** `/q-stack:build 02`

`✓` is finished, `▶` is next, `–` is skipped.

Lost, or back after a break? `/q-stack:where` looks at your branch, tickets and pull request, and shows the same line.

**You don't need all seven every time.**

| Work | Steps |
|---|---|
| Small: one or two files with an obvious approach | build → prove → open-pr |
| Medium: fits in one session | grill → build → prove → review → open-pr |
| Large: several sessions | All seven, with build and prove once per ticket. `/q-stack:build-all` does every ticket in one run |

Add `review` to small work that changes money, sign-in, or data that is already stored.

**To have it run the steps for you**, type `/q-stack:flow <request>`. It picks the size and stops for you three times: the shared understanding, the split, and the merge. It shows where you are when it stops, not always in between. To watch every step, type them yourself.

## Setup

If you already have either pack installed, disable it first. Otherwise you get many skills twice.

```bash
claude plugin marketplace add Tuoi-SE/q-stack
claude plugin install q-stack@q-stack
```

Then open your project in a new session and run this once:

```
/q-stack:setup
```

It asks where your issues live, and offers to build a skill that drives your real app. Say yes to that: step 5 depends on it. Install the whole plugin rather than single skills, because they read each other's files.

## The other skills

`/q-stack:where` lists them all.

- **Bugs and risk:** `diagnosing-bugs`, `blast-radius`
- **After a build:** `retro`, `correct`, `improve-codebase-architecture`, `maintain-verification-skill`
- **Understand code:** `how`, `why`, `explain`
- **Any time:** `grill-me`, `prototype`, `research`, `wait-what`, `handoff`, `unslop`, `typescript-best-practices`

## Does it work?

**On a small, clear task it costs about five times as much and gets the same answer.** What the extra money bought in our trial was one more bug found.

Measured on version 0.3, before the steps had their own commands. Claude Sonnet 5.6 added an order note to a small orders API. The obvious database change passes the unit tests and crashes the app on its second start, and nothing in the task said so.

| | Runs | Correct | Also fixed a crash already in the app | Cost | Time |
|---|---|---|---|---|---|
| Plain Claude Code | 2 | 2 | 0 | 0.12 USD | 30 s |
| Plain, with a skill from `create-verification-skill` | 1 | 1 | 0 | 0.17 USD | 32 s |
| `flow` | 1 | 1 | 1 | 0.65 USD | 206 s |
| `flow`, with that skill | 1 | 1 | 1 | 0.65 USD | 117 s |

A separate script checked every result on a database made by the old code. The crash: when four servers start at once on one database, some die with `database is locked`. It happened in 6 to 8 of 10 rounds without `flow`, and in none with it. The review step found it.

These are few runs on one small app, so read them as a first look, not as proof. For small, clear work, plain Claude Code is the better deal. On version 0.4 we typed all seven steps once, for a feature split into two tickets. The result passed a separate check, and each step named the right next one. We haven't tested a real project, `build-all`, or `open-pr` with a real remote.

An [independent test](https://relai.ai/blog/1-2m-github-stars-6-skills-most-made-claude-code-codex-and-antigravity-worse) of the two original packs on 15 bug fixes found no clear gain either. It ran without a person, and much of what these skills do is ask you questions. What people praise most is the questioning, for making them say what they want before anything is built. To try only that, run `/q-stack:grill-me`.

## Limits

- Made for Claude Code.
- This is a copy taken on 2026-12-31. It doesn't follow later changes in the two packs.

## Contributing

`node --test tests/*.test.mjs` checks that no skill points to something that isn't there, that every step that builds or fixes reaches the real app, and that every step names the next one. Decisions are in [docs/decisions](docs/decisions).

## Licence

MIT. The notices of Matt Pocock, Lauren Tan and HumanLayer are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
