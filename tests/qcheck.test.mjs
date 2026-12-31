import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../skills/q-init/qcheck.mjs", import.meta.url));

// A project with one function and one real test. The check is named "api" and is marked as real.
function project(t, { checks } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "qstack-test-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const p = {
    dir,
    write: (name, text) => (fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true }), fs.writeFileSync(path.join(dir, name), text)),
    read: (name) => fs.readFileSync(path.join(dir, name), "utf8"),
    git: (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: dir, encoding: "utf8" }),
    q: (...args) => {
      const r = spawnSync("node", [script, ...args], { cwd: dir, encoding: "utf8" });
      return { code: r.status, out: r.stdout + r.stderr };
    },
    hook: (name, input = {}) => {
      const r = spawnSync("node", [script, `hook-${name}`], { cwd: dir, encoding: "utf8", input: JSON.stringify({ session_id: "s", cwd: dir, ...input }) });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout ? JSON.parse(r.stdout) : null;
    },
  };
  p.git("init", "-q");
  p.write("src/add.mjs", "export const add = (a, b) => a + b;\n");
  p.write("test/add.test.mjs", 'import { add } from "../src/add.mjs";\nif (add(2, 3) !== 5) { console.log("add is wrong"); process.exit(1); }\n');
  p.write(".qstack/checks.json", JSON.stringify({ checks: checks ?? [{ id: "api", run: "node test/add.test.mjs && ls test/*.test.mjs | xargs -n1 node", real: true }] }));
  p.git("add", "-A");
  p.git("commit", "-qm", "start");
  return p;
}

const addDouble = (p, testBody) => {
  p.write("src/double.mjs", "export const double = (n) => n * 2;\n");
  p.write("test/double.test.mjs", testBody);
};
const realTest = 'import { double } from "../src/double.mjs";\nif (double(4) !== 8) { console.log("double is wrong"); process.exit(1); }\n';
const uselessTest = 'const double = () => 8;\nif (double(4) !== 8) process.exit(1);\n';

test("a full pass is valid only for the code it ran on", (t) => {
  const p = project(t);
  assert.equal(p.q("status").code, 1);
  assert.equal(p.q().code, 0);
  p.write("docs/plan.md", "editing a document does not expire the result");
  assert.equal(p.q("status").code, 0);
  p.write("src/add.mjs", "export const add = (a, b) => b + a;\n");
  assert.equal(p.q("status").code, 1);
});

test("an edit of the same length within the same second is noticed", async (t) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(1000 - (Date.now() % 1000)); // Git compares whole seconds, so start on one
  const p = project(t);
  assert.equal(p.q().code, 0);
  p.write("src/add.mjs", "export const add = (a, b) => a - b;\n");
  await wait(1100);
  assert.equal(p.q("status").code, 1);
});

test("install copies a working script into the project", (t) => {
  const p = project(t);
  assert.equal(p.q("install").code, 0);
  assert.equal(p.read(".qstack/qcheck.mjs"), fs.readFileSync(script, "utf8"));
  assert.equal(spawnSync("node", [".qstack/qcheck.mjs"], { cwd: p.dir }).status, 0);
});

test("running the script does not touch the staging area", (t) => {
  const p = project(t);
  p.write("src/new.mjs", "export {};\n");
  p.q();
  assert.match(p.git("status", "--porcelain"), /\?\? src\/new\.mjs/);
});

test("a failing check, or a partial run, is not verified", (t) => {
  const p = project(t, { checks: [{ id: "a", run: "true" }, { id: "b", run: "echo boom; exit 3" }, { id: "eyes", manual: "look at it" }] });
  const full = p.q();
  assert.equal(full.code, 1);
  assert.match(full.out, /boom/);
  assert.match(full.out, /NEEDS_HUMAN\s+eyes: look at it/);
  const partial = p.q("a");
  assert.equal(partial.code, 1);
  assert.match(partial.out, /not run: b/);
});

test("a new test counts only after it was seen to fail", (t) => {
  const p = project(t);
  addDouble(p, realTest);
  assert.match(p.q().out, /never seen to fail: test\/double\.test\.mjs/);
  const proof = p.q("prove", "api", "--swap", "src/double.mjs", "n * 2", "n * 3");
  assert.equal(proof.code, 0, proof.out);
  assert.match(proof.out, /double is wrong/);
  p.q("prove", "api", "--swap", "src/double.mjs", "n * 2", "n * 3");
  assert.equal(JSON.parse(p.read(".qstack/report.json")).proofs.length, 1, "the same proof is listed once");
  assert.equal(p.read("src/double.mjs"), "export const double = (n) => n * 2;\n");
  assert.equal(p.q().code, 0);
  p.write("test/double.test.mjs", realTest + "// edited\n");
  assert.equal(p.q().code, 1, "an edited test needs a new proof");
});

test("a test that never touches the code cannot be proven", (t) => {
  const p = project(t);
  addDouble(p, uselessTest);
  const proof = p.q("prove", "api", "--revert", "src/double.mjs");
  assert.equal(proof.code, 1);
  assert.match(proof.out, /NOT PROVEN/);
  assert.equal(p.read("src/double.mjs"), "export const double = (n) => n * 2;\n");
  assert.equal(p.q().code, 1);
});

test("revert proves a bug fix against the committed code", (t) => {
  const p = project(t);
  p.write("src/add.mjs", "export const add = (a, b) => Number(a) + Number(b);\n");
  p.write("test/strings.test.mjs", 'import { add } from "../src/add.mjs";\nif (add("2", 3) !== 5) { console.log("got", add("2", 3)); process.exit(1); }\n');
  const proof = p.q("prove", "api", "--revert", "src/add.mjs");
  assert.equal(proof.code, 0, proof.out);
  assert.match(proof.out, /got 23/);
  assert.match(p.read("src/add.mjs"), /Number/);
});

test("a fix covered by an existing test needs a proof for exactly that code", (t) => {
  const p = project(t);
  const fix = (body) => p.write("src/add.mjs", `export const add = (a, b) => ${body};\n`);
  fix("b + a");
  assert.match(p.q().out, /no test did/);
  assert.equal(p.q("prove", "api", "--swap", "src/add.mjs", "b + a", "b - a").code, 0);
  assert.doesNotMatch(p.q().out, /no test did/);
  fix("a + b + 0");
  assert.match(p.q().out, /no test did/);
});

test("committing early does not hide an unproven test", (t) => {
  const p = project(t);
  p.hook("prompt");
  addDouble(p, uselessTest);
  p.git("add", "-A");
  p.git("commit", "-qm", "sneaky");
  assert.match(p.q().out, /never seen to fail/);
});

test("tests that arrive from another branch are not the agent's to prove", (t) => {
  const p = project(t);
  p.git("checkout", "-qb", "teammate");
  addDouble(p, realTest);
  p.git("add", "-A");
  p.git("commit", "-qm", "teammate");
  p.git("checkout", "-q", "-");
  p.hook("prompt");
  p.git("merge", "-q", "teammate");
  assert.equal(p.q().code, 0);
});

test("prove refuses to break the test, a file outside the project, or ambiguous text", (t) => {
  const p = project(t);
  assert.match(p.q("prove", "api", "--swap", "test/add.test.mjs", "5", "6").out, /Break the code, not the test/);
  assert.match(p.q("prove", "api", "--swap", "../x.mjs", "a", "b").out, /Not a file in this project/);
  assert.match(p.q("prove", "api", "--swap", "src/add.mjs", "a", "x").out, /exactly once/);
  assert.match(p.q("prove", "api", "--revert", "src/add.mjs").out, /no uncommitted change/);
});

test("code broken by an interrupted proof is restored on the next run", (t) => {
  const p = project(t);
  p.write(".qstack/backup/0", p.read("src/add.mjs"));
  p.write(".qstack/backup/manifest.json", '["src/add.mjs"]');
  p.write("src/add.mjs", "BROKEN");
  assert.match(p.q().out, /Restored/);
  assert.match(p.read("src/add.mjs"), /a \+ b/);
});

test("killing a proof does not lose the user's code", async (t) => {
  const p = project(t, { checks: [{ id: "slow", run: "grep -q 'a + b' src/add.mjs || sleep 60" }] });
  const { spawn } = await import("node:child_process");
  const child = spawn("node", [script, "prove", "slow", "--swap", "src/add.mjs", "a + b", "a - b"], { cwd: p.dir });
  while (!p.read("src/add.mjs").includes("a - b")) await new Promise((r) => setTimeout(r, 20));
  child.kill("SIGTERM");
  const killed = Date.now();
  await new Promise((r) => child.on("exit", r));
  assert.match(p.read("src/add.mjs"), /a \+ b/);
  assert.ok(Date.now() - killed < 5000, "it must not wait for the hung check");
});

test("a timeout also stops what the check started", async (t) => {
  const p = project(t, { checks: [{ id: "server", run: "(sleep 3; touch survived) & sleep 30", timeout: 1 }] });
  assert.match(p.q().out, /timed out/);
  await new Promise((r) => setTimeout(r, 3000));
  assert.equal(fs.existsSync(path.join(p.dir, "survived")), false);
});

test("warns when no check uses the real app", (t) => {
  assert.match(project(t, { checks: [{ id: "unit", run: "true" }] }).q().out, /can still hide a broken app/);
});

test("checks that write into the project are reported, not silently accepted", (t) => {
  assert.match(project(t, { checks: [{ id: "a", run: "date +%N > coverage.out" }] }).q().out, /changed files.*coverage\.out/);
});

test("the stop hook blocks twice, then tells the user", (t) => {
  const p = project(t);
  p.hook("prompt");
  assert.equal(p.hook("stop"), null, "nothing changed");
  p.write("notes.md", "hi");
  assert.equal(p.hook("stop"), null, "only documents changed");
  p.write("src/add.mjs", "export const add = (a, b) => b + a;\n");
  assert.equal(p.hook("stop", { background_tasks: [{}] }), null, "still working");
  assert.equal(p.hook("stop").decision, "block");
  assert.equal(p.hook("stop").decision, "block");
  const last = p.hook("stop");
  assert.equal(last.decision, undefined);
  assert.match(last.systemMessage, /NOT VERIFIED/);
});

test("the stop hook accepts a real pass and an honest report", (t) => {
  const p = project(t);
  p.hook("prompt");
  p.write("src/add.mjs", "export const add = (a, b) => b + a;\n");
  assert.match(p.hook("stop", { last_assistant_message: "CHƯA KIỂM CHỨNG: thiếu database" }).systemMessage, /NOT VERIFIED/);
  p.q();
  assert.equal(p.hook("stop", { last_assistant_message: "Done." }), null);
});

test("the hooks stay silent in projects that do not use Q-Stack", (t) => {
  const p = project(t);
  fs.rmSync(path.join(p.dir, ".qstack"), { recursive: true });
  assert.equal(p.hook("prompt"), null);
  assert.equal(p.hook("stop"), null);
  assert.equal(fs.existsSync(path.join(p.dir, ".qstack")), false);
});

test("a broken configuration is reported by the hook instead of trapping the agent", (t) => {
  const p = project(t);
  p.hook("prompt");
  p.write(".qstack/state.json", "{");
  assert.match(p.hook("stop").systemMessage, /hook failed/);
});
