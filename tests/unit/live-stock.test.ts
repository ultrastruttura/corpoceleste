import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  abuseLimit: vi.fn(),
  listLiveCatalogProducts: vi.fn(async () => []),
  releaseExpiredPaypalHoldsBestEffort: vi.fn(async () => undefined),
}));

vi.mock("../../server/abuse-limit.js", () => ({
  abuseLimit: mocks.abuseLimit,
}));

vi.mock("../../server/live-catalog.js", () => ({
  listLiveCatalogProducts: mocks.listLiveCatalogProducts,
}));

vi.mock("../../server/stock/reserve-paypal-checkout.js", () => ({
  releaseExpiredPaypalHoldsBestEffort: mocks.releaseExpiredPaypalHoldsBestEffort,
}));

import handler from "../../api/shipping-quote";

function mockRes() {
  const res = {
    statusCode: 200,
    body: null as unknown,
    headers: {} as Record<string, string>,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    setHeader(k: string, v: string) {
      this.headers[k] = v;
      return this;
    },
    send(body: unknown) {
      this.body = typeof body === "string" ? JSON.parse(body as string) : body;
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

describe("live-stock handler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.abuseLimit.mockResolvedValue({ ok: true });
    mocks.listLiveCatalogProducts.mockResolvedValue([]);
    delete process.env.GITHUB_TOKEN;
  });

  it("answers OPTIONS with 204", async () => {
    const res = mockRes();
    await handler({ method: "OPTIONS", headers: {} } as never, res as never);
    expect(res.statusCode).toBe(204);
  });

  it("rejects non-GET", async () => {
    const res = mockRes();
    await handler({ method: "POST", query: { live_stock: "1" }, headers: {} } as never, res as never);
    expect(res.statusCode).toBe(405);
    expect(res.body).toEqual({ error: "Method not allowed" });
  });

  it("soft-fails bad origin with empty products (no 403)", async () => {
    const res = mockRes();
    await handler(
      {
        method: "GET",
        query: { live_stock: "1" },
        headers: { origin: "https://evil.example" },
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ products: [] });
    expect(mocks.abuseLimit).not.toHaveBeenCalled();
  });

  it("returns 503 when GITHUB_TOKEN is missing", async () => {
    const res = mockRes();
    await handler(
      {
        method: "GET",
        query: { live_stock: "1" },
        headers: { origin: "https://www.corpoceleste.eu" },
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(503);
    expect(res.body).toEqual({ error: "Stock API unavailable" });
    expect(mocks.releaseExpiredPaypalHoldsBestEffort).not.toHaveBeenCalled();
  });

  it("releases expired PayPal holds before reading live stock", async () => {
    process.env.GITHUB_TOKEN = "test-token";
    const res = mockRes();
    await handler(
      {
        method: "GET",
        query: { live_stock: "1" },
        headers: { origin: "https://www.corpoceleste.eu" },
      } as never,
      res as never,
    );
    expect(res.statusCode).toBe(200);
    expect(mocks.releaseExpiredPaypalHoldsBestEffort).toHaveBeenCalledTimes(1);
    expect(mocks.listLiveCatalogProducts).toHaveBeenCalledTimes(1);
  });
});
