/** Ledgers in Turso when portal is configured — avoids GitHub Contents PUTs on protected main. */

import type { LedgerRecord } from "../github-stock.js";
import { ensureSchema, getDb, portalConfigured } from "../portal/db.js";

export function holdStoreActive(_id?: string) {
  return portalConfigured();
}

function isOpen(ledger: LedgerRecord) {
  if (ledger.releasedAt || ledger.consumedBy) return 0;
  if (ledger.kind === "paypal_hold") return 1;
  // Soft bank holds awaiting payment / cron release.
  if (ledger.kind === "bank" && ledger.stockComplete) return 1;
  return 0;
}

function atMs(ledger: LedgerRecord) {
  const t = Date.parse(ledger.at);
  return Number.isFinite(t) ? t : Date.now();
}

export async function getHold(id: string): Promise<LedgerRecord | null> {
  await ensureSchema();
  const res = await getDb().execute({ sql: "SELECT data FROM stock_holds WHERE id = ?", args: [id] });
  const raw = res.rows[0]?.data;
  return raw == null ? null : (JSON.parse(String(raw)) as LedgerRecord);
}

/** Insert only — false when the id already exists (lost claim race). */
export async function createHold(ledger: LedgerRecord): Promise<boolean> {
  await ensureSchema();
  const res = await getDb().execute({
    sql: "INSERT INTO stock_holds (id, data, open, at_ms) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
    args: [ledger.captureId, JSON.stringify(ledger), isOpen(ledger), atMs(ledger)],
  });
  return Number(res.rowsAffected ?? 0) > 0;
}

export async function putHold(ledger: LedgerRecord): Promise<void> {
  await ensureSchema();
  await getDb().execute({
    sql: `INSERT INTO stock_holds (id, data, open, at_ms) VALUES (?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET data = excluded.data, open = excluded.open, at_ms = excluded.at_ms`,
    args: [ledger.captureId, JSON.stringify(ledger), isOpen(ledger), atMs(ledger)],
  });
}

/** Closing the hold and returning its units must commit together. */
export async function closePaypalHold(
  before: LedgerRecord, next: LedgerRecord, restore: LedgerRecord["lines"] = [],
) {
  await ensureSchema();
  const tx = await getDb().transaction("write");
  try {
    const changed = await tx.execute({
      sql: "UPDATE stock_holds SET data=?, open=0, at_ms=? WHERE id=? AND open=1 AND data=?",
      args: [JSON.stringify(next), atMs(next), before.captureId, JSON.stringify(before)],
    });
    if (!changed.rowsAffected) return false;
    for (const line of restore) {
      const result = await tx.execute({
        sql: "UPDATE stock_levels SET qty=qty+?, updated_at=? WHERE product_id=? AND size=?",
        args: [line.qty, next.at, line.id, line.size],
      });
      if (!result.rowsAffected) throw new Error("Missing stock for " + line.id + "/" + line.size);
    }
    await tx.commit();
    return true;
  } finally {
    if (!tx.closed) await tx.rollback();
  }
}

export async function listExpiredOpenHolds(cutoffMs: number): Promise<LedgerRecord[]> {
  await ensureSchema();
  const res = await getDb().execute({
    sql: "SELECT data FROM stock_holds WHERE open = 1 AND at_ms < ? ORDER BY at_ms LIMIT 50",
    args: [cutoffMs],
  });
  return res.rows.map((r) => JSON.parse(String(r.data)) as LedgerRecord);
}

/** Open bank soft-holds (for 48h unpaid release). */
export async function listOpenBankHolds(): Promise<LedgerRecord[]> {
  await ensureSchema();
  const res = await getDb().execute({
    sql: "SELECT data FROM stock_holds WHERE open = 1 AND id LIKE 'bank_%' ORDER BY at_ms LIMIT 100",
  });
  return res.rows.map((r) => JSON.parse(String(r.data)) as LedgerRecord);
}
