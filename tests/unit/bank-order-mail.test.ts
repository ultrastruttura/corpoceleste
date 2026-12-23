import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  deleteShopOrder: vi.fn(),
  upsertShopOrder: vi.fn(),
  abandonBankHold: vi.fn(),
}));

vi.mock("../../server/abuse-limit.js", () => ({
  abuseLimit: async () => ({ ok: true }),
}));

vi.mock("../../server/portal/http.js", () => ({
  cors: () => undefined,
  requireSiteOrigin: () => true,
}));

vi.mock("../../server/order-pricing.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../server/order-pricing.js")>();
  return {
    ...actual,
    priceOrderLines: async () => ({
      ok: true,
      order: {
        lines: [{ id: "tee", size: "M", qty: 1, title: "Tee", unitPrice: 45, lineTotal: 45 }],
        merchandise: 45,
        shipping: 7,
        total: 52,
        shipCountry: "IT",
        shipZip: "24067",
        packlink: { carrier: "Poste", serviceId: "poste:std" },
      },
    }),
  };
});

vi.mock("../../server/shop-identity.js", () => ({
  loadShopIdentity: async () => ({ iban: "IT00", email: "info@corpoceleste.eu" }),
}));

vi.mock("../../server/mail.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../server/mail.js")>();
  return { ...actual, sendMail: mocks.sendMail };
});

vi.mock("../../server/portal/db.js", () => ({
  portalConfigured: () => true,
  newId: () => "bank_test",
}));

vi.mock("../../server/portal/orders.js", () => ({
  upsertShopOrder: mocks.upsertShopOrder,
  deleteShopOrder: mocks.deleteShopOrder,
}));

vi.mock("../../server/github-stock.js", () => ({
  abandonBankHold: mocks.abandonBankHold,
  reserveBankHold: vi.fn(),
  assertGithubStockAccess: vi.fn(),
  LedgerBusyError: class LedgerBusyError extends Error {},
}));

import handler from "../../api/order";

function mockRes() {
  const res = {
    statusCode: 200,
    body: "",
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    send(body: string) {
      this.body = body;
      return this;
    },
    redirect(code: number, url: string) {
      this.statusCode = code;
      this.body = url;
      return this;
    },
    setHeader() {
      return this;
    },
  };
  return res;
}

const prevShop = process.env.SHOP_EMAIL;
const prevGithub = process.env.GITHUB_TOKEN;

describe("bank order shop mail failure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SHOP_EMAIL = "shop@example.com";
    delete process.env.GITHUB_TOKEN;
    mocks.upsertShopOrder.mockResolvedValue({ id: "ord-1", number: "4/26" });
    mocks.deleteShopOrder.mockResolvedValue(true);
    mocks.sendMail.mockResolvedValue({ ok: false, error: "down" });
  });

  afterEach(() => {
    if (prevShop == null) delete process.env.SHOP_EMAIL;
    else process.env.SHOP_EMAIL = prevShop;
    if (prevGithub == null) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = prevGithub;
  });

  it("deletes the saved order when the shop email fails", async () => {
    const res = mockRes();
    await handler(
      {
        method: "POST",
        body: {
          nome: "Ada",
          email: "ada@example.com",
          telefono: "333",
          indirizzo: "Via Roma 1",
          citta: "Sarnico",
          shipCountry: "IT",
          shipZip: "24067",
          lines: JSON.stringify([{ id: "tee", size: "M", qty: 1 }]),
        },
        headers: {},
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(502);
    expect(res.body).toBe("Mail failed");
    expect(mocks.deleteShopOrder).toHaveBeenCalledWith("ord-1");
  });

  it("keeps the order when the shop email succeeds", async () => {
    mocks.sendMail.mockResolvedValue({ ok: true });
    const res = mockRes();
    await handler(
      {
        method: "POST",
        body: {
          nome: "Ada",
          email: "ada@example.com",
          telefono: "333",
          indirizzo: "Via Roma 1",
          citta: "Sarnico",
          shipCountry: "IT",
          shipZip: "24067",
          lines: JSON.stringify([{ id: "tee", size: "M", qty: 1 }]),
        },
        headers: {},
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(303);
    expect(mocks.deleteShopOrder).not.toHaveBeenCalled();
    expect(mocks.sendMail).toHaveBeenCalledTimes(2);
  });

  it("stores the canonical pickup address even if the form sends another street", async () => {
    mocks.sendMail.mockResolvedValue({ ok: true });
    const res = mockRes();
    await handler(
      {
        method: "POST",
        body: {
          nome: "Ada",
          email: "ada@example.com",
          telefono: "333",
          indirizzo: "Via Roma 1",
          citta: "Sarnico",
          shipCountry: "IT",
          shipZip: "24067",
          delivery: "pickup",
          lines: JSON.stringify([{ id: "tee", size: "M", qty: 1 }]),
        },
        headers: {},
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(303);
    expect(mocks.upsertShopOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        shipping_address: "Ritiro a mano — da concordare\n24121 Bergamo\nIT",
        ship_country: "IT",
        ship_zip: "24121",
      }),
    );
  });
});
