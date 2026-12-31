#!/usr/bin/env node
// Runs a project's checks and records the result, so "done" rests on this script and not on an agent's word.
//   qcheck [ids...]                              run the checks in .qstack/checks.json
//   qcheck prove <id> --revert <file...>         show the check fails without the change
//   qcheck prove <id> --swap <file> <old> <new>  show the check fails when one line is broken
//   qcheck install                              copy this script into the project
//   qcheck status                                is the last full pass still valid for this code?
//   qcheck hook-prompt | hook-stop               Claude Code hooks; they never run project commands
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const MAX_BLOCKS = 2;
const HONEST = /NOT VERIFIED|CHƯA KIỂM CHỨNG/i;
const TEST_FILE = /(^|\/)(__tests__|tests?|e2e)\/|[._-](test|spec)\.[a-z]+$/i;
const DOC_FILE = /\.md$/i;
const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

class Problem extends Error {}

const git = (root, args, env) =>
  execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 1 << 28,
  }).trim();

function findRoot(from) {
  try {
    return git(from, ["rev-parse", "--show-toplevel"]);
  } catch {
    return null;
  }
}

const file = (root, ...parts) => path.join(root, ".qstack", ...parts);
const readJson = (name, fallback) => {
  if (!fs.existsSync(name)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(name, "utf8"));
  } catch (error) {
    throw new Problem(`${name} is not valid JSON: ${error.message}`);
  }
};
const writeJson = (name, value) => fs.writeFileSync(name, JSON.stringify(value, null, 2) + "\n");

// Our own output must not count as a code change.
const ignoreOwnOutput = (root) => {
  const name = file(root, ".gitignore");
  if (!fs.existsSync(name)) fs.writeFileSync(name, "report.json\nstate.json\nlogs/\nbackup/\n");
};

function loadChecks(root) {
  const { checks } = readJson(file(root, "checks.json"), {});
  if (!Array.isArray(checks) || !checks.length) throw new Problem("No checks in .qstack/checks.json. Run q-init first.");
  const seen = new Set();
  for (const c of checks) {
    if (!/^[\w-]+$/.test(c.id ?? "") || seen.has(c.id)) throw new Problem(`Check ids must be unique words: ${c.id}`);
    if (!c.run === !c.manual) throw new Problem(`Check "${c.id}" needs either "run" or "manual".`);
    seen.add(c.id);
  }
  if (!checks.some((c) => c.run)) throw new Problem("At least one check must have a command to run.");
  return checks;
}

// Hash of every tracked and untracked file, without touching the user's staging area.
function treeHash(root) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qcheck-"));
  try {
    const index = path.join(dir, "index");
    const real = path.resolve(root, git(root, ["rev-parse", "--git-path", "index"]));
    if (fs.existsSync(real)) {
      fs.copyFileSync(real, index);
      // Git uses the age of the index to spot edits made in the same second, so the copy must not look newer.
      const age = Math.floor(fs.statSync(real).mtimeMs / 1000);
      fs.utimesSync(index, age, age);
    }
    git(root, ["add", "-A"], { GIT_INDEX_FILE: index });
    return git(root, ["write-tree"], { GIT_INDEX_FILE: index });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const headOf = (root) => {
  try {
    return git(root, ["rev-parse", "--verify", "-q", "HEAD"]);
  } catch {
    return null;
  }
};

function changes(root, from, to) {
  const out = git(root, ["diff", "--no-renames", "--name-status", "-z", from, to]).split("\0").filter(Boolean);
  const list = [];
  for (let i = 0; i < out.length; i += 2) list.push({ kind: out[i], path: out[i + 1] });
  return list;
}

// Every move of HEAD, newest first. "commit" entries were made here; pulls, merges and checkouts were not.
const headMoves = (root) => (headOf(root) ? git(root, ["log", "-g", "--format=%H %gs", "HEAD"]).split("\n").filter(Boolean) : []);

// Uncommitted changes plus commits made here since the session began, so committing early hides nothing
// and work pulled from other people is not mistaken for the agent's.
function changedSinceStart(root, tree) {
  const head = headOf(root);
  const found = changes(root, head ?? EMPTY_TREE, tree);
  const state = readJson(file(root, "state.json"), {});
  const before = state.sessions?.[state.last]?.moves;
  if (!head || before === undefined) return found;
  const paths = new Set(found.map((c) => c.path));
  const moves = headMoves(root);
  for (const line of moves.slice(0, Math.max(0, moves.length - before))) {
    const [, sha] = line.match(/^(\w+) commit\b/) ?? [];
    if (!sha || spawnSync("git", ["merge-base", "--is-ancestor", sha, "HEAD"], { cwd: root }).status !== 0) continue;
    for (const name of git(root, ["diff-tree", "--root", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", sha]).split("\0")) {
      if (!name || paths.has(name)) continue;
      paths.add(name);
      found.push({ kind: git(root, ["ls-tree", tree, "--", name]) ? "M" : "D", path: name });
    }
  }
  return found;
}

function testChanges(root, tree) {
  const all = changedSinceStart(root, tree);
  const tests = all.filter((c) => TEST_FILE.test(c.path));
  const live = tests.filter((c) => c.kind !== "D").map((c) => c.path).sort();
  const blobs = live.length ? git(root, ["ls-tree", "-r", tree, "--", ...live]) : "";
  return {
    live,
    removed: tests.filter((c) => c.kind === "D").map((c) => c.path),
    key: live.length ? createHash("sha256").update(blobs).digest("hex") : tree, // no test changed: a proof holds only for this exact code
    code: all.some((c) => !TEST_FILE.test(c.path) && !DOC_FILE.test(c.path) && !c.path.startsWith(".qstack/")),
    checksChanged: all.some((c) => c.path === ".qstack/checks.json"),
  };
}

// Each check gets its own process group, so a timeout or Ctrl-C also stops the servers it started.
let running = null;
let stopped = false;
const killRunning = () => {
  try {
    if (running) process.kill(-running.pid, "SIGKILL");
  } catch {
    // It had already ended.
  }
};
const onSignal = () => {
  stopped = true;
  killRunning();
};

async function execute(root, check, { label = check.id, seconds = check.timeout ?? 600 } = {}) {
  fs.mkdirSync(file(root, "logs"), { recursive: true });
  const log = file(root, "logs", `${label}.log`);
  const fd = fs.openSync(log, "w");
  const started = Date.now();
  let timedOut = false;
  running = spawn(check.run, { cwd: root, shell: true, detached: true, stdio: ["ignore", fd, fd] });
  const timer = setTimeout(() => {
    timedOut = true;
    killRunning();
  }, seconds * 1000);
  const exit = await new Promise((resolve) => running.on("error", () => resolve(null)).on("exit", resolve));
  clearTimeout(timer);
  killRunning(); // a server left behind would hold its port
  running = null;
  fs.closeSync(fd);
  const tail = fs.readFileSync(log, "utf8").trimEnd().split("\n").slice(-25).join("\n");
  return { exit, timedOut, ms: Date.now() - started, tail, log: path.relative(root, log) };
}

const indent = (text) => text.replace(/^/gm, "    ");

async function run(root, ids) {
  const checks = loadChecks(root);
  const unknown = ids.filter((id) => !checks.some((c) => c.id === id));
  if (unknown.length) throw new Problem(`Unknown check: ${unknown.join(", ")}`);
  const tree = treeHash(root);
  const head = headOf(root);

  const results = [];
  for (const c of checks) {
    if (c.manual) results.push({ id: c.id, status: "needs_human", manual: c.manual });
    else if (stopped || (ids.length && !ids.includes(c.id))) results.push({ id: c.id, status: "not_run" });
    else {
      const r = await execute(root, c);
      results.push({ id: c.id, run: c.run, status: r.exit === 0 ? "pass" : "fail", ...r });
    }
  }

  const tests = testChanges(root, tree);
  // shortcut: one proof covers every test changed in this session, because the runner's output is not parsed.
  // Ask for one proof per test file if useless tests still get through.
  const proofs = (readJson(file(root, "report.json"), {}).proofs ?? []).filter((p) => p.tests === tests.key);
  const problems = results.filter((r) => r.status === "fail").map((r) => `${r.id} failed`);
  const skipped = results.filter((r) => r.status === "not_run").map((r) => r.id);
  if (skipped.length) problems.push(`not run: ${skipped.join(", ")}`);
  if (tests.live.length && !proofs.length)
    problems.push(`new or changed tests were never seen to fail: ${tests.live.join(", ")}. Use "prove"`);
  const after = treeHash(root);
  if (after !== tree)
    problems.push(`the checks changed files (add them to .gitignore, or run again): ${changes(root, tree, after).map((c) => c.path).join(", ")}`);

  const warnings = [];
  if (!checks.some((c) => c.real)) warnings.push("No check calls the running app with a real database, so a pass can still hide a broken app.");
  if (tests.code && !tests.live.length && !proofs.length) warnings.push("Code changed but no test did. Say what shows that the new behaviour works.");
  if (tests.removed.length) warnings.push(`Tests removed: ${tests.removed.join(", ")}`);
  if (tests.checksChanged) warnings.push("The list of checks itself changed.");

  const report = { version: 1, ok: !problems.length, at: new Date().toISOString(), head, tree, problems, warnings, checks: results, proofs };
  writeJson(file(root, "report.json"), report);

  for (const r of results) {
    console.log(`${r.status.toUpperCase().padEnd(12)}${r.id}${r.manual ? `: ${r.manual}` : r.ms === undefined ? "" : ` (${(r.ms / 1000).toFixed(1)}s)`}`);
    if (r.status === "fail") console.log(`${r.timedOut ? "    timed out\n" : ""}${indent(r.tail)}\n    full output: ${r.log}`);
  }
  for (const p of proofs) console.log(`PROVEN      ${p.check} fails when ${p.how}`);
  for (const w of warnings) console.log(`WARNING     ${w}`);
  console.log(report.ok ? "\nVERIFIED for the current code." : `\nNOT VERIFIED:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  return report.ok ? 0 : 1;
}

// The originals are on disk before anything is broken, so a crash cannot lose the user's code.
function restore(root) {
  const saved = readJson(file(root, "backup", "manifest.json"), null);
  if (!saved) return false;
  saved.forEach((f, i) => {
    const target = path.join(root, f);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(file(root, "backup", String(i)), target);
  });
  fs.rmSync(file(root, "backup"), { recursive: true, force: true });
  return true;
}

async function prove(root, [id, mode, ...rest]) {
  const check = loadChecks(root).find((c) => c.id === id && c.run);
  if (!check) throw new Problem(`No runnable check "${id}".`);
  const files = (mode === "--swap" ? rest.slice(0, 1) : rest).map((f) => path.relative(root, path.resolve(f)));
  if (!["--revert", "--swap"].includes(mode) || !files.length || (mode === "--swap" && rest.length !== 3))
    throw new Problem("Use: prove <id> --revert <file...>  or  prove <id> --swap <file> <old> <new>");
  for (const f of files) {
    if (f.startsWith("..") || path.isAbsolute(f) || !fs.existsSync(path.join(root, f))) throw new Problem(`Not a file in this project: ${f}`);
    if (TEST_FILE.test(f) || f.startsWith(".qstack")) throw new Problem(`Break the code, not the test: ${f}`);
  }

  const broken = files.map((f) => {
    const now = fs.readFileSync(path.join(root, f), "utf8");
    if (mode === "--swap") {
      if (now.split(rest[1]).length !== 2) throw new Problem(`The text to replace must appear exactly once in ${f}.`);
      return now.replace(rest[1], () => rest[2]);
    }
    const old = spawnSync("git", ["show", `HEAD:${f.split(path.sep).join("/")}`], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
    if (old.status === 0 && old.stdout === now) throw new Problem(`${f} has no uncommitted change to revert. Use --swap.`);
    return old.status === 0 ? old.stdout : null;
  });

  const green = await execute(root, check);
  if (stopped) return 130;
  if (green.exit !== 0) {
    console.log(`NOT PROVEN: "${id}" fails on the real code. Fix that first.\n${indent(green.tail)}`);
    return 1;
  }

  fs.mkdirSync(file(root, "backup"), { recursive: true });
  files.forEach((f, i) => fs.copyFileSync(path.join(root, f), file(root, "backup", String(i))));
  writeJson(file(root, "backup", "manifest.json"), files);
  let red;
  try {
    files.forEach((f, i) => (broken[i] === null ? fs.rmSync(path.join(root, f)) : fs.writeFileSync(path.join(root, f), broken[i])));
    red = await execute(root, check, { label: `${id}-broken`, seconds: Math.max(30, (green.ms / 1000) * 3) });
  } finally {
    restore(root);
  }
  if (stopped) return 130;
  if (red.timedOut || red.exit === null) throw new Problem("The check hung on the broken code, so this proves nothing. Give the test its own timeout, or break something else.");
  if (red.exit === 0) {
    console.log(`NOT PROVEN: "${id}" still passes when the code is broken. No test in it covers this behaviour.`);
    return 1;
  }
  const how = mode === "--swap" ? `${files[0]} has ${JSON.stringify(rest[2])} instead of ${JSON.stringify(rest[1])}` : `${files.join(", ")} is reverted`;
  const report = readJson(file(root, "report.json"), { version: 1, ok: false, checks: [] });
  const proof = { check: id, how, tests: testChanges(root, treeHash(root)).key, at: new Date().toISOString(), failure: red.tail };
  writeJson(file(root, "report.json"), { ...report, proofs: [...(report.proofs ?? []).filter((p) => p.check !== id || p.how !== how), proof] });
  console.log(`PROVEN: "${id}" fails when ${how}, and passes on the real code.\nIt failed like this. If the reason is not the behaviour you meant to test, the proof is worthless:\n${indent(red.tail)}`);
  return 0;
}

function sameCode(root, from, to) {
  try {
    return changes(root, from, to).every((c) => DOC_FILE.test(c.path));
  } catch {
    return false; // The recorded tree was garbage collected, so nothing can be claimed about it.
  }
}

const isCurrent = (root, report, tree) => Boolean(report?.ok && sameCode(root, report.tree, tree));

function status(root) {
  const report = readJson(file(root, "report.json"), null);
  const current = isCurrent(root, report, treeHash(root));
  console.log(current ? `VERIFIED at ${report.at}` : `NOT VERIFIED: ${why(report)}`);
  return current ? 0 : 1;
}

const why = (report) =>
  !report?.at ? "the checks have not been run" : report.ok ? "the code changed after the last passing run" : report.problems.join("; ");

function hookPrompt(root, input) {
  const state = readJson(file(root, "state.json"), {});
  const tree = treeHash(root);
  const { [input.session_id]: mine, ...others } = state.sessions ?? {};
  const sessions = Object.fromEntries(Object.entries(others).slice(-9));
  sessions[input.session_id] = { moves: mine?.moves ?? headMoves(root).length, tree, blocks: 0 };
  writeJson(file(root, "state.json"), { last: input.session_id, sessions });
}

function hookStop(root, input) {
  const state = readJson(file(root, "state.json"), {});
  const mine = state.sessions?.[input.session_id];
  if (!mine || input.background_tasks?.length) return null;
  const tree = treeHash(root);
  if (sameCode(root, mine.tree, tree)) return null;
  const report = readJson(file(root, "report.json"), null);
  if (isCurrent(root, report, tree)) return null;
  const reason = why(report);
  if (HONEST.test(input.last_assistant_message ?? "") || mine.blocks >= MAX_BLOCKS)
    return { systemMessage: `Q-Stack: NOT VERIFIED (${reason}).` };
  mine.blocks++;
  writeJson(file(root, "state.json"), state);
  return {
    decision: "block",
    reason:
      `Q-Stack: code changed and it is not verified: ${reason}. Run "node .qstack/qcheck.mjs" and fix what fails. ` +
      `If you cannot, or you are only pausing to ask the user something, say so plainly, include the words "NOT VERIFIED", and give the reason. Do not say the work is done.`,
  };
}

async function main([command, ...rest]) {
  const hook = command?.startsWith("hook-");
  const input = hook ? JSON.parse(fs.readFileSync(0, "utf8")) : {};
  const root = findRoot(input.cwd ?? process.cwd());
  if (hook && (!root || !fs.existsSync(file(root, "checks.json")))) return 0;
  if (!root) throw new Problem("Q-Stack needs a Git repository.");
  fs.mkdirSync(file(root), { recursive: true });
  ignoreOwnOutput(root);
  if (command === "install") {
    fs.copyFileSync(process.argv[1], file(root, "qcheck.mjs"));
    console.log("Installed .qstack/qcheck.mjs");
    return 0;
  }
  if (command === "hook-prompt") return hookPrompt(root, input), 0;
  if (command === "hook-stop") {
    const answer = hookStop(root, input);
    if (answer) console.log(JSON.stringify(answer));
    return 0;
  }
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, onSignal);
  if (restore(root)) console.log("Restored files left broken by an interrupted proof.");
  if (command === "prove") return prove(root, rest);
  if (command === "status") return status(root);
  return run(root, [command, ...rest].filter(Boolean));
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  // A broken hook must not trap the agent, but the user has to know the guard is off.
  if (process.argv[2]?.startsWith("hook-")) console.log(JSON.stringify({ systemMessage: `Q-Stack hook failed, so nothing was checked: ${error.message}` }));
  else {
    console.error(error instanceof Problem ? error.message : error);
    process.exitCode = 2;
  }
}
