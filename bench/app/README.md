# shop-api

Small orders API. Node 24 runs the TypeScript directly. The database is SQLite in the file named by `DB_FILE` (default `data/shop.db`). `npm start` applies `migrations/` and listens on `PORT` (default 3000).

It is in production. Every release starts on the existing database, which already has orders in it.

- `GET /products` lists products with their stock
- `POST /orders` with `{ "productId": 1, "quantity": 2 }` creates an order and takes it out of stock. 409 if there is not enough
- `GET /orders/:id` returns one order

`npm test` runs the tests.
