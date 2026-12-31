# Q-Stack

[![test](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml/badge.svg)](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml) [![licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Seven commands that take Claude Code from an idea to a pull request. After each one you see where you are and what to type next:

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ▶ build 2/5 · prove · review · open-pr<br>
> **Next:** `/q-stack:build 02`

It joins two packs. [Matt Pocock's skills](https://github.com/mattpocock/skills) are strong before the code: they question you, write the spec and split the work. [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack) is strong after it: it runs the real app and attacks the change.

**The skills are their work.** Most of the text is copied word for word, and [every change is listed](docs/attribution.md). Neither of them is involved in Q-Stack or endorses it.

**[Đọc bằng tiếng Việt](HUONG-DAN.md)**

## Setup

**1. Install the plugin.** If you already have either pack, disable it first, or you get many skills twice.

```bash
claude plugin marketplace add Tuoi-SE/q-stack
claude plugin install q-stack@q-stack
```

**2. Open your project in a new session and run this once.**

```
/q-stack:setup
```

It asks where your tickets live: GitHub, GitLab or plain files. It also offers to build a skill that drives your real app. Say yes to that, because the `prove` step depends on it.

**3. Start with an idea.**

```
/q-stack:grill I want staff to be able to cancel an order.
```

Only want a quick taste? `/q-stack:grill-me` questions you about any plan and needs no setup.

## The seven steps

| | Command | What it does | From |
|---|---|---|---|
| 1 | [`/q-stack:grill`](skills/grill/SKILL.md) | Questions you until the idea is clear. **You confirm.** | Matt |
| 2 | [`/q-stack:spec`](skills/spec/SKILL.md) | Writes down what was agreed | Matt |
| 3 | [`/q-stack:tickets`](skills/tickets/SKILL.md) | Splits it into small tickets, in order. **You approve.** | Matt |
| 4 | [`/q-stack:build`](skills/build/SKILL.md) | Writes the tests and the code, or fixes a bug | Both |
| 5 | [`/q-stack:prove`](skills/prove/SKILL.md) | Runs your real app. Passing tests are not enough | Lauren |
| 6 | [`/q-stack:review`](skills/review/SKILL.md) | Checks your standards and the spec (Matt), then tries to break the change (Lauren) | Both |
| 7 | [`/q-stack:open-pr`](skills/open-pr/SKILL.md) | Looks for damage elsewhere and opens the pull request. **You merge.** | Both |

You rarely need all seven:

| Your work | Steps |
|---|---|
| **Small:** one or two files, and you know how | build → prove → open-pr |
| **Medium:** fits in one session | grill → build → prove → review → open-pr |
| **Large:** several sessions | All seven. Build and prove each ticket, then review once |

Add `review` to small work that changes money, sign-in, or data that is already stored.

- **Lost, or back after a break?** [`/q-stack:where`](skills/where/SKILL.md) looks at your branch, tickets and pull request, and tells you the step.
- **Want it to run the steps for you?** [`/q-stack:flow <request>`](skills/flow/SKILL.md) picks the size and stops for you at the three bold points above. It shows its position when it stops, not always in between.

## What goes wrong without them

The examples are from our trials on a small orders API. Quotes are shortened.

### 1. The agent builds the wrong thing

You say "cancel an order". Does the stock go back? An agent that doesn't ask will guess.

**`grill` asks first**, and gives its own answer to each question so that you can just agree:

> ❓ **Stock**: Should cancelling always put the order's quantity back into stock?
>
> ➡️ Yes. Creating an order takes stock out, so cancelling returns it. Say no if staff also cancel for damaged or lost goods that shouldn't go back on sale.

### 2. The work is too big for one session

The session gets long, and early decisions get lost.

**`spec` and `tickets` write them down.** Each ticket is a thin slice that works on its own, and one of its criteria must be checked on the real app. You build each ticket in a fresh session.

### 3. The tests pass, and the app is broken

We added a note field to orders, and all 8 tests passed.

**`prove` runs the app the way a user does.** In one of our three runs it sent a note over the network in two pieces, cut in the middle of an emoji:

> Before the fix, `"tea 🫖 please"` came back as `"tea ��� please"`; afterwards it came back intact.

The request had answered 201 all along. Letters like `ơ` and `é` can break the same way. The other two runs missed this bug, so `prove` lowers the risk and doesn't remove it. It also says what it could not prove:

> I haven't run this against a copy of real production data.

### 4. The agent marks its own homework

**`review` hands the change to fresh agents** that haven't seen the conversation. One of them only tries to break it, and a finding counts only when a run proves it. In one trial it found a crash that was in the app before we started: when several servers start at once on one database, some die with `database is locked`.

## Does it work?

**We can't say yet that it makes an agent right more often.** On a small, clear task it cost about five times as much for the same answer. The extra money bought one more bug found.

Claude Sonnet 5.6 added a note field to the orders API. A separate script checked each result on a database made by the old code.

| | Runs | Correct | Also fixed the `database is locked` crash | Cost | Time |
|---|---|---|---|---|---|
| Plain Claude Code | 2 | 2 | 0 | 0.12 USD | 30 s |
| Plain, with a skill that drives the app | 1 | 1 | 0 | 0.17 USD | 32 s |
| `flow` | 1 | 1 | 1 | 0.65 USD | 206 s |
| `flow`, with that skill | 1 | 1 | 1 | 0.65 USD | 117 s |

These are few runs on one small app, measured on version 0.3. On 0.4 we also ran, once each:

- **All seven steps by hand**, for a feature split into two tickets.
- **`build-all`** on three tickets, two of them side by side. It took 7 minutes and 1.81 USD.

Both results passed a separate check. Not tested yet: a real project, and a pull request on the real GitHub. For that step we used a stand-in.

An [independent test](https://relai.ai/blog/1-2m-github-stars-6-skills-most-made-claude-code-codex-and-antigravity-worse) of the two original packs on 15 bug fixes found no clear gain either. It ran without a person, and much of what these skills do is ask you questions.

**So for small, clear work, plain Claude Code is the better deal.** Try Q-Stack when the request is vague, or when a mistake would be expensive.

## All the other skills

Type `/q-stack:` and the name.

**When something is broken or risky**

- [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md): one command that shows the bug first, then the cause, then the fix
- [`blast-radius`](skills/blast-radius/SKILL.md): what a change could break somewhere else

**Building**

- [`build-all`](skills/build-all/SKILL.md): every ticket of a spec in one run
- [`prototype`](skills/prototype/SKILL.md): throwaway code that answers one design question
- [`tdd`](skills/tdd/SKILL.md), [`typescript-best-practices`](skills/typescript-best-practices/SKILL.md)

**Understanding**

- [`explain`](skills/explain/SKILL.md): how a piece of code works and why, in plain words. Also separately: [`how`](skills/how/SKILL.md), [`why`](skills/why/SKILL.md)
- [`research`](skills/research/SKILL.md): answers from primary sources, saved with links
- [`wait-what`](skills/wait-what/SKILL.md): for when the last message made no sense

**Keeping the project healthy**

- [`create-verification-skill`](skills/create-verification-skill/SKILL.md), [`maintain-verification-skill`](skills/maintain-verification-skill/SKILL.md): the skill that drives your app
- [`retro`](skills/retro/SKILL.md): what to change after a bad session
- [`correct`](skills/correct/SKILL.md): makes a repeated mistake impossible
- [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md): finds code worth simplifying

**Any time**

- [`grill-me`](skills/grill-me/SKILL.md): the questions, without a project
- [`handoff`](skills/handoff/SKILL.md): passes the work to someone else
- [`unslop`](skills/unslop/SKILL.md): removes AI phrasing from text
- [`writing-for-agents`](skills/writing-for-agents/SKILL.md): how to write skills and `CLAUDE.md`

## Good to know

- It is made for Claude Code. Install the whole plugin, because the skills read each other's files.
- The skills were copied on 2026-12-31 and don't follow later changes in the two packs.
- Reports of a step that failed on your project are the most useful thing you can send. [Open an issue](https://github.com/Tuoi-SE/q-stack/issues).
- To change a skill, run `node --test tests/*.test.mjs`. The reasons behind the design are in [docs/decisions](docs/decisions).

## Licence

MIT. The notices of Matt Pocock, Lauren Tan and HumanLayer are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
