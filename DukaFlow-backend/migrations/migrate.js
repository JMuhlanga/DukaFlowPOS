const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/dukaflow.db');
const SCHEMA_FILE = path.join(__dirname, '001_initial_schema.sql');

// Ensure the data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// Run schema migration
const sql = fs.readFileSync(SCHEMA_FILE, 'utf8');
db.exec(sql);
console.log('Schema migration applied.');

// Seed default admin user
const existing = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!existing) {
  const passwordHash = bcrypt.hashSync('pass1234', 10);
  db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)').run('admin', passwordHash, 'admin');
  console.log('Admin user created  username=admin  password=pass1234');
} else {
  console.log('Admin user already exists, skipping seed.');
}

// Add image_url column to products if it doesn't exist (safe for existing DBs)
const hasImageUrl = db.prepare("PRAGMA table_info(products)").all().some(col => col.name === 'image_url');
if (!hasImageUrl) {
  db.exec("ALTER TABLE products ADD COLUMN image_url TEXT");
  console.log("Added image_url column to products.");
}

// Seed products
const products = [
  { name: 'Premium Coffee Beans 1kg', sku: 'COF-001', price: 850.00, stock_quantity: 50,  min_stock_level: 10, category: 'Drinks'    },
  { name: 'Bottled Water 500ml',       sku: 'DRK-001', price:  50.00, stock_quantity: 200, min_stock_level: 30, category: 'Drinks'    },
  { name: 'Chocolate Bar',             sku: 'SNK-001', price: 120.00, stock_quantity: 120, min_stock_level: 20, category: 'Snacks'    },
  { name: 'Green Tea Bags (50)',        sku: 'DRK-002', price: 399.00, stock_quantity: 8,   min_stock_level: 10, category: 'Drinks'    },
  { name: 'Sugar 1kg',                 sku: 'GRY-001', price: 210.00, stock_quantity: 5,   min_stock_level: 10, category: 'Groceries' },
  { name: 'Cooking Oil 2L',            sku: 'GRY-002', price: 550.00, stock_quantity: 3,   min_stock_level: 5,  category: 'Groceries' },
  { name: 'Whole Wheat Bread',         sku: 'FD-001',  price: 180.00, stock_quantity: 15,  min_stock_level: 5,  category: 'Bakery'    },
  { name: 'Fresh Milk 1L',             sku: 'DRY-001', price: 110.00, stock_quantity: 30,  min_stock_level: 10, category: 'Dairy'     },
  { name: 'Maize Flour 2kg',           sku: 'GRY-003', price: 270.00, stock_quantity: 40,  min_stock_level: 10, category: 'Groceries' },
  { name: 'Beef Sausages (6 pack)',     sku: 'MT-001',  price: 320.00, stock_quantity: 20,  min_stock_level: 5,  category: 'Meat'      },
  { name: 'Eggs (tray of 30)',          sku: 'DRY-002', price: 480.00, stock_quantity: 25,  min_stock_level: 5,  category: 'Dairy'     },
  { name: 'Tomato Sauce 500g',          sku: 'SNK-002', price:  95.00, stock_quantity: 60,  min_stock_level: 10, category: 'Condiments'},
  { name: 'Instant Noodles (5 pack)',   sku: 'FD-002',  price: 150.00, stock_quantity: 80,  min_stock_level: 15, category: 'Snacks'    },
  { name: 'Orange Juice 1L',            sku: 'DRK-003', price: 280.00, stock_quantity: 18,  min_stock_level: 8,  category: 'Drinks'    },
  { name: 'Laundry Soap Bar',           sku: 'HH-001',  price:  75.00, stock_quantity: 100, min_stock_level: 20, category: 'Household' },
];

const insertProduct = db.prepare(
  'INSERT OR IGNORE INTO products (name, sku, price, stock_quantity, min_stock_level, category) VALUES (?, ?, ?, ?, ?, ?)'
);

let seeded = 0;
for (const p of products) {
  const result = insertProduct.run(p.name, p.sku, p.price, p.stock_quantity, p.min_stock_level, p.category);
  if (result.changes > 0) seeded++;
}
console.log(`Products seeded: ${seeded} inserted, ${products.length - seeded} already existed.`);

db.close();
console.log('Migration complete.');
