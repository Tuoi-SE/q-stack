---
name: where
description: "Show which step you are at and what to type next. Also the map of every skill in the pack."
disable-model-invocation: true
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/skills/**)
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

# Where am I

## 1. Find the step

Look, don't guess. Read the last **Q-Stack** line in this conversation, then check it against what exists: the branch and its commits (`git status`, `git log`), the spec and tickets in the tracker (`docs/agents/issue-tracker.md` says where), and the pull request. A step counts as done only when you can point at its result. `prove` leaves its result in the conversation, a ticked ticket or the pull request, and `review` in the conversation or the pull request. With none of them, it is not done.

Reply with these lines, then one sentence on what you saw. Mark a finished step `✓`, the next one `▶`, and a skipped one `–`. Name the ticket when there is one, such as `build 2/5`.

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ▶ build 2/5 · prove · review · open-pr
> **Next:** the command to type

With nothing started, ask what they want to do and name the first command for it.

## 2. The steps

| | Command | What it does | From |
|---|---|---|---|
| 1 | `/q-stack:grill` | Questions you until the idea is clear | Matt |
| 2 | `/q-stack:spec` | Writes down what was agreed. Only for work that needs several sessions | Matt |
| 3 | `/q-stack:tickets` | Splits it into small tickets. Only with a spec | Matt |
| 4 | `/q-stack:build` | Writes the code and the tests, or fixes a bug. `/q-stack:build-all` does every ticket | Both |
| 5 | `/q-stack:prove` | Runs the real app, because tests can pass while the app is broken | Lauren |
| 6 | `/q-stack:review` | Checks the standards and the spec (Matt), and tries to break the change (Lauren) | Both |
| 7 | `/q-stack:open-pr` | Looks for damage elsewhere and opens the pull request. You merge | Both |

`/q-stack:flow` runs them for you and stops three times: the shared understanding, the split, and the merge. Small work starts at `build`. `prove` is never skipped.

## 3. Everything else

Before stating what a skill does or recommending a step be skipped, read that skill's SKILL.md: the summaries here are for orientation only.

**Once per project**

- **`/q-stack:setup`**: run before your first step to configure the issue tracker and doc layout the other skills assume.
- **`/q-stack:create-verification-skill`** generates a project skill that drives your app the way a user does. `/q-stack:setup` offers it. **`/q-stack:maintain-verification-skill`** keeps it honest as the app changes.

**After a build**

- **`/q-stack:retro`** looks back over the session and suggests changes to the agent's **environment**, not the code: navigation pointers, automated checks, coding standards, steering files, tooling. Run it in the session it's looking back on, before you clear.
- **`/q-stack:correct`**: when the same mistake keeps coming back, it changes the repo so the next agent can't make it.
- **`/q-stack:improve-codebase-architecture`** runs whenever you have a spare moment to keep the codebase good for agents to operate in. Picking one of its candidates _generates an idea_ you can take into `/q-stack:flow`.

**On their own**

- **`/q-stack:grill-me`**: the same relentless interview, but **stateless**. Reach for it when there is no repo under the plan, the design, or the piece of writing.
- **`/q-stack:prototype`** is a small, throwaway program that answers one design question.
- **`/q-stack:research`** investigates a question against **primary sources** in the background, then leaves a cited Markdown file in the repo.
- **`/q-stack:how`** explains how code works, **`/q-stack:why`** answers from the commits and PRs why it is shaped that way, and **`/q-stack:explain`** runs both and teaches you the result in plain words.
- **`/q-stack:wait-what`** is the corrective for a message that didn't land. The agent re-pitches what it just said in plain words.
- **`/q-stack:handoff`** writes a portable markdown file. Narrow: only for a **new harness**, a **new directory**, a **colleague**, or forking a side task **mid-phase**.
- **`/q-stack:unslop`** cuts AI tells from any writing.
- **`/q-stack:typescript-best-practices`**: read it when working in TypeScript.
- **`/q-stack:writing-for-agents`** is the reference for writing documents agents consume: skills, AGENTS.md, pointed-at docs.

When a session gets long, read [PHASE-BOUNDARIES.md](PHASE-BOUNDARIES.md) before you clear, compact, or hand off.
