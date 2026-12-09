import { useThemeStore } from "../stores/theme-store.ts";

/** Today's palette decision and why, as the app shell worked it out. */
export const useThemeView = () => useThemeStore((s) => s.view);
