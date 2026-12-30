import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  portalConfigured: vi.fn(() => false),
  sales: vi.fn(),
  save: vi.fn(),
  verifyPayPalWebhook: vi.fn(),
  fetchPayPalOrder: vi.fn(),
  linesFromOrder: vi.fn(),
  getLedger: vi.fn(),
  claimOrResumeLedger: vi.fn(),
  writeLedger: vi.fn(),
  applyStockDecrementCheckpointed: vi.fn(),
  priceOrderLines: vi.fn(),
  notifyOrder: vi.fn(),
  createIncomingOrder: vi.fn(),
  alertMail: vi.fn(),
  consumePaypalHold: vi.fn(async (): Promise<Record<string, unknown> | null> => null),
  restoreConsumedPaypalHold: vi.fn(async () => undefined),
}));

vi.mock("../../server/paypal.js", () => ({
  paypalWebhookConfigured: () => true,
  verifyPayPalWebhook: mocks.verifyPayPalWebhook,
  fetchPayPalOrder: mocks.fetchPayPalOrder,
  linesFromOrder: mocks.linesFromOrder,
  orderEmailBits: () => ({ labels: ["Tee · ×1 · 45€"], total: "51.50 EUR" }),
  shipContactFromInvoiceId: () => ({ email: "buyer@example.com", phone: "+390000" }),
}));

vi.mock("../../server/github-stock.js", () => ({
  getLedger: mocks.getLedger,
  claimOrResumeLedger: mocks.claimOrResumeLedger,
  writeLedger: mocks.writeLedger,
  applyStockDecrementCheckpointed: mocks.applyStockDecrementCheckpointed,
  LedgerBusyError: class LedgerBusyError extends Error {},
  StockPartialError: class StockPartialError extends Error {
    appliedNotes: string[];
    constructor(message: string, appliedNotes: string[]) {
      super(message);
      this.appliedNotes = appliedNotes;
    }
  },
  consumePaypalHold: mocks.consumePaypalHold,
  restoreConsumedPaypalHold: mocks.restoreConsumedPaypalHold,
}));

vi.mock("../../server/order-pricing.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../server/order-pricing.js")>();
  return {
    ...actual,
    priceOrderLines: mocks.priceOrderLines,
  };
});

vi.mock("../../server/notify-shop.js", () => ({
  notifyOrder: mocks.notifyOrder,
}));

vi.mock("../../server/customer-mail.js", () => ({
  customerOrderText: () => "order",
  localeForCountry: () => "it",
}));

vi.mock("../../server/shop-identity.js", () => ({
  loadShopIdentity: async () => ({
    email: "info@corpoceleste.eu",
    legalName: "Corpoceleste",
  }),
}));

vi.mock("../../server/stock-patch.js", () => ({
  formatCustomerOrderLines: () => "lines",
  formatShopOrderEmail: () => "shop mail",
}));

vi.mock("../../server/sendcloud.js", () => ({
  sendcloudConfigured: () => false,
  createIncomingOrder: mocks.createIncomingOrder,
  normalizeZip: (z: string) => z,
  packagesForQty: () => [],
  personFromFullName: (n: string) => ({ name: n }),
}));

vi.mock("../../server/mail.js", () => ({
  sendMail: mocks.alertMail,
  mailConfigured: () => false,
}));

vi.mock("../../server/portal/db.js", () => ({
  portalConfigured: mocks.portalConfigured,
}));

import handler from "../../api/paypal-webhook";

vi.mock("../../server/portal/deals.js", () => ({ recordSalesFromOrder: mocks.sales }));
vi.mock("../../server/portal/orders.js", () => ({ upsertShopOrder: mocks.save }));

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
    end() {
      return this;
    },
  };
  return res;
}

function req(body: unknown, headers: Record<string, string> = {}) {
  return {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers,
  };
}

const captureEvent = {
  event_type: "PAYMENT.CAPTURE.COMPLETED",
  resource: {
    id: "CAP-1",
    amount: { value: "51.50", currency_code: "EUR" },
    supplementary_data: { related_ids: { order_id: "ORDER-1" } },
  },
};

const paypalOrder = {
  id: "ORDER-1",
  purchase_units: [
    {
      amount: { value: "51.50", currency_code: "EUR" },
      shipping: {
        name: { full_name: "Ada" },
        address: {
          address_line_1: "Via Roma 1",
          admin_area_2: "Sarnico",
          postal_code: "24067",
          country_code: "IT",
        },
      },
    },
  ],
};

describe("paypal-webhook handler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.verifyPayPalWebhook.mockResolvedValue(true);
    mocks.consumePaypalHold.mockResolvedValue(null);
    mocks.getLedger.mockResolvedValue(null);
    mocks.linesFromOrder.mockReturnValue([{ id: "tee", size: "M", qty: 1 }]);
    mocks.fetchPayPalOrder.mockResolvedValue(paypalOrder);
    mocks.priceOrderLines.mockResolvedValue({
      ok: true,
      order: {
        lines: [{ id: "tee", size: "M", qty: 1, title: "Tee", unitPrice: 45, lineTotal: 45 }],
        merchandise: 45,
        shipping: 6.5,
        total: 51.5,
        shipZone: "it",
        shipCountry: "IT",
        shipZip: "24067",
        packlink: {
          serviceId: "poste:std",
          price: 6.5,
          currency: "EUR",
          carrier: "Poste",
          serviceName: "Standard",
        },
      },
    });
    mocks.claimOrResumeLedger.mockResolvedValue({
      action: "process",
      ledger: {
        captureId: "CAP-1",
        lines: [{ id: "tee", size: "M", qty: 1 }],
        status: "processing",
        at: new Date().toISOString(),
      },
    });
    mocks.applyStockDecrementCheckpointed.mockImplementation(async (ledger: { captureId: string }) => ({
      ...ledger,
      stockComplete: true,
      stockAppliedKeys: ["tee:M:1"],
      stockNotes: ["tee M ok"],
      status: "processing",
    }));
    mocks.writeLedger.mockResolvedValue(undefined);
    mocks.notifyOrder.mockResolvedValue(true);
  });

  it("resumes portal failures without a second email or stock decrement", async () => {
    mocks.portalConfigured.mockReturnValueOnce(true).mockReturnValueOnce(true);
    mocks.sales.mockResolvedValue([]);
    mocks.save.mockRejectedValueOnce(new Error("offline"));
    const first = mockRes();
    await handler(req(captureEvent) as never, first as never);
    expect(first.statusCode).toBe(500);
    const ledger = mocks.writeLedger.mock.calls.at(-1)?.[0];
    expect(ledger).toMatchObject({ status: "pending", emailed: true, stockComplete: true });
    mocks.claimOrResumeLedger.mockResolvedValue({ action: "process", ledger });
    const retry = mockRes();
    await handler(req(captureEvent) as never, retry as never);
    expect(retry.statusCode).toBe(200);
    expect(mocks.notifyOrder).toHaveBeenCalledTimes(1);
    expect(mocks.applyStockDecrementCheckpointed).toHaveBeenCalledTimes(1);
    expect(mocks.save).toHaveBeenCalledTimes(2);
    expect(mocks.sales.mock.calls[0][0].lines).toEqual([
      { id: "tee", size: "M", qty: 1, unit_price: 45 },
    ]);
  });

  it("rejects invalid webhook signature", async () => {
    mocks.verifyPayPalWebhook.mockResolvedValue(false);
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ error: "Invalid signature" });
    expect(mocks.priceOrderLines).not.toHaveBeenCalled();
    expect(mocks.notifyOrder).not.toHaveBeenCalled();
  });

  it("rejects underpay without fulfilling stock or mail", async () => {
    mocks.priceOrderLines.mockResolvedValue({
      ok: true,
      order: {
        lines: [],
        merchandise: 45,
        shipping: 6.5,
        total: 51.5,
        shipZone: "it",
        shipCountry: "IT",
        shipZip: "24067",
        packlink: {
          serviceId: "poste:std",
          price: 6.5,
          currency: "EUR",
          carrier: "Poste",
          serviceName: "Standard",
        },
      },
    });
    const under = {
      ...captureEvent,
      resource: {
        ...captureEvent.resource,
        amount: { value: "10.00", currency_code: "EUR" },
      },
    };
    const res = mockRes();
    await handler(req(under) as never, res as never);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ok: true, rejected: "underpay" });
    expect(mocks.applyStockDecrementCheckpointed).not.toHaveBeenCalled();
    expect(mocks.notifyOrder).not.toHaveBeenCalled();
    expect(mocks.createIncomingOrder).not.toHaveBeenCalled();
  });

  it("accepts a capture that matches the PayPal order even if the live price rose", async () => {
    mocks.priceOrderLines.mockResolvedValue({
      ok: true,
      order: {
        lines: [{ id: "tee", size: "M", qty: 1, title: "Tee", unitPrice: 45, lineTotal: 45 }],
        merchandise: 45,
        shipping: 8.5,
        total: 53.5,
        shipZone: "it",
        shipCountry: "IT",
        shipZip: "24067",
        packlink: {
          serviceId: "poste:std",
          price: 8.5,
          currency: "EUR",
          carrier: "Poste",
          serviceName: "Standard",
        },
      },
    });
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.body).toMatchObject({ ok: true });
    expect(res.body).not.toMatchObject({ rejected: "underpay" });
    expect(mocks.notifyOrder).toHaveBeenCalled();
    expect(mocks.restoreConsumedPaypalHold).not.toHaveBeenCalled();
  });

  it("fulfills a paid capture when the live quote fails, and keeps the hold", async () => {
    const hold = {
      captureId: "hold_ORDER-1",
      kind: "paypal_hold",
      status: "done",
      at: new Date().toISOString(),
      lines: [{ id: "tee", size: "M", qty: 1 }],
      stockComplete: true,
      consumedBy: "CAP-1",
      expectedTotal: "51.50",
    };
    mocks.consumePaypalHold.mockResolvedValue(hold);
    mocks.priceOrderLines.mockResolvedValue({
      ok: false,
      error: "Shipping quote failed: surcharge unavailable",
    });
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true });
    expect(mocks.notifyOrder).toHaveBeenCalled();
    expect(mocks.restoreConsumedPaypalHold).not.toHaveBeenCalled();
  });

  it("restores a consumed hold when the capture is rejected", async () => {
    const hold = {
      captureId: "hold_ORDER-1",
      kind: "paypal_hold",
      status: "done",
      at: new Date().toISOString(),
      lines: [{ id: "tee", size: "M", qty: 1 }],
      stockComplete: true,
      consumedBy: "CAP-1",
      expectedTotal: "51.50",
    };
    mocks.consumePaypalHold.mockResolvedValue(hold);
    const under = {
      ...captureEvent,
      resource: {
        ...captureEvent.resource,
        amount: { value: "10.00", currency_code: "EUR" },
      },
    };
    const res = mockRes();
    await handler(req(under) as never, res as never);
    expect(res.body).toEqual({ ok: true, rejected: "underpay" });
    expect(mocks.restoreConsumedPaypalHold).toHaveBeenCalledWith(hold, "CAP-1");
    expect(mocks.notifyOrder).not.toHaveBeenCalled();
  });

  it("short-circuits duplicate completed captures", async () => {
    mocks.getLedger.mockResolvedValue({
      captureId: "CAP-1",
      lines: [],
      status: "done",
      at: "2026-01-01T00:00:00.000Z",
      stockComplete: true,
    });
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.body).toEqual({ ok: true, duplicate: true });
    expect(mocks.fetchPayPalOrder).not.toHaveBeenCalled();
    expect(mocks.priceOrderLines).not.toHaveBeenCalled();
  });

  it("fulfills a normal capture that already has a stock hold", async () => {
    mocks.consumePaypalHold.mockResolvedValue({
      captureId: "hold_ORDER-1",
      kind: "paypal_hold",
      status: "done",
      at: new Date().toISOString(),
      lines: [{ id: "tee", size: "M", qty: 1 }],
      stockComplete: true,
      stockAppliedKeys: ["tee:M:1"],
      stockNotes: ["tee M 1→0"],
      consumedBy: "CAP-1",
      expectedTotal: "51.50",
    });
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true });
    expect(mocks.notifyOrder).toHaveBeenCalled();
    expect(mocks.restoreConsumedPaypalHold).not.toHaveBeenCalled();
    expect(mocks.applyStockDecrementCheckpointed).not.toHaveBeenCalled();
  });

  it("keeps a ship order whose street contains ritiro a mano", async () => {
    mocks.fetchPayPalOrder.mockResolvedValue({
      ...paypalOrder,
      purchase_units: [
        {
          ...paypalOrder.purchase_units[0],
          shipping: {
            ...paypalOrder.purchase_units[0].shipping,
            address: {
              ...paypalOrder.purchase_units[0].shipping.address,
              address_line_1: "Via Ritiro a mano 3",
            },
          },
        },
      ],
    });
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.body).toMatchObject({ ok: true });
    expect(mocks.priceOrderLines).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ delivery: "ship" }),
    );
  });

  it("treats only the canonical pickup street as pickup", async () => {
    mocks.fetchPayPalOrder.mockResolvedValue({
      ...paypalOrder,
      purchase_units: [
        {
          ...paypalOrder.purchase_units[0],
          shipping: {
            ...paypalOrder.purchase_units[0].shipping,
            address: {
              ...paypalOrder.purchase_units[0].shipping.address,
              address_line_1: "Ritiro a mano — da concordare",
              admin_area_2: "Bergamo",
              postal_code: "24121",
            },
          },
        },
      ],
    });
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(res.body).toMatchObject({ ok: true });
    expect(mocks.priceOrderLines).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ delivery: "pickup" }),
    );
  });

  it("happy path: verifies, prices, decrements stock, notifies", async () => {
    const res = mockRes();
    await handler(req(captureEvent) as never, res as never);
    expect(mocks.verifyPayPalWebhook).toHaveBeenCalled();
    expect(mocks.priceOrderLines).toHaveBeenCalled();
    expect(mocks.applyStockDecrementCheckpointed).toHaveBeenCalled();
    expect(mocks.notifyOrder).toHaveBeenCalled();
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true });
  });
});
