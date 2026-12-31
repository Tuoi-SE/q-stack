---
name: q-plan
description: Turn a request into checkable requirements before any code is written. Use for a new feature, an unclear request, or a change to sign-in, money, stored data or a public API.
---

# q-plan

The result is a plan short enough for the user to read in full, where every requirement says how it will be checked.

## 1. Separate facts from decisions

Look up facts in the code, the database schema and the docs yourself. Only decisions go to the user: behaviour, scope, and trade-offs they would care about. For a question about how an external library behaves, try it instead of guessing.

Ask the open decisions that do not depend on each other together, with a recommendation for each. Use the question tool if there is one. Keep going until no decision is left that would change the code. If the user's idea has a problem, say so and offer a better one.

## 2. Check the size

If the change touches sign-in, permissions, money, stored data, a public API, concurrency or secrets, it is **high risk**:

- Sketch two designs that really differ. Compare what callers must know, what happens when a step fails halfway, and how to undo it. Recommend one.
- For stored data, add the new form, move the readers and writers, and only then remove the old form.

Otherwise pick the simplest design that fits the existing code and move on.

## 3. Write `.qstack/plan.md`

Replace the previous plan. Use the user's language.

- **Goal:** one sentence about what changes for the people using it.
- **Requirements:** numbered. Each is something seen from outside, with its check: "R2. Ordering more than the stock returns 409 and the stock stays the same. Check: api". Include bad input, missing permission, a repeated request and a failure halfway wherever they apply.
- **Not included:** what a reader might expect but will not get.
- **Slices:** the order of work. Each slice goes from request to database and can be checked alone.
- **Decisions:** what was chosen and why, only when a later reader would wonder.

A requirement that no check can observe is either rewritten or marked as needing a person.

## 4. Get a yes

Show the plan and wait for approval. Then continue with `q-build`.
