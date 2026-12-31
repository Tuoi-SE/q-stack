import http from "node:http";
import { openDb } from "./db.ts";
import { cancelOrder, createOrder, getOrder, HttpError } from "./orders.ts";

const db = openDb(process.env.DB_FILE ?? "data/shop.db");
const products = "SELECT id, name, stock, price FROM products WHERE deleted = 0";

async function readJson(req: http.IncomingMessage) {
  let body = "";
  for await (const chunk of req) body += chunk;
  try {
    return JSON.parse(body);
  } catch {
    throw new HttpError(400, "body must be JSON");
  }
}

async function handle(req: http.IncomingMessage): Promise<[number, unknown?]> {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const [, resource, id, action] = pathname.match(/^\/(products|orders)(?:\/(\d+)(?:\/(cancel))?)?$/) ?? [];
  const route = `${req.method} ${resource}${id ? "/id" : ""}${action ? "/cancel" : ""}`;
  switch (route) {
    case "GET products":
      return [200, db.prepare(products).all()];
    case "PATCH products/id": {
      const price = (await readJson(req))?.price;
      if (!Number.isInteger(price) || price < 0) throw new HttpError(400, "price must be a non-negative integer");
      if (!db.prepare("UPDATE products SET price = ? WHERE id = ? AND deleted = 0").run(price, Number(id)).changes) break;
      return [200, db.prepare(`${products} AND id = ?`).get(Number(id))];
    }
    case "DELETE products/id":
      if (!db.prepare("UPDATE products SET deleted = 1 WHERE id = ? AND deleted = 0").run(Number(id)).changes) break;
      return [204];
    case "POST orders":
      return [201, createOrder(db, await readJson(req), (req.headers["idempotency-key"] as string) ?? null)];
    case "POST orders/id/cancel":
      return [200, cancelOrder(db, Number(id))];
    case "GET orders/id": {
      const order = getOrder(db, Number(id));
      if (order) return [200, order];
    }
  }
  throw new HttpError(404, "not found");
}

const server = http.createServer(async (req, res) => {
  const send = (status: number, body?: unknown) => res.writeHead(status, { "content-type": "application/json" }).end(body && JSON.stringify(body));
  try {
    send(...(await handle(req)));
  } catch (error) {
    if (error instanceof HttpError) return send(error.status, { error: error.message });
    console.error(error);
    send(500, { error: "internal error" });
  }
});

server.listen(Number(process.env.PORT ?? 3000), () => console.log("listening", server.address()));
