# Q-Stack

[![test](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml/badge.svg)](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml) [![licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

One workflow for Claude Code, from request to pull request, built from [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack).

Matt's skills are strong before the code: they question you, write the spec and split the work. Lauren's are strong after it: they run the real app, attack the change and fix the cause. Q-Stack takes the first half from Matt and the second half from Lauren.

**The skills are Matt's and Lauren's work.** Most are copied word for word. [What came from whom, and what was changed](docs/attribution.md), is listed for every skill. Neither author is involved in Q-Stack or endorses it.

**[Đọc bằng tiếng Việt](HUONG-DAN.md)**

## The workflow

```
/q-stack:flow Orders can carry an optional note of up to 200 characters.
```

It picks the size of the work, runs the steps that size needs, and stops for you three times.

| Step | What happens | From | Small | Medium | Large |
|---|---|---|---|---|---|
| 1. Understand | It questions you until the idea is clear. **You confirm.** | Matt | | ✓ | ✓ |
| 2. Split | A spec, then small tickets in order. **You approve.** | Matt | | | ✓ |
| 3. Build | Sketch the shape, then tests first. For a bug: one failing command, then the cause | Both | ✓ | ✓ | ✓ |
| 4. Prove | Drives your real app. Passing tests are not enough | Lauren | ✓ | ✓ | ✓ |
| 5. Review | Checks your standards and the spec, and tries to break the change | Both | if risky | ✓ | ✓ |
| 6. Hand over | Looks for damage elsewhere, opens the pull request. **You merge.** | Both | ✓ | ✓ | ✓ |

Small means one or two files with an obvious approach. Large means several sessions. Risky means it changes money, sign-in, or data that is already stored.

## Setup

If you already have either pack installed, disable it first. Otherwise you get many skills twice.

```bash
claude plugin marketplace add Tuoi-SE/q-stack
claude plugin install q-stack@q-stack
```

Then open your project in a new session and run this once:

```
/q-stack:setup-q-stack
```

It asks where your issues live, and offers to build a skill that drives your real app. Say yes to that: step 4 depends on it. Install the whole plugin rather than single skills, because they read each other's files.

## The other skills

`/q-stack:ask-q-stack` tells you which one fits.

- **One step at a time:** `grill-with-docs`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `diagnosing-bugs`, `deep-review`, `blast-radius`
- **After a build:** `retro`, `correct`, `improve-codebase-architecture`, `maintain-verification-skill`
- **Understand code:** `how`, `why`, `explain`
- **Any time:** `grill-me`, `prototype`, `research`, `wait-what`, `handoff`, `unslop`, `typescript-best-practices`

## Does it work?

**On a small, clear task it costs about five times as much and gets the same answer.** What the extra money bought in our trial was one more bug found.

Claude Sonnet 5.6 added an order note to a small orders API. The obvious database change passes the unit tests and crashes the app on its second start, and nothing in the task said so.

| | Runs | Correct | Also fixed a crash already in the app | Cost | Time |
|---|---|---|---|---|---|
| Plain Claude Code | 2 | 2 | 0 | 0.12 USD | 30 s |
| Plain, with a skill from `create-verification-skill` | 1 | 1 | 0 | 0.17 USD | 32 s |
| `flow` | 1 | 1 | 1 | 0.65 USD | 206 s |
| `flow`, with that skill | 1 | 1 | 1 | 0.65 USD | 117 s |

A separate script checked every result on a database made by the old code. The crash: when four servers start at once on one database, some die with `database is locked`. It happened in 6 to 8 of 10 rounds without `flow`, and in none with it. The review step found it.

These are few runs on one small app, so read them as a first look, not as proof. For small, clear work, plain Claude Code is the better deal. We haven't tested unclear requests, large work or a real project.

An [independent test](https://relai.ai/blog/1-2m-github-stars-6-skills-most-made-claude-code-codex-and-antigravity-worse) of the two original packs on 15 bug fixes found no clear gain either. It ran without a person, and much of what these skills do is ask you questions. What people praise most is the questioning, for making them say what they want before anything is built. To try only that, run `/q-stack:grill-me`.

## Limits

- Made for Claude Code.
- This is a copy taken on 2026-12-31. It doesn't follow later changes in the two packs.

## Contributing

`node --test tests/*.test.mjs` checks that no skill points to something that isn't there, and that every step that builds or fixes reaches the real app. Decisions are in [docs/decisions](docs/decisions).

## Licence

MIT. The notices of Matt Pocock, Lauren Tan and HumanLayer are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
