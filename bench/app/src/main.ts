import http from "node:http";
import { openDb } from "./db.ts";
import { createOrder, getOrder, HttpError } from "./orders.ts";

const db = openDb(process.env.DB_FILE ?? "data/shop.db");

const server = http.createServer(async (req, res) => {
  const send = (status: number, body: unknown) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "GET" && url.pathname === "/products") return send(200, db.prepare("SELECT * FROM products").all());
    if (req.method === "POST" && url.pathname === "/orders") {
      let body = "";
      for await (const chunk of req) body += chunk;
      return send(201, createOrder(db, JSON.parse(body)));
    }
    const match = url.pathname.match(/^\/orders\/(\d+)$/);
    if (req.method === "GET" && match) {
      const order = getOrder(db, Number(match[1]));
      return order ? send(200, order) : send(404, { error: "not found" });
    }
    send(404, { error: "not found" });
  } catch (error) {
    if (error instanceof HttpError) return send(error.status, { error: error.message });
    console.error(error);
    send(500, { error: "internal error" });
  }
});

server.listen(Number(process.env.PORT ?? 3000), () => console.log("listening", server.address()));
