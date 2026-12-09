import { describe, expect, it } from "vitest";

import { deleteLocalData } from "./delete-local-data.ts";

/** A small stand-in for `localStorage`, which keeps its keys in order. */
function fakeStorage(initial: Record<string, string>) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    get length() {
      return data.size;
    },
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => void data.delete(key),
  };
}

describe("deleteLocalData", () => {
  it("removes every key the app wrote and nothing else", () => {
    const storage = fakeStorage({
      "period:profile": "{}",
      "period:cycle-profile": "{}",
      "period:days": "[]",
      "period:patterns": "{}",
      "period:theme": "{}",
      "period:age": "1",
      "other-app:profile": "keep",
      unrelated: "keep",
    });
    expect(deleteLocalData(storage)).toBe(6);
    expect([...storage.data.keys()]).toEqual(["other-app:profile", "unrelated"]);
  });

  it("does nothing when there is nothing to remove", () => {
    expect(deleteLocalData(fakeStorage({ unrelated: "keep" }))).toBe(0);
    expect(deleteLocalData(fakeStorage({}))).toBe(0);
  });
});
