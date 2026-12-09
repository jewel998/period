import { useClockStore } from "./clock-store.ts";
import { createOwnerLocalPort } from "./create-owner-local-port.ts";
import { useCycleStore } from "./cycle-store.ts";
import { useMoodStore } from "./mood-store.ts";
import { usePatternStore } from "./pattern-store.ts";
import { forgetPattern, replacePattern } from "./predictor.ts";
import { useProfileStore } from "./profile-store.ts";

/** The app's stores as the one thing the account sync reads and writes. See `create-owner-local-port.ts`. */
export const ownerLocal = createOwnerLocalPort({
  profile: useProfileStore,
  cycle: useCycleStore,
  moods: useMoodStore,
  pattern: usePatternStore,
  today: () => useClockStore.getState().today,
  savePattern: replacePattern,
  clearPattern: forgetPattern,
});
