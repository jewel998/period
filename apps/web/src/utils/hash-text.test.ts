import { describe, expect, it } from "vitest";

import { hashText } from "./hash-text.ts";

describe("hashText", () => {
  it("gives the same 32 characters for the same text, and another for another text", async () => {
    const first = await hashText("ben@example.com");
    expect(first).toMatch(/^[0-9a-f]{32}$/);
    expect(await hashText("ben@example.com")).toBe(first);
    expect(await hashText("cai@example.com")).not.toBe(first);
  });
});
