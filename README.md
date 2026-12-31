# Q-Stack

[![test](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml/badge.svg)](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml) [![licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

[Matt Pocock's skills](https://github.com/mattpocock/skills) and [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack), combined into one set for Claude Code.

Matt's skills are strong before the code: they question you, write the spec and split the work. Lauren's are strong after it: they run the real app, attack the change and direct several agents. Both packs also have their own way to test, debug, review and design. Installed together, you get two of each. Q-Stack merges those into one.

**The skills are Matt's and Lauren's work.** Most are copied word for word. [What came from whom, and what was changed](docs/attribution.md), is listed for every skill. Neither author is involved in Q-Stack or endorses it.

**[Đọc bằng tiếng Việt](HUONG-DAN.md)**

## Setup

If you already have either pack installed, disable it first. Otherwise you get every skill twice.

```bash
claude plugin marketplace add Tuoi-SE/q-stack
claude plugin install q-stack@q-stack
```

Then open your project in a new session and run this once:

```
/q-stack:setup-q-stack
```

It asks where your issues live, and offers to build a skill that drives your real app. Install the whole plugin rather than single skills, because many of them read each other's files.

## Two ways to work

**Step by step.** You take part in each decision:

```
/q-stack:grill-with-docs   →  it questions you until the idea is clear
/q-stack:to-spec           →  the spec
/q-stack:to-tickets        →  small tickets, in order
/q-stack:implement         →  one ticket: tests first, proven on the running app, reviewed
```

For something small, go straight to `/q-stack:implement`.

**Hand it over.** You describe the result and the agent picks the steps. This starts several agents and costs more:

```
/q-stack:poteto-mode Orders fail when I buy the last item. Repro first, then fix and verify.
```

Not sure which skill fits? Ask `/q-stack:ask-q-stack`.

## The merged skills

| Skill | From Matt | From Lauren |
|---|---|---|
| `tdd` | What a good test is, where it goes, one slice at a time | Fixing a bug test-first, and what to do when a test isn't practical |
| `diagnosing-bugs` | The six-phase loop that starts with one failing command | Fix the root cause, ship only what the evidence supports |
| `deep-review` | Review against the standards and the spec | An adversary that must prove each finding by running it |
| `codebase-design` | The language of deep modules | Sketch two shapes before writing code |
| `prototype` | Throwaway code for logic and UI questions | Settle behaviour and timing questions by running something |
| `implement` | Build from a spec or tickets | Check the real thing before calling it done |
| `retro` | Improve the agent's surroundings after a session | Turn corrections into edits to skills |
| `pr` | Show the change, the evidence and the danger of merging | A short briefing with the reason, scope and tradeoffs |
| `wait-what` | Explain again with context | Explain again without jargon |
| `setup-q-stack` | Issue tracker, labels, project docs | Models for each role, a skill that drives your app |
| `ask-q-stack` | The map of the main flow | Its own skills, added to that map |

The other 40 skills come from one side only. So do Lauren's 24 `principle-*` skills, which are short rules that `poteto-mode` works by. `deep-review` was Matt's `code-review`. The new name avoids a clash with a command built into Claude Code.

## Does it work?

**There is no evidence yet that this set makes an agent more often right.** An [independent test](https://relai.ai/blog/1-2m-github-stars-6-skills-most-made-claude-code-codex-and-antigravity-worse) of the two original packs on 15 bug fixes found no clear gain from either. It ran without a person, and much of what these skills do is ask you questions.

What people praise most is `grill-me`, for making them say what they want before anything is built. Start there.

## Limits

- Made for Claude Code. Lauren's skills were written for Cursor and use [her adapter](docs/harness/claude-code.md) here.
- Steps that need a Cursor-only service are skipped with a one-line note.
- This is a copy taken on 2026-12-31. It doesn't follow later changes in the two packs.

## Contributing

`node --test tests/*.test.mjs` checks that no skill points to something that isn't there. Decisions are in [docs/decisions](docs/decisions).

## Licence

MIT. The notices of Matt Pocock, Lauren Tan and HumanLayer are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
