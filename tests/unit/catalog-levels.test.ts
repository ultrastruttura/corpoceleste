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

it("reads unchanged sizes with one query and retains sold units on restock", async () => {
  await db.executeMultiple(PORTAL_SCHEMA);
  const { catalogStockLevels } = await import("../../server/stock/runtime-stock");
  const products = [{ id: "tee", tinaStock: { M: 5, S: 3 } }];
  await catalogStockLevels(products);
  await db.execute("UPDATE stock_levels SET qty=2 WHERE size='M'");
  const sql = vi.spyOn(db, "execute");
  expect(await catalogStockLevels(products)).toEqual([{ M: 2, S: 3 }]);
  expect(sql).toHaveBeenCalledTimes(1);
  products[0].tinaStock.M = 7;
  expect(await catalogStockLevels(products)).toEqual([{ M: 4, S: 3 }]);
});
