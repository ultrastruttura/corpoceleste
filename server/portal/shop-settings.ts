/** Owner shop settings stored in portal_meta. */

import { ensureSchema, getDb, portalConfigured } from "./db.js";

export const SHIPPING_SURCHARGE_KEY = "shipping_surcharge_eur";
export const SHIPPING_SURCHARGE_MAX = 50;

/** Empty / missing → 0. Rejects negatives, NaN, and amounts over the cap. */
export function parseShippingSurcharge(raw: unknown): number | null {
  if (raw == null || raw === "") return 0;
  const n = typeof raw === "number" ? raw : Number(String(raw).trim().replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > SHIPPING_SURCHARGE_MAX) return null;
  return Math.round(n * 100) / 100;
}

export async function readShippingSurchargeEur(): Promise<number> {
  if (!portalConfigured()) return 0;
  await ensureSchema();
  const row = await getDb().execute({
    sql: `SELECT value FROM portal_meta WHERE key = ?`,
    args: [SHIPPING_SURCHARGE_KEY],
  });
  const parsed = parseShippingSurcharge(row.rows[0]?.value);
  return parsed ?? 0;
}

export async function writeShippingSurchargeEur(raw: unknown): Promise<number> {
  const parsed = parseShippingSurcharge(raw);
  if (parsed == null) {
    throw new Error(`Sovrapprezzo non valido (0–${SHIPPING_SURCHARGE_MAX} €)`);
  }
  if (!portalConfigured()) {
    throw new Error("Database portale non configurato");
  }
  await ensureSchema();
  await getDb().execute({
    sql: `INSERT INTO portal_meta (key, value) VALUES (?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [SHIPPING_SURCHARGE_KEY, parsed.toFixed(2)],
  });
  return parsed;
}
