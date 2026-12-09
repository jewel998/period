import { describe, expect, it } from "vitest";

import { needsFetch, staleKeys } from "./revisions.ts";

describe("needsFetch", () => {
  it("skips the read when the cached revision equals the manifest", () => {
    expect(needsFetch(5, 5)).toBe(false);
  });

  it("fetches when another device moved the revision on, in either direction", () => {
    expect(needsFetch(5, 6)).toBe(true);
    expect(needsFetch(6, 5)).toBe(true);
  });

  it("fetches when there is no cache or the manifest has no entry", () => {
    expect(needsFetch(null, 3)).toBe(true);
    expect(needsFetch(undefined, 3)).toBe(true);
    expect(needsFetch(3, undefined)).toBe(true);
  });

  it("treats revision 0 as a real value", () => {
    expect(needsFetch(0, 0)).toBe(false);
  });
});

describe("staleKeys", () => {
  it("lists only what changed, in order, including new keys", () => {
    const cached = { "2026-11": 4, "2026-12": 17, settings: 3 };
    const server = { "2026-11": 4, "2026-12": 18, settings: 3, patterns: 1 };
    expect(staleKeys(cached, server)).toEqual(["2026-12", "patterns"]);
  });

  it("is empty when nothing changed, which is the usual cold start", () => {
    const same = { "2026-12": 17, settings: 3 };
    expect(staleKeys(same, same)).toEqual([]);
  });

  it("ignores cached keys the manifest no longer lists", () => {
    expect(staleKeys({ old: 1, settings: 3 }, { settings: 3 })).toEqual([]);
  });
});
