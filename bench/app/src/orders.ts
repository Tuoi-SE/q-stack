import type { Db } from "./db.ts";

export type NewOrder = { productId: number; quantity: number };

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function createOrder(db: Db, order: NewOrder) {
  if (!Number.isInteger(order?.quantity) || order.quantity < 1) throw new HttpError(400, "quantity must be a positive integer");
  const product = db.prepare("SELECT stock FROM products WHERE id = ?").get(order.productId);
  if (!product) throw new HttpError(404, "product not found");
  if (Number(product.stock) < order.quantity) throw new HttpError(409, "not enough stock");
  db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(order.quantity, order.productId);
  const result = db.prepare("INSERT INTO orders (product_id, qty) VALUES (?, ?)").run(order.productId, order.quantity);
  return { id: Number(result.lastInsertRowid), productId: order.productId, quantity: order.quantity };
}

export function getOrder(db: Db, id: number) {
  return db.prepare("SELECT id, product_id AS productId, qty AS quantity FROM orders WHERE id = ?").get(id);
}
