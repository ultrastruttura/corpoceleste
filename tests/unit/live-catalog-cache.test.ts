import { afterEach, describe, expect, it, vi } from "vitest";

describe("live catalog GitHub cache", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    delete process.env.GITHUB_TOKEN;
  });

  it.each([503, 200])("rejects an error document (%i) before syncing stock", async (status) => {
    process.env.GITHUB_TOKEN = "test-token";
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => [{ name: "tee.md", download_url: "test" }] })
      .mockResolvedValueOnce({ ok: status === 200, status, text: async () => "Unavailable" }));
    const { listLiveCatalogProducts } = await import("../../server/live-catalog");
    await expect(listLiveCatalogProducts()).rejects.toThrow(/product/i);
  });

  it("reads GitHub once within 30 seconds and still returns stock", async () => {
    process.env.GITHUB_TOKEN = "test-token";
    const markdown = "---\ntitle: Tee\nprice: 45\nstatus: available\nstock:\n  M: 2\n---\n";
    const fetchMock = vi.fn(async (url: string) => {
      const href = String(url);
      if (href.includes("/contents/content/products?")) {
        return {
          ok: true,
          status: 200,
          json: async () => [{ name: "tee.md", download_url: "https://example.test/tee.md" }],
        };
      }
      if (href === "https://example.test/tee.md") {
        return { ok: true, status: 200, text: async (): Promise<string> => markdown };
      }
      return { ok: false, status: 404, json: async () => [], text: async (): Promise<string> => "" };
    });
    vi.stubGlobal("fetch", fetchMock);
    const { listLiveCatalogProducts } = await import("../../server/live-catalog");
    const first = await listLiveCatalogProducts();
    const second = await listLiveCatalogProducts();
    expect(first).toMatchObject([{ id: "tee", stock: { M: 2 }, price: 45 }]);
    expect(second).toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
