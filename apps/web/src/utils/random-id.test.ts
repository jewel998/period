import { describe, expect, it } from "vitest";

import { randomId } from "./random-id.ts";

describe("randomId", () => {
  it("is as long as the bytes asked for, written in hexadecimal", () => {
    expect(randomId(16)).toMatch(/^[0-9a-f]{32}$/);
    expect(randomId(8)).toMatch(/^[0-9a-f]{16}$/);
  });

  it("is different each time", () => {
    expect(new Set(Array.from({ length: 50 }, () => randomId(16))).size).toBe(50);
  });
});
