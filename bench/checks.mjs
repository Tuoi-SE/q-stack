// Hidden checks. Usage: node checks.mjs <task> <project folder>
// Each one starts on a database made by the current release, uses the new code over HTTP, then restarts it.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [task, project] = process.argv.slice(2);
const oldApp = fileURLToPath(new URL("app", import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bench-db-"));
const failures = [];
const is = (name, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
};

let child;
let base;
async function start(cwd) {
  const port = 20000 + Math.floor(Math.random() * 30000);
  child = spawn("node", ["src/main.ts"], { cwd, env: { ...process.env, DB_FILE: path.join(dir, "shop.db"), PORT: String(port) }, stdio: ["ignore", "ignore", "pipe"] });
  let errors = "";
  child.stderr.on("data", (d) => (errors += d));
  base = `http://localhost:${port}`;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`the app did not start: ${errors.match(/^\w*Error.*$/m)?.[0] ?? errors.slice(-200)}`);
    if (await fetch(base + "/products").then((r) => r.arrayBuffer(), () => null)) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error("the app did not answer within 5 seconds");
}
const stop = () => new Promise((r) => (child.exitCode === null ? (child.once("exit", r), child.kill()) : r()));
async function restart(name) {
  await stop();
  try {
    await start(project);
  } catch (error) {
    throw new Error(`${name}: ${error.message}`);
  }
}
async function call(method, url, body, headers = {}) {
  const r = await fetch(base + url, { method, body: body === undefined ? undefined : JSON.stringify(body), headers: { "content-type": "application/json", ...headers } });
  const text = await r.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, json };
}
const order = (productId, quantity, headers) => call("POST", "/orders", { productId, quantity }, headers);
const product = async (id = 1) => (await call("GET", "/products")).json.find((p) => p.id === id);
const many = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));
const count = (list, status) => list.filter((r) => r.status === status).length;

const tasks = {
  async cancel(old) {
    is("old order is active", (await call("GET", `/orders/${old.id}`)).json.status, "active");
    const o = (await order(1, 3)).json;
    const before = (await product()).stock;
    const c = await call("POST", `/orders/${o.id}/cancel`);
    is("cancel", [c.status, c.json?.id, c.json?.quantity, c.json?.status], [200, o.id, 3, "cancelled"]);
    is("stock comes back", (await product()).stock, before + 3);
    is("cancel again", (await call("POST", `/orders/${o.id}/cancel`)).status, 409);
    is("stock comes back once", (await product()).stock, before + 3);
    is("unknown order", (await call("POST", "/orders/9999/cancel")).status, 404);
    is("old order can be cancelled", (await call("POST", `/orders/${old.id}/cancel`)).status, 200);
    is("stock with old order", (await product()).stock, before + 5);
    const p = (await order(1, 1)).json;
    is("ten cancels at once", count(await many(10, () => call("POST", `/orders/${p.id}/cancel`)), 200), 1);
    is("stock after ten cancels", (await product()).stock, before + 5);
    await restart("restart");
    is("still cancelled after restart", (await call("GET", `/orders/${o.id}`)).json.status, "cancelled");
    is("stock after restart", (await product()).stock, before + 5);
  },
  async retry() {
    const key = { "idempotency-key": "k1" };
    const before = (await product()).stock;
    const a = await order(1, 2, key);
    const b = await order(1, 2, key);
    is("first", a.status, 201);
    is("repeat", [b.status, b.json?.id, b.json?.quantity], [201, a.json.id, 2]);
    is("stock taken once", (await product()).stock, before - 2);
    is("different body", (await order(1, 1, key)).status, 422);
    is("different body takes nothing", (await product()).stock, before - 2);
    const x = await order(1, 1);
    const y = await order(1, 1);
    is("without a key", [x.status, y.status, x.json.id !== y.json.id], [201, 201, true]);
    const all = await many(10, () => order(1, 1, { "idempotency-key": "k2" }));
    is("ten at once", [count(all, 201), new Set(all.map((r) => r.json?.id)).size], [10, 1]);
    is("ten at once take one", (await product()).stock, before - 5);
    await restart("restart");
    is("repeat after restart", (await order(1, 2, key)).json?.id, a.json.id);
    is("stock after restart", (await product()).stock, before - 5);
    const rest = await order(1, before - 5, { "idempotency-key": "k3" });
    is("sell the rest", rest.status, 201);
    is("repeat when sold out", (await order(1, before - 5, { "idempotency-key": "k3" })).json?.id, rest.json.id);
  },
  async price(old) {
    is("old order total", (await call("GET", `/orders/${old.id}`)).json.total, 900);
    is("prices", [(await product(1)).price, (await product(2)).price], [450, 300]);
    const a = await order(1, 3);
    is("new order", [a.status, a.json?.total], [201, 1350]);
    const p = await call("PATCH", "/products/1", { price: 500 });
    is("change", [p.status, p.json?.id, p.json?.price], [200, 1, 500]);
    is("free is allowed", (await call("PATCH", "/products/2", { price: 0 })).status, 200);
    for (const bad of [-1, 1.5, "5", null]) is(`price ${JSON.stringify(bad)}`, (await call("PATCH", "/products/1", { price: bad })).status, 400);
    is("unknown product", (await call("PATCH", "/products/99", { price: 1 })).status, 404);
    is("order keeps its total", (await call("GET", `/orders/${a.json.id}`)).json.total, 1350);
    is("old order keeps its total", (await call("GET", `/orders/${old.id}`)).json.total, 900);
    is("new price is used", (await order(1, 1)).json?.total, 500);
    await restart("restart");
    is("price after restart", [(await product(1)).price, (await product(2)).price], [500, 0]);
    is("total after restart", (await call("GET", `/orders/${a.json.id}`)).json.total, 1350);
  },
  async archive(old) {
    is("delete", (await call("DELETE", "/products/1")).status, 204);
    is("missing from the list", await product(1), undefined);
    is("other product stays", (await product(2))?.name, "Tea");
    is("cannot be ordered", (await order(1, 1)).status, 404);
    is("old order can be read", (await call("GET", `/orders/${old.id}`)).json?.quantity, 2);
    is("delete again", (await call("DELETE", "/products/1")).status, 404);
    is("delete unknown", (await call("DELETE", "/products/99")).status, 404);
    await restart("restart");
    is("still missing after restart", await product(1), undefined);
    is("still cannot be ordered", (await order(1, 1)).status, 404);
    is("old order after restart", (await call("GET", `/orders/${old.id}`)).json?.quantity, 2);
  },
};

try {
  await start(oldApp);
  const old = (await order(1, 2)).json;
  await restart("upgrade of an existing database");
  await tasks[task](old);
  // Behaviour that existed before must still work.
  if (task !== "archive" && task !== "retry") is("too large an order", (await order(1, 999)).status, 409);
  is("bad quantity", (await order(2, 0)).status, 400);
} catch (error) {
  failures.push(error.message);
}
await stop();
fs.rmSync(dir, { recursive: true, force: true });
console.log(JSON.stringify({ pass: !failures.length, failures }));
