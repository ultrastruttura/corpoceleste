import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({
  getHold: vi.fn(),
  putHold: vi.fn(),
}));

vi.mock("../../server/stock/hold-store.js", () => ({
  holdStoreActive: () => true,
  getHold: store.getHold,
  putHold: store.putHold,
  createHold: vi.fn(),
  listExpiredOpenHolds: vi.fn(),
  listOpenBankHolds: vi.fn(),
}));

import { restoreDeletedOrderStock, type LedgerRecord } from "../../server/github-stock";

const bank: LedgerRecord = {
  captureId: "bank_1",
  kind: "bank",
  status: "done",
  at: "2026-01-01T00:00:00.000Z",
  lines: [{ id: "tee", size: "M", qty: 1 }],
  stockComplete: true,
  stockAppliedKeys: ["tee:M:1"],
};

beforeEach(() => {
  store.getHold.mockReset();
  store.putHold.mockReset();
  store.putHold.mockResolvedValue(undefined);
});

describe("restoreDeletedOrderStock", () => {
  it("skips a hold that was already released", async () => {
    store.getHold.mockResolvedValue({ ...bank, releasedAt: "2026-01-02T00:00:00.000Z" });
    await restoreDeletedOrderStock("bank_1");
    expect(store.putHold).not.toHaveBeenCalled();
  });

  it("restores a bank hold that still owns the units", async () => {
    const prev = process.env.GITHUB_TOKEN;
    process.env.GITHUB_TOKEN = "test-token";
    const markdown = "---\nstock:\n  M: 0\n---\n";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        const href = String(url);
        if (href.includes("/contents/content/products/tee.md") && init?.method === "PUT") {
          return { ok: true, status: 200, json: async () => ({}), text: async () => "" };
        }
        if (href.includes("/contents/content/products/tee.md")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              content: Buffer.from(markdown, "utf8").toString("base64"),
              sha: "sha1",
              encoding: "base64",
            }),
          };
        }
        return { ok: false, status: 404, json: async () => ({}), text: async () => "missing" };
      }),
    );
    store.getHold.mockResolvedValue(bank);
    try {
      await restoreDeletedOrderStock("bank_1");
      expect(store.putHold).toHaveBeenCalledWith(
        expect.objectContaining({
          captureId: "bank_1",
          error: "released after order delete",
        }),
      );
    } finally {
      vi.unstubAllGlobals();
      if (prev == null) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = prev;
    }
  });
});
