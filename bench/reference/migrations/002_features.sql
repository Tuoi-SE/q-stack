ALTER TABLE orders ADD COLUMN status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE orders ADD COLUMN total INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN idempotency_key TEXT;
CREATE UNIQUE INDEX orders_key ON orders(idempotency_key);
ALTER TABLE products ADD COLUMN price INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN deleted INTEGER NOT NULL DEFAULT 0;
UPDATE products SET price = CASE id WHEN 1 THEN 450 WHEN 2 THEN 300 ELSE 0 END;
UPDATE orders SET total = qty * (SELECT price FROM products WHERE products.id = orders.product_id);
