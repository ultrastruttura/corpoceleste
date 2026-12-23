import { describe, expect, it } from "vitest";
import { hashPortalToken } from "../../server/portal/auth";

describe("portal token hash", () => {
  it("stores a SHA-256 digest, not the raw token", () => {
    const token = "mag_example";
    const hashed = hashPortalToken(token);
    expect(hashed).toMatch(/^[a-f0-9]{64}$/);
    expect(hashed).not.toBe(token);
    expect(hashPortalToken(token)).toBe(hashed);
  });
});
