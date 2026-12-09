import { useClockStore } from "./clock-store.ts";
import { createProfileStore } from "./create-profile-store.ts";

/** The app's profile store, on this device's storage. See `create-profile-store.ts`. */
export const useProfileStore = createProfileStore(localStorage, useClockStore.getState().today);
