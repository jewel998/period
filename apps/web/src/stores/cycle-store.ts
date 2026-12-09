import { createCycleStore } from "./create-cycle-store.ts";

/** The app's cycle profile and logged days, on this device's storage. See `create-cycle-store.ts`. */
export const useCycleStore = createCycleStore(localStorage, Date.now);
