---
name: break-it
description: Plant realistic bugs in a copy of the project and see which ones the tests miss. Use when the user asks if the tests can be trusted, or doubts a "done, all tests pass".
argument-hint: "[file or feature]"
---

The tests pass. Would they notice a real bug? Find out for what the user named, or else for the latest change.

Copy the project to a temporary folder and leave the original alone. In the copy, plant about ten mistakes a developer could really make, one at a time, and run the tests on each. Start with whatever the tests replace with a fake. When the tests miss one, use the broken app to see what a user would get. If nobody would notice, it doesn't count.

Broken code can destroy data. Run it only against a test or throwaway database, and ask if you can't tell which one it uses.

If the tests miss everything, make the code throw on its first line. Tests that still pass aren't running the code in the copy.

Answer in the user's language, score first: "**The tests missed 7 of 10 bugs.**" Then a table of the missed ones (the bug, what a user gets), one sentence on why, and an offer to write the missing tests. Delete the copy.
