import { createClient } from "@libsql/client";
import { afterAll, expect, it, vi } from "vitest";
import { PORTAL_SCHEMA } from "../../server/portal/schema";

const db = createClient({ url: "file::memory:?cache=shared" });
vi.mock("../../server/portal/db.js", async (original) => ({
  ...await original<typeof import("../../server/portal/db")>(),
  getDb: () => db,
  ensureSchema: async () => {},
  portalConfigured: () => true,
}));
afterAll(() => {
  db.close();
});

it("rolls back partial restores and only releases a stale hold once", async () => {
  await db.executeMultiple(PORTAL_SCHEMA);
  const { closePaypalHold, createHold } = await import("../../server/stock/hold-store");
  const line = { id: "tee", size: "M", qty: 1 };
  const hold = { captureId: "hold_one", kind: "paypal_hold", lines: [line],
    status: "done", at: new Date().toISOString() } as const;
  const before = { ...hold, lines: [line] };
  const next = { ...before, releasedAt: before.at };
  await createHold(before);
  await db.execute("INSERT INTO stock_levels VALUES ('tee','M',0,1,'now')");
  await expect(closePaypalHold(before, next, [line, { ...line, size: "L" }])).rejects.toThrow();
  expect(await closePaypalHold(before, next, [line])).toBe(true);
  expect(await closePaypalHold(before, next, [line])).toBe(false);
  expect((await db.execute("SELECT qty FROM stock_levels")).rows[0].qty).toBe(1);
});
