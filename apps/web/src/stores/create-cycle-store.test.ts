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
});
