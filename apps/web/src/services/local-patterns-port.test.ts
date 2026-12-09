import { describe, expect, it } from "vitest";

import { PATTERNS_KEY, createLocalPatternsPort } from "./local-patterns-port.ts";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("the local patterns port", () => {
  it("loads nothing on a new device", async () => {
    expect(await createLocalPatternsPort(memoryStorage()).load()).toBeNull();
  });

  it("saves the history and loads it back", async () => {
    const storage = memoryStorage();
    const port = createLocalPatternsPort(storage);
    const pattern = {
      version: 1 as const,
      starts: [{ date: "2026-11-01", periodDays: 5 }],
      notes: {},
    };
    await port.save(pattern);
    expect(await createLocalPatternsPort(storage).load()).toEqual(pattern);
  });

  it("treats damaged storage as empty", async () => {
    expect(
      await createLocalPatternsPort(memoryStorage({ [PATTERNS_KEY]: "{oops" })).load(),
    ).toBeNull();
  });
});
