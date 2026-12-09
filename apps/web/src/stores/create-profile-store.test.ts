import type { UserProfile } from "@period/core/types/profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { describe, expect, it } from "vitest";

import { PROFILE_KEY, createProfileStore } from "./create-profile-store.ts";

const today = "2026-12-09";
const profile: UserProfile = {
  displayName: "Asha",
  avatar: { class: "animal", character: "fox" },
  birthday: "1994-03-05",
  tracksCycle: false,
};

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    data,
  };
}

describe("the profile store", () => {
  it("starts empty on a new device", () => {
    expect(createProfileStore(memoryStorage(), today).getState().profile).toBeNull();
  });

  it("saves a profile and a new visit reads it back", () => {
    const storage = memoryStorage();
    createProfileStore(storage, today).getState().save(profile);
    expect(createProfileStore(storage, today).getState().profile).toEqual(profile);
  });

  it("clears the profile from the device", () => {
    const storage = memoryStorage();
    const store = createProfileStore(storage, today);
    store.getState().save(profile);
    store.getState().clear();
    expect(store.getState().profile).toBeNull();
    expect(storage.data.has(PROFILE_KEY)).toBe(false);
  });

  it("drops damaged or invalid stored data instead of throwing", () => {
    expect(
      createProfileStore(memoryStorage({ [PROFILE_KEY]: "{oops" }), today).getState().profile,
    ).toBeNull();
    const edited = JSON.stringify({
      ...profile,
      avatar: { class: "human", traits: { ...defaultHumanTraits("male"), hair: "mohawk" } },
    });
    expect(
      createProfileStore(memoryStorage({ [PROFILE_KEY]: edited }), today).getState().profile,
    ).toBeNull();
  });

  it("keeps working when storage refuses to save", () => {
    const blocked = {
      getItem: () => null,
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {},
    };
    const store = createProfileStore(blocked, today);
    store.getState().save(profile);
    expect(store.getState().profile).toEqual(profile);
  });
});
