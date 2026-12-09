import type { LocalDate } from "@period/core/types/local-date";
import type { UserProfile } from "@period/core/types/profile";
import { create } from "zustand";

import { parseStoredProfile } from "../utils/parse-stored-profile.ts";

/** Where the profile is kept on this device until it is saved to the account. */
export const PROFILE_KEY = "period:profile";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type ProfileState = {
  /** `null` until the person has been through the profile steps. */
  profile: UserProfile | null;
  save: (profile: UserProfile) => void;
  clear: () => void;
};

/**
 * The person's profile, kept in this device's storage. This is the one place the profile is read and
 * written, so saving it to Firestore later means changing `save` and the first read here, and no
 * screen. Damaged or invalid stored data is dropped. Storage is passed in so tests can use a plain
 * object, and `today` is passed in because the validity of a birthday depends on the date.
 */
export function createProfileStore(storage: KeyValueStorage, today: LocalDate) {
  const read = (): UserProfile | null => {
    try {
      const raw = storage.getItem(PROFILE_KEY);
      return raw ? parseStoredProfile(JSON.parse(raw), today) : null;
    } catch {
      return null;
    }
  };
  return create<ProfileState>()((set) => ({
    profile: read(),
    save: (profile) => {
      try {
        storage.setItem(PROFILE_KEY, JSON.stringify(profile));
      } catch {
        // Storage can be full or blocked. The profile still works for this visit.
      }
      set({ profile });
    },
    clear: () => {
      try {
        storage.removeItem(PROFILE_KEY);
      } catch {
        // Nothing to remove.
      }
      set({ profile: null });
    },
  }));
}
