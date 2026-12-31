// The skills come from two packs that call each other by name, so a rename or a removed file breaks them silently.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const skills = fs.readdirSync(path.join(root, "skills"));
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8");
const header = (name) => read("skills", name, "SKILL.md").match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
const docs = ["skills", "agents", "docs/harness"].flatMap((dir) =>
  fs.readdirSync(path.join(root, dir), { recursive: true }).filter((f) => f.endsWith(".md")).map((f) => path.join(dir, f)));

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

test("skills called through the Skill tool exist and may be called by the agent", () => {
  for (const doc of docs)
    for (const [, name] of read(doc).matchAll(/Skill tool with ["`]([\w-]+)["`]/g)) {
      assert.ok(skills.includes(name), `${doc} calls ${name}, which is not in the pack`);
      assert.doesNotMatch(header(name), /disable-model-invocation: true/, `${doc} calls ${name}, which only a person can start`);
    }
});

test("no skill points to a name that was merged, renamed or left out", () => {
  const gone = /(?<=[`*/])(architect|interrogate|bro|reflect|poteto-help|setup-pstack|ask-matt|setup-matt-pocock-skills|code-review|statechart|make-bot-ui|ketchup-video|(create|maintain)-formal-verification-skill)(?=[`*])/;
  for (const doc of docs) assert.doesNotMatch(read(doc), gone, doc);
});

test("the notices of all three authors are in the pack", () => {
  const notices = read("THIRD_PARTY_NOTICES.md");
  for (const who of ["Matt Pocock", "Lauren Tan", "HumanLayer"]) assert.match(notices, new RegExp(`Copyright \\(c\\) 2026 ${who}`));
  assert.equal(notices.match(/The above copyright notice and this permission notice shall be included/g).length, 3);
});
