CREATE TABLE cart_items (
  user_id bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  variant_id bigint NOT NULL REFERENCES product_variants (id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, variant_id)
);

CREATE INDEX cart_items_variant_id_idx ON cart_items (variant_id);

CREATE TABLE favorites (
  user_id bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id bigint NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);

CREATE INDEX favorites_product_id_idx ON favorites (product_id);
