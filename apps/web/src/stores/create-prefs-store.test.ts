import { describe, expect, it } from "vitest";

import { DEFAULT_PREFS, PREFS_KEY, createPrefsStore } from "./create-prefs-store.ts";

/** A plain object standing in for `localStorage`. */
function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    data,
  };
}

describe("the preferences store", () => {
  it("starts from the defaults when nothing is saved", () => {
    const store = createPrefsStore(memoryStorage());
    const { set: _set, ...prefs } = store.getState();
    expect(prefs).toEqual(DEFAULT_PREFS);
  });

  it("saves one flat object under the key theme-boot.js reads", () => {
    const storage = memoryStorage();
    const store = createPrefsStore(storage);
    store.getState().set({ mode: "dark", theme: "sage", lang: "hi" });
    const saved = JSON.parse(storage.data.get(PREFS_KEY) ?? "{}");
    expect(saved).toMatchObject({ mode: "dark", theme: "sage", lang: "hi" });
    // Flat, not the wrapped `{ state, version }` form, and no functions.
    expect(saved).not.toHaveProperty("state");
    expect(saved).not.toHaveProperty("set");
  });

  it("reads what an earlier visit saved, and fills in any key it did not have", () => {
    const storage = memoryStorage({ [PREFS_KEY]: JSON.stringify({ mode: "light", lang: "en" }) });
    const store = createPrefsStore(storage);
    expect(store.getState()).toMatchObject({ mode: "light", lang: "en", units: "metric" });
  });

  it("ignores damaged storage instead of throwing", () => {
    const store = createPrefsStore(memoryStorage({ [PREFS_KEY]: "{not json" }));
    expect(store.getState().mode).toBe("system");
  });

  it("keeps working when storage refuses to save", () => {
    const blocked = {
      getItem: () => null,
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {},
    };
    const store = createPrefsStore(blocked);
    store.getState().set({ units: "imperial" });
    expect(store.getState().units).toBe("imperial");
  });
});
