CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number text GENERATED ALWAYS AS ('HD-' || (100000 + id)::text) STORED UNIQUE,
  user_id bigint NOT NULL REFERENCES users (id),
  idempotency_key uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
  ),
  customer_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  address text NOT NULL,
  comment text NOT NULL DEFAULT '',
  delivery_method text NOT NULL,
  payment_method text NOT NULL DEFAULT 'cash_on_delivery',
  subtotal bigint NOT NULL CHECK (subtotal >= 0),
  delivery_cost bigint NOT NULL CHECK (delivery_cost >= 0),
  total bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key),
  CHECK (total = subtotal + delivery_cost)
);

CREATE INDEX orders_user_id_idx ON orders (user_id, created_at DESC);
CREATE INDEX orders_status_idx ON orders (status, created_at DESC);

-- Names, prices and photos are copied: later catalog changes do not touch old orders.
CREATE TABLE order_items (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  variant_id bigint NOT NULL REFERENCES product_variants (id),
  product_name_ru text NOT NULL,
  product_name_ky text NOT NULL,
  color text NOT NULL,
  sku text NOT NULL,
  image_url text,
  unit_price bigint NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total bigint GENERATED ALWAYS AS (unit_price * quantity) STORED,
  UNIQUE (order_id, variant_id)
);

CREATE INDEX order_items_variant_id_idx ON order_items (variant_id);

CREATE TABLE order_status_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  changed_by bigint NOT NULL REFERENCES users (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX order_status_history_order_id_idx ON order_status_history (order_id);
CREATE INDEX order_status_history_changed_by_idx ON order_status_history (changed_by);
