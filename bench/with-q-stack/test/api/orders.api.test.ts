import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

// Starts the app as `npm start` does, on a free port, with a throwaway SQLite file.
test("an order that was created can be read back", { timeout: 30_000 }, async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shop-api-test-"));
  const app = spawn(process.execPath, ["src/main.ts"], {
    env: { ...process.env, PORT: "0", DB_FILE: path.join(dir, "test.db") },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  app.stderr.on("data", (chunk) => (log += chunk));
  t.after(() => {
    app.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const port = await new Promise<string>((resolve, reject) => {
    app.stdout.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/port: (\d+)/);
      if (match) resolve(match[1]);
    });
    app.on("exit", () => reject(new Error(`app exited before listening:\n${log}`)));
  });
  const base = `http://127.0.0.1:${port}`;

  const created = await fetch(`${base}/orders`, { method: "POST", body: JSON.stringify({ productId: 1, quantity: 2 }) });
  assert.equal(created.status, 201, `POST /orders failed:\n${log}`);
  const order = (await created.json()) as { id: number };

  const read = await fetch(`${base}/orders/${order.id}`);
  assert.equal(read.status, 200, `GET /orders/${order.id} failed:\n${log}`);
  assert.deepEqual(await read.json(), { id: order.id, productId: 1, quantity: 2 });
});
