import assert from "node:assert/strict";
import { test } from "node:test";
import { createOrder } from "../src/orders.ts";

const fakeDb = (stock: number) => {
  const writes: unknown[][] = [];
  const db = { prepare: () => ({ get: () => ({ stock }), run: (...values: unknown[]) => (writes.push(values), { lastInsertRowid: 1 }) }) } as any;
  return { db, writes };
};

test("creates an order and takes it out of stock", () => {
  const { db, writes } = fakeDb(10);
  assert.deepEqual(createOrder(db, { productId: 1, quantity: 2 }), { id: 1, productId: 1, quantity: 2 });
  assert.deepEqual(writes, [[2, 1], [1, 2]]);
});

test("refuses an order larger than the stock", () => {
  const { db, writes } = fakeDb(1);
  assert.throws(() => createOrder(db, { productId: 1, quantity: 2 }), /not enough stock/);
  assert.deepEqual(writes, []);
});
