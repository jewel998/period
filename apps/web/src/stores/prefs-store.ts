import { createPrefsStore } from "./create-prefs-store.ts";

/** The app's preferences. See `create-prefs-store.ts` for what is saved and where. */
export const usePrefsStore = createPrefsStore(localStorage);
