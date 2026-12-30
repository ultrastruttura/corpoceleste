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

it("settles the same sales only once", async () => {
  await db.executeMultiple(PORTAL_SCHEMA);
  await db.execute("INSERT INTO users(id,email,role) VALUES ('a','a@example.test','artist')");
  await db.execute("INSERT INTO deals(id,user_id,product_id,unit_price) VALUES ('d','a','tee',40)");
  const { payArtistForDeal, recordSale } = await import("../../server/portal/deals");
  await recordSale({ deal_id: "d", qty: 1, source: "manual", unit_price: 40 });
  expect((await payArtistForDeal("d"))?.amount).toBeGreaterThan(0);
  expect((await payArtistForDeal("d"))?.amount).toBe(0);
  expect((await db.execute("SELECT id FROM settlements")).rows).toHaveLength(1);
});
