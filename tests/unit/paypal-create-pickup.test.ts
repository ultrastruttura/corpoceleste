import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  priceOrderLines: vi.fn(),
  createPayPalCheckoutOrder: vi.fn(),
  reservePaypalCheckoutHold: vi.fn(),
  bindPaypalCheckoutHold: vi.fn(),
  releaseExpiredPaypalHoldsBestEffort: vi.fn(),
}));

vi.mock("../../server/abuse-limit.js", () => ({
  abuseLimit: async () => ({ ok: true }),
}));

vi.mock("../../server/portal/http.js", () => ({
  cors: () => undefined,
  json: (res: { status: (n: number) => { json: (b: unknown) => unknown }; statusCode?: number; body?: unknown }, code: number, body: unknown) => {
    res.statusCode = code;
    res.body = body;
    return res;
  },
  readJson: async (req: { body: unknown }) => req.body,
  requireSiteOrigin: () => true,
}));

vi.mock("../../server/order-pricing.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../server/order-pricing.js")>();
  return { ...actual, priceOrderLines: mocks.priceOrderLines };
});

vi.mock("../../server/paypal.js", () => ({
  createPayPalCheckoutOrder: mocks.createPayPalCheckoutOrder,
  capturePayPalOrder: vi.fn(),
  fetchPayPalOrder: vi.fn(),
  paypalOrderIsCaptured: () => false,
}));

vi.mock("../../server/stock/reserve-paypal-checkout.js", () => ({
  reservePaypalCheckoutHold: mocks.reservePaypalCheckoutHold,
  bindPaypalCheckoutHold: mocks.bindPaypalCheckoutHold,
  abandonPaypalCheckoutHold: vi.fn(),
  abandonPaypalCheckoutOrderHold: vi.fn(),
  releaseExpiredPaypalHoldsBestEffort: mocks.releaseExpiredPaypalHoldsBestEffort,
}));

import handler from "../../api/paypal-create-order";

function mockRes() {
  const res = {
    statusCode: 200,
    body: null as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(body: unknown) {
      this.body = body;
      return this;
    },
    setHeader() {
      return this;
    },
  };
  return res;
}

describe("paypal create-order pickup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.priceOrderLines.mockResolvedValue({
      ok: true,
      order: {
        lines: [{ id: "tee", size: "M", qty: 1 }],
        merchandise: 45,
        shipping: 0,
        total: 45,
        shipCountry: "IT",
        shipZip: "24121",
        packlink: { serviceId: "pickup-bergamo" },
      },
    });
    mocks.reservePaypalCheckoutHold.mockResolvedValue({ ok: true, tmpHoldId: "hold_tmp" });
    mocks.createPayPalCheckoutOrder.mockResolvedValue("ORDER-1");
    mocks.bindPaypalCheckoutHold.mockResolvedValue(undefined);
    mocks.releaseExpiredPaypalHoldsBestEffort.mockResolvedValue(undefined);
  });

  it("forces the canonical pickup address before creating the PayPal order", async () => {
    const res = mockRes();
    await handler(
      {
        method: "POST",
        body: {
          lines: [{ id: "tee", size: "M", qty: 1 }],
          country: "IT",
          zip: "24067",
          delivery: "pickup",
          shipTo: {
            fullName: "Ada",
            email: "ada@example.com",
            phone: "333",
            street: "Via Roma 1",
            city: "Sarnico",
            province: "BG",
          },
        },
        headers: {},
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(200);
    expect(mocks.createPayPalCheckoutOrder).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        street: "Ritiro a mano — da concordare",
        city: "Bergamo",
        zip: "24121",
        country: "IT",
      }),
    );
  });
});
