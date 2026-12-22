CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE categories (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  parent_id bigint REFERENCES categories (id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name_ru text NOT NULL,
  name_ky text NOT NULL,
  description_ru text NOT NULL DEFAULT '',
  description_ky text NOT NULL DEFAULT '',
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  CHECK (parent_id <> id)
);

CREATE INDEX categories_parent_id_idx ON categories (parent_id);

CREATE TABLE products (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id bigint NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name_ru text NOT NULL,
  name_ky text NOT NULL,
  description_ru text NOT NULL DEFAULT '',
  description_ky text NOT NULL DEFAULT '',
  material text NOT NULL,
  width_cm integer CHECK (width_cm > 0),
  height_cm integer CHECK (height_cm > 0),
  depth_cm integer CHECK (depth_cm > 0),
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  search_text text NOT NULL GENERATED ALWAYS AS (
    name_ru || ' ' || name_ky || ' ' || description_ru || ' ' || description_ky
  ) STORED
);

CREATE INDEX products_category_id_idx ON products (category_id);
CREATE INDEX products_created_at_idx ON products (created_at DESC);
CREATE INDEX products_search_idx ON products USING gin (search_text gin_trgm_ops);

CREATE TABLE product_variants (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id bigint NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  sku text NOT NULL UNIQUE,
  color text NOT NULL,
  price bigint NOT NULL CHECK (price >= 0),
  compare_at_price bigint CHECK (compare_at_price > price),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_active boolean NOT NULL DEFAULT true
);

CREATE INDEX product_variants_product_id_idx ON product_variants (product_id);
CREATE INDEX product_variants_price_idx ON product_variants (price);

CREATE TABLE product_images (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id bigint NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  variant_id bigint REFERENCES product_variants (id) ON DELETE SET NULL,
  image_url text NOT NULL,
  alt_text text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);

CREATE INDEX product_images_product_id_idx ON product_images (product_id, sort_order);
CREATE INDEX product_images_variant_id_idx ON product_images (variant_id);
