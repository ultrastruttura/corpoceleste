import { expect, it } from "vitest";
import { saleTime } from "../../src/lib/artist-sales";

it("orders SQLite sales and ISO settlements on the same UTC day", () => {
  const cutoff = saleTime("2026-12-30T10:00:00.500Z");
  expect(saleTime("2026-12-30 15:00:00")).toBeGreaterThan(cutoff);
  expect(saleTime("2026-12-30 10:00:00")).toBeLessThan(cutoff);
});
