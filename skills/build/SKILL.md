---
name: build
description: "Step 4 of 7. Implement a piece of work based on a spec, a ticket or a request, or fix a bug."
disable-model-invocation: true
license: "MIT. Copyright (c) 2026 Matt Pocock. Copyright (c) 2026 Lauren Tan. Full text in THIRD_PARTY_NOTICES.md"
---

Implement the work described by the user in the spec, the tickets or the request.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

If you are on the default branch, create a branch first.

If something is broken, call the Skill tool with "diagnosing-bugs" and follow it in place of the next three steps.

If the change crosses a function boundary, call the Skill tool with "codebase-design" first and sketch the shape.

Before you change behaviour, call the Skill tool with "tdd".

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, commit your work to the current branch.

## Where you are

End your reply with these two lines. Mark a finished step `✓`, the next one `▶`, and a skipped one `–`. Name the ticket when there is one, such as `build 2/5`.

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ✓ build · ▶ prove · review · open-pr
> **Next:** `/q-stack:prove`
