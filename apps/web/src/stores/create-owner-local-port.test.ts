import { describe, expect, it, vi } from "vitest";

import { createCycleStore } from "./create-cycle-store.ts";
import { createMoodStore } from "./create-mood-store.ts";
import { createOwnerLocalPort } from "./create-owner-local-port.ts";
import { createProfileStore } from "./create-profile-store.ts";
import { createPatternStore } from "./pattern-store.ts";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

const asha = {
  displayName: "Asha",
  avatar: { class: "animal", character: "fox" },
  birthday: "1998-04-02",
  tracksCycle: true,
};

function setup() {
  const stores = {
    profile: createProfileStore(memoryStorage(), "2026-12-09"),
    cycle: createCycleStore(memoryStorage()),
    moods: createMoodStore(memoryStorage()),
    pattern: createPatternStore(),
  };
  const savePattern = vi.fn<(pattern: unknown) => void>();
  const clearPattern = vi.fn<() => void>();
  const port = createOwnerLocalPort({
    ...stores,
    today: () => "2026-12-09",
    savePattern,
    clearPattern,
  });
  return { stores, port, savePattern, clearPattern };
}

describe("the owner local port", () => {
  it("reads all of her data as one snapshot", () => {
    const { stores, port } = setup();
    stores.cycle.getState().logDay({ date: "2026-12-08", flow: "heavy" });
    stores.moods.getState().logMood("2026-12-08", "happy");
    expect(port.snapshot().days).toEqual([{ date: "2026-12-08", flow: "heavy" }]);
    expect(port.snapshot().moods).toHaveLength(1);
    expect(port.snapshot().profile).toBeNull();
  });

  it("tells its listener about a change in any store, and stops when told", () => {
    const { stores, port } = setup();
    const listener = vi.fn<() => void>();
    const stop = port.subscribe(listener);
    stores.cycle.getState().logDay({ date: "2026-12-08", flow: "heavy" });
    stores.moods.getState().logMood("2026-12-08", "calm");
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    stores.cycle.getState().removeDay("2026-12-08");
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("replaces a month with the account's, and leaves other months alone", () => {
    const { stores, port } = setup();
    stores.cycle.getState().logDay({ date: "2026-11-30", flow: "light" });
    stores.cycle.getState().logDay({ date: "2026-12-01", flow: "light" });
    port.apply(
      { kind: "month", month: "2026-12", days: [{ date: "2026-12-08", flow: "heavy" }], moods: [] },
      "replace",
    );
    expect(stores.cycle.getState().days.map((d) => d.date)).toEqual(["2026-11-30", "2026-12-08"]);
  });

  it("fills a month, keeping the device's version of a day both have", () => {
    const { stores, port } = setup();
    stores.cycle.getState().logDay({ date: "2026-12-08", flow: "spotting" });
    port.apply(
      {
        kind: "month",
        month: "2026-12",
        days: [
          { date: "2026-12-08", flow: "heavy" },
          { date: "2026-12-09", flow: "light" },
        ],
        moods: [{ date: "2026-12-09", score: 4 }],
      },
      "fill",
    );
    expect(stores.cycle.getState().days.map((d) => [d.date, d.flow])).toEqual([
      ["2026-12-08", "spotting"],
      ["2026-12-09", "light"],
    ]);
    expect(stores.moods.getState().logs).toEqual([{ date: "2026-12-09", score: 4 }]);
  });

  it("drops damaged entries from the account instead of storing them", () => {
    const { stores, port } = setup();
    port.apply(
      {
        kind: "month",
        month: "2026-12",
        days: [
          { date: "nope", flow: "heavy" },
          { date: "2026-12-08", flow: "enormous" },
        ],
        moods: [{ date: "2026-12-08", score: 9 }],
      },
      "replace",
    );
    expect(stores.cycle.getState().days).toEqual([{ date: "2026-12-08" }]);
    expect(stores.moods.getState().logs).toEqual([]);
  });

  it("does not touch a store when the account's version is what it already holds", () => {
    const { stores, port } = setup();
    stores.cycle.getState().logDay({ date: "2026-12-08", flow: "heavy" });
    const listener = vi.fn<() => void>();
    port.subscribe(listener);
    port.apply(
      { kind: "month", month: "2026-12", days: [{ date: "2026-12-08", flow: "heavy" }], moods: [] },
      "replace",
    );
    expect(listener).not.toHaveBeenCalled();
  });

  it("takes the account's profile, but under fill keeps the device's", () => {
    const { stores, port } = setup();
    port.apply({ kind: "profile", stored: asha }, "fill");
    expect(stores.profile.getState().profile?.displayName).toBe("Asha");
    port.apply({ kind: "profile", stored: { ...asha, displayName: "Bea" } }, "fill");
    expect(stores.profile.getState().profile?.displayName).toBe("Asha");
    port.apply({ kind: "profile", stored: { ...asha, displayName: "Bea" } }, "replace");
    expect(stores.profile.getState().profile?.displayName).toBe("Bea");
  });

  it("ignores a profile that is damaged or fails the age check", () => {
    const { stores, port } = setup();
    port.apply({ kind: "profile", stored: { ...asha, birthday: "2020-01-01" } }, "replace");
    port.apply({ kind: "profile", stored: { displayName: 3 } }, "replace");
    expect(stores.profile.getState().profile).toBeNull();
  });

  it("sends a learned history from the account to be kept, and ignores a bad one", () => {
    const { savePattern, port } = setup();
    port.apply({ kind: "pattern", stored: { version: 1, starts: [], notes: {} } }, "replace");
    expect(savePattern).toHaveBeenCalledTimes(1);
    port.apply({ kind: "pattern", stored: { version: 2 } }, "replace");
    expect(savePattern).toHaveBeenCalledTimes(1);
  });

  it("joins a learned history from the account with the device's, so neither loses a start", () => {
    const { stores, savePattern, port } = setup();
    stores.pattern.setState({
      pattern: {
        version: 1,
        starts: [
          { date: "2026-08-01", periodDays: 5 },
          { date: "2026-09-01", periodDays: 5 },
        ],
        notes: { "2026-09-01": "real" },
      },
    });
    port.apply(
      {
        kind: "pattern",
        stored: {
          version: 1,
          starts: [
            { date: "2026-09-01", periodDays: 4 },
            { date: "2026-10-01", periodDays: 5 },
          ],
          notes: {},
        },
      },
      "replace",
    );
    expect(savePattern).toHaveBeenCalledWith({
      version: 1,
      starts: [
        { date: "2026-08-01", periodDays: 5 },
        { date: "2026-09-01", periodDays: 4 },
        { date: "2026-10-01", periodDays: 5 },
      ],
      notes: { "2026-09-01": "real" },
    });
  });

  describe("when two devices changed the same day, the later change wins", () => {
    const month = (days: unknown[], moods: unknown[] = []) =>
      ({ kind: "month", month: "2026-12", days, moods }) as const;

    it("keeps a day she changed later than the account's, and says the account is out of date", () => {
      const { stores, port } = setup();
      stores.cycle.getState().replaceDays([{ date: "2026-12-08", flow: "heavy", updatedAt: 2000 }]);
      const result = port.apply(
        month([{ date: "2026-12-08", flow: "light", updatedAt: 1000 }]),
        "replace",
      );
      expect(result).toEqual({ keptNewer: true });
      expect(stores.cycle.getState().days).toEqual([
        { date: "2026-12-08", flow: "heavy", updatedAt: 2000 },
      ]);
    });

    it("takes the account's day when it was changed later, or when the times are equal or unknown", () => {
      const { stores, port } = setup();
      stores.cycle.getState().replaceDays([
        { date: "2026-12-01", flow: "heavy", updatedAt: 1000 },
        { date: "2026-12-02", flow: "heavy", updatedAt: 1000 },
        { date: "2026-12-03", flow: "heavy" },
      ]);
      const result = port.apply(
        month([
          { date: "2026-12-01", flow: "light", updatedAt: 2000 },
          { date: "2026-12-02", flow: "light", updatedAt: 1000 },
          { date: "2026-12-03", flow: "light" },
        ]),
        "replace",
      );
      expect(result).toEqual({ keptNewer: false });
      expect(stores.cycle.getState().days.map((d) => d.flow)).toEqual(["light", "light", "light"]);
    });

    it("does the same for moods, and when combining chooses the later day too", () => {
      const { stores, port } = setup();
      stores.moods.getState().replaceLogs([{ date: "2026-12-08", score: 5, updatedAt: 3000 }]);
      expect(
        port.apply(month([], [{ date: "2026-12-08", score: 1, updatedAt: 1000 }]), "replace"),
      ).toEqual({ keptNewer: true });
      expect(stores.moods.getState().logs[0]?.score).toBe(5);

      stores.cycle.getState().replaceDays([{ date: "2026-12-08", flow: "heavy", updatedAt: 1000 }]);
      port.apply(month([{ date: "2026-12-08", flow: "light", updatedAt: 2000 }]), "fill");
      expect(stores.cycle.getState().days[0]?.flow).toBe("light");
    });
  });

  it("clears everything it holds", () => {
    const { stores, port, clearPattern } = setup();
    stores.profile.getState().save({
      displayName: "Asha",
      avatar: { class: "animal", character: "fox" },
      birthday: "1998-04-02",
      tracksCycle: true,
    });
    stores.cycle.getState().logDay({ date: "2026-12-08", flow: "heavy" });
    stores.moods.getState().logMood("2026-12-08", "calm");
    port.clear();
    expect(port.snapshot()).toMatchObject({
      profile: null,
      cycleProfile: null,
      days: [],
      moods: [],
    });
    expect(clearPattern).toHaveBeenCalledTimes(1);
  });
});
