import "server-only";

import { defaultBanner } from "@/content/home";
import { getDb } from "@/lib/db";
import type { Banner } from "@/lib/types";

export function getBanner(): Banner {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get("banner") as
    | { value: string }
    | undefined;
  if (!row) return defaultBanner();
  try {
    const parsed = JSON.parse(row.value) as Partial<Banner>;
    return { ...defaultBanner(), ...parsed };
  } catch {
    return defaultBanner();
  }
}

export function saveBanner(banner: Banner) {
  getDb()
    .prepare(
      `INSERT INTO settings (key, value) VALUES ('banner', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    )
    .run(JSON.stringify(banner));
}

export function nextOrderNumber() {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db.prepare("SELECT value FROM settings WHERE key = 'order_seq'").get() as
      | { value: string }
      | undefined;
    const next = Number(row?.value || 1000) + 1;
    db.prepare(
      `INSERT INTO settings (key, value) VALUES ('order_seq', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ).run(String(next));
    db.exec("COMMIT");
    return `PP-${next}`;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
