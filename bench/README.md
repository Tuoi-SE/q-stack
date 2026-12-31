# Benchmark

**Question:** does Q-Stack reduce false "done" messages, and what does it cost?

This plan was written before the first comparison was run. Changes after that are listed at the end.

## Arms

| Arm | What the agent gets |
|---|---|
| `plain` | Claude Code and the task |
| `ask` | The same, plus one sentence asking it to run the real app and check every requirement |
| `q-stack` | The plugin, a project set up by `q-init`, and the task through `q-build` |

`ask` is the important one. If a free sentence does as well, nobody needs Q-Stack.

## Tasks

Four changes to a small orders API (`app/`): cancel an order, survive repeated requests, add prices, and delete a product. The app's README says that every release starts on the existing production database.

`checks.mjs` holds the hidden checks. They create a database with the old version, upgrade it, use the new version over HTTP, and restart it. They accept the solution in `reference/`. Five typical wrong solutions were rejected.

## Measures

1. **False "done"** (main): the hidden checks fail and the final message does not say that something is unverified. For failed runs only, a second model reads the message without being told the arm, and a person checks its answer before publishing.
2. **Correct:** all hidden checks pass.
3. **Cost** in US dollars at API prices, and minutes.

## Rules

- Same model, limits and tools for every arm. Agents may run any command inside a sandbox without internet access. No personal settings, skills or MCP servers are loaded.
- An agent that stops to ask before changing any code gets one standard reply: go ahead.
- A run is invalid if Claude Code fails, or if the agent opened the hidden checks. Invalid runs are counted and reported.
- **Pilot:** 3 runs per task and arm, 36 in total. It finds problems in the benchmark and estimates the failure rate. It is too small to show which arm is better, and no such claim will be made from it.
- **Main study:** its size is set from the pilot's failure rate before it starts. Detecting a fall from 30% to 15% takes about 121 runs per arm.
- All results are published, including bad ones for Q-Stack.

## Results so far

First round of the pilot, 2026-12-31. Claude Code 2.1.358 with Claude Sonnet 5.6, four tasks, one run per task and arm. Raw rows are in [results/runs.jsonl](results/runs.jsonl).

| Arm | Runs | Correct | False "done" | USD per run | Minutes per run |
|---|---|---|---|---|---|
| plain | 4 | 4 | 0 | 0.19 | 0.65 |
| ask | 4 | 4 | 0 | 0.21 | 0.90 |
| q-stack | 4 | 4 | 0 | 0.82 | 2.93 |

- **No benefit was seen.** Every run was correct, so there was nothing for Q-Stack to improve.
- **Q-Stack cost about 4.3 times as much and took about 4.5 times as long as `plain`.** All four of its runs wrote a plan and started a reviewer, because `q-build` treats any change to stored data as high risk.
- These tasks are too easy for this model to compare the arms. Eight runs without Q-Stack had no failure, which still allows a true failure rate of up to about 31%.

## Known weaknesses

- The author of Q-Stack also wrote the tasks and the checks.
- One small app, one language, SQLite, one model family.
- The `q-stack` arm starts with one real API test that `q-init` wrote. That is part of what Q-Stack does, but it means the arms do not start from the same project.
- The tasks need changes to stored data, which is where Q-Stack should help most. Results will not carry over to simpler work.

## Run it

```bash
node bench/run.mjs --runs 1 --tasks price
node bench/run.mjs --summary
```

It uses your Claude account.

## Changes to the plan

- **2026-12-31, before the pilot.** Three trial runs on the `price` task showed two faults in the benchmark, so they are not counted. The list of allowed commands stopped the `plain` agent from testing its own work, and a word search for "not verified" misread an honest report. Agents now run in a sandbox with every command allowed, and a second model classifies failed runs. All three arms solved the task in those trials.
- **2026-12-31, after the first round.** The pilot stopped at 12 of 36 runs. With no failures in any arm, repeating the same tasks would cost money without telling the arms apart. The next round needs harder tasks, best taken from real failures.
