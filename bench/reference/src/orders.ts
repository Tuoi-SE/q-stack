import type { Db } from "./db.ts";

export type NewOrder = { productId: number; quantity: number };

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function transaction<T>(db: Db, work: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function createOrder(db: Db, order: NewOrder, key: string | null = null) {
  if (!Number.isInteger(order?.quantity) || order.quantity < 1) throw new HttpError(400, "quantity must be a positive integer");
  return transaction(db, () => {
    if (key !== null) {
      const first = db.prepare("SELECT id, product_id AS productId, qty AS quantity FROM orders WHERE idempotency_key = ?").get(key);
      if (first) {
        if (first.productId !== order.productId || first.quantity !== order.quantity) throw new HttpError(422, "key was used for another order");
        return getOrder(db, Number(first.id));
      }
    }
    const product = db.prepare("SELECT stock, price FROM products WHERE id = ? AND deleted = 0").get(order.productId);
    if (!product) throw new HttpError(404, "product not found");
    if (Number(product.stock) < order.quantity) throw new HttpError(409, "not enough stock");
    db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(order.quantity, order.productId);
    const result = db
      .prepare("INSERT INTO orders (product_id, qty, total, idempotency_key) VALUES (?, ?, ?, ?)")
      .run(order.productId, order.quantity, Number(product.price) * order.quantity, key);
    return getOrder(db, Number(result.lastInsertRowid));
  });
}

export function cancelOrder(db: Db, id: number) {
  return transaction(db, () => {
    const order = getOrder(db, id);
    if (!order) throw new HttpError(404, "not found");
    if (order.status === "cancelled") throw new HttpError(409, "already cancelled");
    db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(id);
    db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(order.quantity as number, order.productId as number);
    return getOrder(db, id);
  });
}

export function getOrder(db: Db, id: number) {
  return db.prepare("SELECT id, product_id AS productId, qty AS quantity, status, total FROM orders WHERE id = ?").get(id);
}
