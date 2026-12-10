import "server-only";

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedProducts } from "@/content/products";
import { defaultBanner } from "@/content/home";

const globalForDb = globalThis as unknown as { __perthPetalsDb?: DatabaseSync };

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      care TEXT NOT NULL DEFAULT '',
      price_cents INTEGER NOT NULL,
      compare_at_cents INTEGER,
      category TEXT NOT NULL,
      flower TEXT NOT NULL,
      occasions TEXT NOT NULL,
      images TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      sender_email TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
  `);
}

function seed(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
  if (Number(row.n) > 0) return;
  const insert = db.prepare(`
    INSERT INTO products (
      slug, name, summary, description, care, price_cents, compare_at_cents,
      category, flower, occasions, images, featured, active, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  const put = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  const now = new Date().toISOString();
  db.exec("BEGIN");
  try {
    for (const product of seedProducts) {
      insert.run(
        product.slug,
        product.name,
        product.summary,
        product.description,
        product.care,
        product.priceCents,
        product.compareAtCents,
        product.category,
        product.flower,
        JSON.stringify(product.occasions),
        JSON.stringify(product.images),
        product.featured ? 1 : 0,
        now,
      );
    }
    put.run("banner", JSON.stringify(defaultBanner()));
    put.run("order_seq", "1000");
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getDb() {
  if (!globalForDb.__perthPetalsDb) {
    const dir = path.join(process.cwd(), "data");
    fs.mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(path.join(dir, "shop.db"), { timeout: 3000 });
    db.exec("PRAGMA journal_mode = WAL;");
    migrate(db);
    seed(db);
    globalForDb.__perthPetalsDb = db;
  }
  return globalForDb.__perthPetalsDb;
}
