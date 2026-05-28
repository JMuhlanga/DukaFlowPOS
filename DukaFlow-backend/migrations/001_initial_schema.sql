PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  username       TEXT    NOT NULL UNIQUE,
  password_hash  TEXT    NOT NULL,
  role           TEXT    NOT NULL DEFAULT 'user',
  token          TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT    NOT NULL,
  sku              TEXT    UNIQUE,
  price            REAL    NOT NULL,
  stock_quantity   INTEGER NOT NULL DEFAULT 0,
  min_stock_level  INTEGER NOT NULL DEFAULT 5,
  category         TEXT,
  color            TEXT,
  image_url        TEXT
);

CREATE TABLE IF NOT EXISTS sales (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER,
  total_amount    REAL    NOT NULL,
  payment_method  TEXT,
  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  token           TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS sale_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id     INTEGER,
  product_id  INTEGER,
  quantity    INTEGER NOT NULL,
  unit_price  REAL    NOT NULL,
  FOREIGN KEY (sale_id)    REFERENCES sales(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS app_settings (
  id                          INTEGER PRIMARY KEY,
  store_name                  TEXT    NOT NULL,
  store_address               TEXT    NOT NULL,
  phone_number                TEXT    NOT NULL,
  print_receipt_automatically INTEGER NOT NULL DEFAULT 1,
  sound_notifications         INTEGER NOT NULL DEFAULT 1,
  low_stock_alerts            INTEGER NOT NULL DEFAULT 1,
  dark_mode                   INTEGER NOT NULL DEFAULT 0,
  tax_rate                    REAL    NOT NULL DEFAULT 16.00,
  currency                    TEXT    NOT NULL DEFAULT 'KES',
  updated_at                  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Default store settings (row id=1 is the singleton)
INSERT OR IGNORE INTO app_settings
  (id, store_name, store_address, phone_number, tax_rate, currency)
VALUES
  (1, 'DukaFlow Shop', 'Nairobi', '0113771641', 16.00, 'KES');
