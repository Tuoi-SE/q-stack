---
name: ask-q-stack
description: "Ask which skill or flow fits your situation. A router over the skills in this repo."
disable-model-invocation: true
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

# Ask Q-Stack

You don't remember every skill, so ask.

Before stating what a skill does or recommending a step be skipped, read that skill's SKILL.md: the summaries here are for orientation only.

## The flow: idea → ship

**`/flow`** is the route most work travels. It picks the size of the work, runs the steps that size needs, and stops for you three times: the shared understanding, the split, and the merge.

1. **Understand**: `/grilling` questions you in rounds, `/domain-modeling` writes down the words and decisions.
2. **Split**: `/to-spec`, then `/to-tickets`. Only for work that needs several sessions.
3. **Build**: `/codebase-design` for the shape, `/tdd` for the code, or `/diagnosing-bugs` when something is broken.
4. **Prove**: drive the real app with your project's `verify-*` skill. Tests can pass while the app is broken.
5. **Review**: `/deep-review` checks the standards, the spec, and tries to break the change.
6. **Hand over**: `/blast-radius` finds what the change could break somewhere else, `/pr` writes the body. You merge.

To drive each step yourself, run the same skills one at a time: **`/grill-with-docs`** → **`/to-spec`** → **`/to-tickets`** → **`/implement`** per ticket, clearing context between each one. **`/implement-spec`** builds all the tickets of a spec in one run.

## Once per project

- **`/setup-q-stack`**: run before your first flow to configure the issue tracker and doc layout the other skills assume.
- **`/create-verification-skill`** generates a project skill that drives your app the way a user does. `/setup-q-stack` offers it. **`/maintain-verification-skill`** keeps it honest as the app changes.

## After a build

- **`/retro`** looks back over the session and suggests changes to the agent's **environment**, not the code: navigation pointers, automated checks, coding standards, steering files, tooling. Run it in the session it's looking back on, before you clear.
- **`/correct`**: when the same mistake keeps coming back, it changes the repo so the next agent can't make it.
- **`/improve-codebase-architecture`** runs whenever you have a spare moment to keep the codebase good for agents to operate in. Picking one of its candidates _generates an idea_ you can take into `/flow`.

## On their own

- **`/grill-me`**: the same relentless interview, but **stateless**. Reach for it when there is no repo under the plan, the design, or the piece of writing.
- **`/prototype`** is a small, throwaway program that answers one design question.
- **`/research`** investigates a question against **primary sources** in the background, then leaves a cited Markdown file in the repo.
- **`/how`** explains how code works, **`/why`** answers from the commits and PRs why it is shaped that way, and **`/explain`** runs both and teaches you the result in plain words.
- **`/wait-what`** is the corrective for a message that didn't land. The agent re-pitches what it just said in plain words.
- **`/handoff`** writes a portable markdown file. Narrow: only for a **new harness**, a **new directory**, a **colleague**, or forking a side task **mid-phase**.
- **`/unslop`** cuts AI tells from any writing.
- **`/typescript-best-practices`**: read it when working in TypeScript.
- **`/writing-for-agents`** is the reference for writing documents agents consume: skills, AGENTS.md, pointed-at docs.

When a session gets long, read [PHASE-BOUNDARIES.md](PHASE-BOUNDARIES.md) before you clear, compact, or hand off.
