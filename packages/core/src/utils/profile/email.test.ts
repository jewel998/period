import { describe, expect, it } from "vitest";

import { isPlausibleEmail, normalizeEmail, sameEmail } from "./email.ts";

describe("email", () => {
  it("trims and lower-cases and nothing else", () => {
    expect(normalizeEmail("  Asha.K+Tag@Gmail.COM ")).toBe("asha.k+tag@gmail.com");
  });

  it("does not treat dotted or tagged addresses as the same account", () => {
    expect(sameEmail("a.sha@gmail.com", "asha@gmail.com")).toBe(false);
    expect(sameEmail("asha+x@gmail.com", "asha@gmail.com")).toBe(false);
    expect(sameEmail("ASHA@gmail.com", "asha@GMAIL.com")).toBe(true);
  });

  it("accepts plausible addresses and rejects obvious mistakes", () => {
    expect(isPlausibleEmail("dev@example.com")).toBe(true);
    for (const bad of [
      "",
      "dev",
      "dev@",
      "@example.com",
      "dev@example",
      "a b@example.com",
      "a@@b.com",
    ]) {
      expect(isPlausibleEmail(bad)).toBe(false);
    }
  });

  it("rejects an address longer than 254 characters", () => {
    expect(isPlausibleEmail(`${"a".repeat(250)}@b.co`)).toBe(false);
  });
});
