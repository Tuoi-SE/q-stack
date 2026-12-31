# Q-Stack

[![test](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml/badge.svg)](https://github.com/Tuoi-SE/q-stack/actions/workflows/test.yml)

**Your agent says "done". The tests pass. The endpoint returns 500.**

That happens when the agent writes a test with a fake database, and the test checks the fake. Q-Stack is a Claude Code plugin that asks for better proof: a test that calls the running app with a real database, and that has been seen to fail when the code is broken.

[Hướng dẫn tiếng Việt](HUONG-DAN.md)

## Install

```bash
claude plugin marketplace add Tuoi-SE/q-stack
claude plugin install q-stack@q-stack
```

Then open your project in a new session and run `/q-stack:q-init`.

You need Git, Node.js 20 or later to run the script, macOS or Linux, and a database that tests may write to. The skills were written with Node.js and TypeScript APIs in mind. The script runs any command, so other languages may work but have not been tried.

## Use

| When | Type |
|---|---|
| Once per project | `/q-stack:q-init` |
| New feature or unclear request | `/q-stack:q-plan` |
| Small, clear change | `/q-stack:q-build` |
| Something is broken | `/q-stack:q-debug` |
| Before merging | `/q-stack:q-review` |

## How it works

**`qcheck`** is one script with no dependencies. `q-init` copies it into your project, so your CI can run it too. A run looks like this (shortened):

```
$ node .qstack/qcheck.mjs
PASS        unit (0.2s)
FAIL        api (0.1s)
    Error: table orders has no column named quantity

NOT VERIFIED:
  - api failed
```

- A result counts only for the exact code it ran on. Change the code and it expires.
- A new or changed test does not count until it has been seen to fail. `qcheck prove` breaks a line you name, checks that the test notices, and puts the line back.
- It warns when no check uses the real app, when code changed without a test, and when tests or the list of checks were changed.

**A stop hook** compares the last result with the current code when the agent finishes. If the work is not verified it asks the agent to check, at most twice. After that it lets the agent stop and tells you. It never runs your project's commands, and it does nothing in projects without `.qstack/checks.json`.

## Evidence so far

Not much yet, so here is exactly what exists. On one small sample API (SQLite, no login, Claude Sonnet):

- `q-init` found a planted bug that the existing mocked test missed.
- `q-debug` fixed it with a one-line change and proved the test catches it.
- `q-plan` and `q-build` added a stock feature that passed 20 hidden checks, including 40 simultaneous orders.
- `q-review` found another real bug that the hidden checks had missed.

This shows that it works on that app. It does **not** show that it beats working without it. That comparison has not been run.

## Limits

- `VERIFIED` covers only what your tests observe.
- The script demands one proof per set of changed tests, not one per test. The skill asks for one each.
- It guards against mistakes, not cheating. An agent can still edit the tests or the list of checks. The script reports such edits.
- It costs extra tokens and time. Use `q-build` alone for small work.
- If the computer sleeps during a check, the check can time out. Run it again.

## Development

```bash
node --test tests/*.test.mjs
```

Reports of false "done" messages are the most useful contribution: what you asked, what the agent claimed, and what was broken. Remove private data first.

## Credits

Many ideas come from [Matt Pocock's skills](https://github.com/mattpocock/skills) and [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack). The text and code here were written from scratch. [docs/attribution.md](docs/attribution.md) lists each idea and its source. Neither author is involved in or endorses Q-Stack.

[MIT](LICENSE)
