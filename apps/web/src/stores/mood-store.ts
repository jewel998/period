import { createMoodStore } from "./create-mood-store.ts";

/** The app's mood logs. See `create-mood-store.ts` for what is saved and where. */
export const useMoodStore = createMoodStore(localStorage, Date.now);
