import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { describe, expect, it } from "vitest";

import { CYCLE_PROFILE_KEY, DAYS_KEY, createCycleStore } from "./create-cycle-store.ts";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    data,
  };
}

describe("the cycle store", () => {
  it("starts empty on a new device", () => {
    const state = createCycleStore(memoryStorage()).getState();
    expect(state.profile).toBeNull();
    expect(state.days).toEqual([]);
  });

  it("keeps one entry per date, newest last, and a new visit reads them back", () => {
    const storage = memoryStorage();
    const store = createCycleStore(storage);
    store.getState().logDay({ date: "2026-12-03", flow: "heavy" });
    store.getState().logDay({ date: "2026-12-01", flow: "light" });
    store.getState().logDay({ date: "2026-12-03", flow: "medium" });
    expect(store.getState().days).toEqual([
      { date: "2026-12-01", flow: "light" },
      { date: "2026-12-03", flow: "medium" },
    ]);
    expect(createCycleStore(storage).getState().days).toEqual(store.getState().days);
  });

  it("stamps a day with the time of the change when the store has a clock, and reads the stamp back", () => {
    const storage = memoryStorage();
    let time = 1000;
    const store = createCycleStore(storage, () => (time += 1));
    store.getState().logDay({ date: "2026-12-03", flow: "heavy" });
    expect(store.getState().days).toEqual([{ date: "2026-12-03", flow: "heavy", updatedAt: 1001 }]);
    expect(createCycleStore(storage).getState().days[0]?.updatedAt).toBe(1001);
  });

  it("removes a day", () => {
    const store = createCycleStore(memoryStorage());
    store.getState().logDay({ date: "2026-12-01", flow: "light" });
    store.getState().removeDay("2026-12-01");
    expect(store.getState().days).toEqual([]);
  });

  it("saves the profile and reads it back, and drops one that no longer passes", () => {
    const storage = memoryStorage();
    createCycleStore(storage).getState().setProfile(defaultProfile());
    expect(createCycleStore(storage).getState().profile).toEqual(defaultProfile());
    storage.data.set(
      CYCLE_PROFILE_KEY,
      JSON.stringify({ ...defaultProfile(), period: { shortest: 9, usual: 5, longest: 8 } }),
    );
    expect(createCycleStore(storage).getState().profile).toBeNull();
    storage.data.set(DAYS_KEY, "{broken");
    expect(createCycleStore(storage).getState().days).toEqual([]);
  });

  it("logs a period she did not log as it happened, and fills the gap to an earlier day", () => {
    const store = createCycleStore(memoryStorage());
    store.getState().logDay({ date: "2026-12-01", flow: "heavy" });
    store.getState().logPeriodDay({ date: "2026-12-05", flow: "light" }, 1);
    expect(store.getState().days.map((d) => [d.date, d.flow])).toEqual([
      ["2026-12-01", "heavy"],
      ["2026-12-02", "light"],
      ["2026-12-03", "light"],
      ["2026-12-04", "light"],
      ["2026-12-05", "light"],
    ]);
  });

  it("keeps days she already logged when it fills in", () => {
    const store = createCycleStore(memoryStorage());
    store.getState().logDay({ date: "2026-12-03", flow: "heavy" });
    store.getState().logPeriodDay({ date: "2026-12-05", flow: "light" }, 3);
    expect(store.getState().days.find((d) => d.date === "2026-12-03")?.flow).toBe("heavy");
    expect(store.getState().days).toHaveLength(4);
  });
});

describe("adding days from outside", () => {
  it("adds only dates with nothing logged, keeps what she wrote, stamps the new ones and says how many", () => {
    const storage = memoryStorage();
    let time = 1000;
    const store = createCycleStore(storage, () => (time += 1));
    store.getState().logDay({ date: "2026-12-02", flow: "heavy" });
    const added = store.getState().addMissingDays([
      { date: "2026-12-03", flow: "light" },
      { date: "2026-12-02", flow: "spotting" },
      { date: "2026-12-03", flow: "heavy" },
      { date: "2026-12-01", flow: "medium" },
    ]);
    expect(added).toBe(2);
    expect(store.getState().days.map((d) => [d.date, d.flow])).toEqual([
      ["2026-12-01", "medium"],
      ["2026-12-02", "heavy"],
      ["2026-12-03", "light"],
    ]);
    expect(store.getState().days.every((d) => d.updatedAt !== undefined)).toBe(true);
    expect(createCycleStore(storage).getState().days).toEqual(store.getState().days);
    expect(store.getState().addMissingDays([{ date: "2026-12-03", flow: "heavy" }])).toBe(0);
  });
});
