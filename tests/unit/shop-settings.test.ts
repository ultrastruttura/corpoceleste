import { describe, expect, it } from "vitest";
import { parseShippingSurcharge } from "../../server/portal/shop-settings";

describe("parseShippingSurcharge", () => {
  it("treats empty as zero and rounds to cents", () => {
    expect(parseShippingSurcharge("")).toBe(0);
    expect(parseShippingSurcharge(null)).toBe(0);
    expect(parseShippingSurcharge("2")).toBe(2);
    expect(parseShippingSurcharge("2,5")).toBe(2.5);
    expect(parseShippingSurcharge(2.555)).toBe(2.56);
  });

  it("rejects negatives, junk, and amounts over the cap", () => {
    expect(parseShippingSurcharge(-1)).toBeNull();
    expect(parseShippingSurcharge("nope")).toBeNull();
    expect(parseShippingSurcharge(50.01)).toBeNull();
  });
});
