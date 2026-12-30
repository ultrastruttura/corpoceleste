import { expect, it, vi } from "vitest";
import handler from "../../api/account/orders";

const mocks = vi.hoisted(() => ({
  stock: vi.fn(async () => ({ ok: true })),
  sales: vi.fn(),
  order: { source: "bank", paid_at: "2026-01-01", external_id: "bank_1", lines: [] },
}));
vi.mock("../../server/portal/orders.js", () => ({
  getShopOrder: async () => mocks.order,
  markShopOrderPaid: async () => mocks.order,
  applyBankStockOnPaid: mocks.stock,
}));
vi.mock("../../server/portal/deals.js", () => ({ recordSalesFromOrder: mocks.sales }));
vi.mock("../../server/portal/http.js", () => ({
  cors: vi.fn(), requireUser: async () => true,
  readJson: async (req: { body: unknown }) => req.body,
  json: (_: unknown, status: number) => status,
}));

it("reports a failed artist sync and retries without touching inventory", async () => {
  const patch = (body: object) => handler({ method: "PATCH", query: {}, body } as never, {} as never);
  mocks.sales.mockRejectedValueOnce(new Error("offline"));
  expect(await patch({ id: "1", paid: true })).toBe(503);
  expect(await patch({ id: "1", syncSales: true })).toBe(200);
  expect(mocks.sales).toHaveBeenCalledTimes(2);
  expect(mocks.stock).toHaveBeenCalledTimes(1);
});
