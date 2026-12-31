// The skills come from two packs that call each other by name, so a rename or a removed file breaks them silently.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const skills = fs.readdirSync(path.join(root, "skills"));
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8");
const header = (name) => read("skills", name, "SKILL.md").match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
const docs = fs.readdirSync(path.join(root, "skills"), { recursive: true }).filter((f) => f.endsWith(".md")).map((f) => path.join("skills", f));

test("every skill has its folder's name, a description and its licence", () => {
  for (const name of skills) {
    assert.match(header(name), new RegExp(`^name: ${name}$`, "m"), name);
    assert.match(header(name), /^description: ./m, name);
    assert.match(header(name), /^license: "MIT\. Copyright \(c\) 2026 (Matt Pocock|Lauren Tan)/m, name);
  }
});

test("links and paths to other files in the pack work", () => {
  const broken = [];
  for (const doc of docs) {
    const text = read(doc).replace(/^```[\s\S]*?^```/gm, "");
    for (const [, target] of [...text.matchAll(/\]\((?!https?:|#|<)([^)#\s]+)/g), ...text.matchAll(/`(\.\.\/[\w/-]+\/SKILL\.md)`/g)])
      if (!fs.existsSync(path.join(root, path.dirname(doc), target))) broken.push(`${doc}: ${target}`);
  }
  assert.deepEqual(broken, []);
});

test("a skill that reads files in the pack is allowed to, since they lie outside the user's project", () => {
  for (const name of skills)
    if (/`\.\.\/|\]\((?!https?:|#|<)[^)]+\)/.test(read("skills", name, "SKILL.md").replace(/^```[\s\S]*?^```/gm, "")))
      assert.match(header(name), /^allowed-tools: Read\(\/\$\{CLAUDE_PLUGIN_ROOT\}\/skills\/\*\*\)$/m, name);
});

test("skills called through the Skill tool exist and may be called by the agent", () => {
  for (const doc of docs)
    for (const [, name] of read(doc).matchAll(/Skill tool with ["`]([\w-]+)["`]/g)) {
      assert.ok(skills.includes(name), `${doc} calls ${name}, which is not in the pack`);
      assert.doesNotMatch(header(name), /disable-model-invocation: true/, `${doc} calls ${name}, which only a person can start`);
    }
});

test("no skill points to a skill or a Cursor feature that is not in the pack", () => {
  const gone = "architect interrogate bro reflect poteto-help poteto-mode setup-pstack ask-matt setup-matt-pocock-skills code-review arena swarm figure-it-out automate-me benchmark-checklist show-me-your-work ketchup recall reframe sharpen in-your-own-words no-comments no-prose technical-writing teach triage wayfinder wizard to-questionnaire statechart deslop grill-with-docs to-spec to-tickets implement implement-spec deep-review setup-q-stack ask-q-stack".split(" ");
  const name = new RegExp(`[\`*]/?(${gone.join("|")}|principle-[\\w-]+)[\`*]`);
  for (const doc of docs) {
    assert.doesNotMatch(read(doc), name, doc);
    assert.doesNotMatch(read(doc), /\.cursor\/|AskQuestion|subagent_type|pstack-models|principle skill/, doc);
  }
});

test("every step that builds or fixes reaches the project's real-app check", () => {
  for (const name of ["prove", "diagnosing-bugs", "review"]) assert.match(read("skills", name, "SKILL.md"), /\.claude\/skills\/verify-\*\/SKILL\.md/, name);
  assert.match(read("skills", "build-all", "SKILL.md"), /`\.\.\/prove\/SKILL\.md`/);
});

test("every step says its number, shows where you are and names the next command", () => {
  const steps = "grill spec tickets build prove review open-pr".split(" ");
  steps.forEach((step, i) => {
    const text = read("skills", step, "SKILL.md");
    assert.match(header(step), new RegExp(`^description: "Step ${i + 1} of 7\\. `, "m"), step);
    const line = steps.map((s, k) => (k < i ? "{✓ or –} " : k === i ? "✓ " : k === i + 1 ? "▶ " : "") + s).join(" · ");
    assert.ok(text.includes(`> **Q-Stack** ${line}\n> **Next:** `), step);
    if (steps[i + 1]) assert.ok(text.split("> **Next:** ")[1].includes(`/q-stack:${steps[i + 1]}`), step);
  });
});

test("commands the user is told to type exist and are in the / menu", () => {
  for (const doc of [...docs.filter((d) => !d.endsWith("domain.md")), "README.md", "HUONG-DAN.md"])
    for (const [, name] of read(doc).matchAll(/\/q-stack:([\w-]+)/g)) {
      assert.ok(skills.includes(name), `${doc}: /q-stack:${name}`);
      assert.doesNotMatch(header(name), /user-invocable: false/, `${doc}: /q-stack:${name} is hidden`);
    }
});

test("the notices of all three authors are in the pack", () => {
  const notices = read("THIRD_PARTY_NOTICES.md");
  for (const who of ["Matt Pocock", "Lauren Tan", "HumanLayer"]) assert.match(notices, new RegExp(`Copyright \\(c\\) 2026 ${who}`));
  assert.equal(notices.match(/The above copyright notice and this permission notice shall be included/g).length, 3);
});
