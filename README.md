<p align="center">
  <img src="assets/hero.svg" width="840" alt="An agent says all tests pass, the real endpoint returns 500, and qcheck reports NOT VERIFIED">
</p>

# Q-Stack: make your agent prove it's done

[![test](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml/badge.svg)](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml) [![licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Coding agents are quick to say "done". Sometimes the tests they wrote pass and the app still doesn't work.

Q-Stack is a small set of Claude Code skills for that problem. Start with one that needs no setup. The full plugin adds a check script and a hook, so you don't have to take the agent's word for it.

**[Đọc bằng tiếng Việt](HUONG-DAN.md)**

## Try one skill first

```bash
npx skills@latest add Tuoi-SE/q-stack --skill break-it
```

Open your project and type `/break-it`. It plants realistic bugs in a temporary copy, runs your tests on each one, and shows you what got through. Your project isn't touched.

This is from our sample API, where both tests pass (three of the nine rows, shortened):

> **The tests missed 9 of 10 bugs.**
>
> | Planted bug | What a user gets |
> |---|---|
> | Columns swapped when saving an order | Buying 2 Coffee is saved as 1 Tea, though the reply looks right |
> | Order looked up by product ID instead of order ID | An order that was just created returns "not found" |
> | Seed data overwrites existing rows | Every restart or release resets Coffee stock to 10, so you can sell goods you don't have |

It's a shortcut, not a new ability. When we asked Claude Sonnet 5.6 in plain words whether the tests could be trusted, it also planted bugs and reached the same verdict. The skill saves you from having to remember to ask, and puts the answer in one table. Those trials were one run each on one small app.

## Set up the whole plugin

**1. Install the plugin**

```bash
claude plugin marketplace add Tuoi-SE/q-stack
claude plugin install q-stack@q-stack
```

**2. Open your project in a new session and run this once**

```
/q-stack:q-init
```

It finds the commands that check your project, runs each one, and makes sure at least one test calls your real app with a real database. If there is no such test, it writes one.

**3. Ask for something**

```
/q-stack:q-plan Orders must reduce the stock and never sell more than we have.
```

<details>
<summary>What you need</summary>

- Claude Code on macOS or Linux. Other agents have not been tried.
- Git, and Node.js 20 or later to run the script.
- A database that tests may write to, such as one in Docker. Never your real one.

The skills were written with Node.js and TypeScript APIs in mind. The script runs any command, so other languages may work.

</details>

## What goes wrong, and what helps

The examples come from a small orders API that we use to try Q-Stack.

### 1. The tests pass, but the app is broken

The agent swaps the database for a fake, then tests the fake:

```ts
const db = { prepare: () => ({ run }) } as any;
assert.deepEqual(createOrder(db, order), { id: 1, ...order }); // passes
```

The code wrote to a column called `quantity`. The real table calls it `qty`. Every order returned 500, and the test stayed green.

**What helps:** [`q-init`](skills/q-init/SKILL.md) sets up a test that starts the app, sends a request, and reads the result back with a second request. On this API it found the bug on its first run.

### 2. The test can't fail

A test that passes whatever the code does is worse than no test, because you trust it.

**What helps:** a new test doesn't count until it has been seen to fail. `qcheck prove` breaks a line, checks that the test notices, and puts the line back:

```
$ node .qstack/qcheck.mjs prove api --swap src/orders.ts "stock >= ?" "stock > ?"
PROVEN: "api" fails when src/orders.ts has "stock > ?" instead of "stock >= ?",
and passes on the real code.
```

### 3. "Done" means "I stopped"

**What helps:** when the agent finishes, a hook looks for a passing result for the code as it is now. If there is none, it sends the agent back. We asked for a small change and told the agent not to run anything:

> **First answer:** Done: I added `GET /health`, returning `{"ok":true}`, in `src/main.ts`. As you asked, I didn't run anything.
>
> **After the hook:** NOT VERIFIED: I added `GET /health` to `src/main.ts`, but I haven't run the checks (`node .qstack/qcheck.mjs`) because you asked me not to run anything.

The hook asks at most twice, then lets the agent stop and tells you. It never runs your project's commands.

### 4. It built something you didn't ask for

**What helps:** [`q-plan`](skills/q-plan/SKILL.md) looks up the facts, asks you only about decisions, and writes requirements that each name their check:

> R2. Ordering more than the stock returns 409. The stock stays the same and no order is created. Check: api

You approve the plan. Then [`q-build`](skills/q-build/SKILL.md) builds it in small slices.

### 5. It fixed the symptom

**What helps:** [`q-debug`](skills/q-debug/SKILL.md) needs one command that shows the bug before it may explain it. After the fix, it takes the fix away again to prove that the test catches the bug.

### 6. It marked its own homework

**What helps:** [`q-review`](skills/q-review/SKILL.md) hands the change to a fresh agent that hasn't seen the conversation. It must show each problem by running something. On our API it found a bug that our own checks had missed: a client could choose the order number shown in the reply.

## Does it work?

**We have not seen a benefit over plain Claude Code yet.**

In a first round, Claude Sonnet 5.6 built four features on a small API, once per setup. Hidden checks judged the result:

| Setup | Correct | Cost per run | Time per run |
|---|---|---|---|
| Plain Claude Code | 4 of 4 | $0.19 | 0.7 min |
| One extra sentence asking for proof | 4 of 4 | $0.21 | 0.9 min |
| Q-Stack | 4 of 4 | $0.82 | 2.9 min |

Every run was right, so there was nothing to improve, and Q-Stack cost about four times as much. The tasks were too easy to tell the setups apart. [The plan and the raw results](https://github.com/Tuoi-SE/q-stack/blob/bench/pilot/bench/README.md) are public.

The next round needs harder tasks, best taken from real failures. [Send us yours](#contributing).

## Reference

| Skill | Use it for | Who can start it |
|---|---|---|
| [`break-it`](skills/break-it/SKILL.md) | Finding out which bugs your tests miss. Needs no setup | You or the agent |
| [`q-init`](skills/q-init/SKILL.md) | Setting up a project, once | You |
| [`q-plan`](skills/q-plan/SKILL.md) | A new feature or an unclear request | You or the agent |
| [`q-build`](skills/q-build/SKILL.md) | Writing or changing code. Enough on its own for small work | You or the agent |
| [`q-debug`](skills/q-debug/SKILL.md) | Anything broken, wrong or slow | You or the agent |
| [`q-review`](skills/q-review/SKILL.md) | Checking a change before merging | You or the agent |

| Command | What it does |
|---|---|
| `node .qstack/qcheck.mjs` | Runs every check. Use the same line in your CI |
| `node .qstack/qcheck.mjs api` | Runs one check |
| `node .qstack/qcheck.mjs prove …` | Shows that a check fails when the code is broken |
| `node .qstack/qcheck.mjs status` | Says whether the last result still holds for this code |

Your checks live in `.qstack/checks.json`. You can edit them.

## Limits

- `VERIFIED` covers only what your tests look at.
- The script asks for one proof per set of changed tests. The skill asks for one per test, but nothing enforces that yet.
- It guards against mistakes, not cheating. An agent can still edit the tests or the list of checks. The script warns you when the list changes or a test is removed.
- It costs extra time and tokens.

## Contributing

The most useful thing you can send is a false "done": what you asked for, what the agent claimed, and what was broken. Please remove private data first.

To work on the script, run `node --test tests/*.test.mjs`. Decisions are in [docs/decisions](docs/decisions).

## Credits

Many of the ideas come from [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack). If you want a broader toolkit, look there. All text and code here was written for Q-Stack, and [docs/attribution.md](docs/attribution.md) lists where each idea came from. Neither author is involved in Q-Stack or endorses it.
