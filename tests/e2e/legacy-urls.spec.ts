import { expect, test } from "@playwright/test";

const aliases = [
  ["artisti/108", "artisti/108-guido-bisagni"],
  ["consulenza", "bio"],
  ["prodotto/paradine-shield-t-shirt", "prodotto/paradin-parce-imperator-t-shirt"],
  ["prodotto/cynosura", "cynosura"],
  ["prodotto/cynosura-print", "cynosura"],
  ["prodotto/cynosura-longsleeve", "cynosura"],
];

test.use({ javaScriptEnabled: false });
for (const prefix of ["/", "/en/", "/de/"]) {
  test(`old links resolve in the same language without JS: ${prefix}`, async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemap-0.xml")).text();
    for (const [from, to] of aliases) {
      const source = prefix + from + "/";
      const target = prefix + to + "/";
      const canonical = "https://www.corpoceleste.eu" + target;
      expect(sitemap).not.toContain("<loc>https://www.corpoceleste.eu" + source + "</loc>");
      expect(sitemap).toContain("<loc>" + canonical + "</loc>");
      await page.goto(source, { waitUntil: "commit" });
      await page.waitForURL(target);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
      await expect(page.locator("h1")).toHaveCount(1);
    }
    for (const slug of ["cynosura-print-blue-purple", "cynosura-print-violet-lime", "cynosura-t-shirt"]) {
      await expect(page.locator(`a[href="${prefix}prodotto/${slug}/"]`)).toBeVisible();
    }
    expect((await request.get(prefix + "news/prova-news/")).status()).toBe(404);
  });
}
