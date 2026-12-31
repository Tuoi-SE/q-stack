---
name: q-review
description: Review a change with a fresh pair of eyes that must prove each problem by running something. Use before merging, after q-build on anything but a small change, or when the user asks for a review.
---

# q-review

The agent that wrote the code is a poor judge of it. The review runs in a new subagent that sees the requirements and the code, not the conversation.

## 1. Prepare

- **Range:** what the user named. Otherwise everything since the branch left the main branch, plus uncommitted and untracked files. Stop if it is empty.
- **Requirements:** `.qstack/plan.md` if it describes this change, otherwise the user's own words. Do not add your opinion of the code.
- Run `node .qstack/qcheck.mjs` and keep the output.

## 2. Send one reviewer

Start one subagent with a fresh context. Give it the range, the requirements, the qcheck output and this brief:

> Find what is wrong with this change. Read the code around it, not only the diff.
>
> 1. **Requirements.** For each one, name the test that would fail if it were broken. List those that are missing, half done or untested, and any behaviour nobody asked for.
> 2. **Behaviour.** Try to break it: bad and missing input, another user's data, the same request twice or at the same time, a failure between two writes, large results. Call the running app with the test database.
> 3. **Tests.** Look for expected values copied from the code, mocks of things the project owns, and tests that would pass if the feature did nothing.
> 4. **Fit.** Rules written down in this project that the change breaks. Code that can be deleted.
>
> For every claim that something behaves wrongly, give the command you ran, what it printed and what it should have printed. If you could not run it, put it under "Suspected". Use only the test database. Do not edit project files; put scripts in a temporary folder. Finding nothing is a valid result.

For sign-in, permissions, money or secrets, also run the security review that the host offers, if there is one.

## 3. Check and report

Rerun the command behind each finding. Drop those that do not reproduce. Report in the user's language, worst first:

- **Proven:** what goes wrong for whom, where, and the command that shows it.
- **Missing or untested requirements.**
- **Suspected:** not proven, clearly labelled.
- **qcheck result**, including warnings.

Change nothing during the review. Ask which findings to fix. Fixes go through `q-build` or `q-debug`, and the result needs a new qcheck run.
