import { DEFAULT_THEME_ID } from "@period/core/constants/theme";
import { create } from "zustand";

import type { ThemeView } from "../types/theme-view.ts";

type ThemeState = {
  /** The day's decision. The app shell works it out once, and screens read it from here. */
  view: ThemeView;
  set: (view: ThemeView) => void;
};

export const useThemeStore = create<ThemeState>()((set) => ({
  view: {
    decision: { themeId: DEFAULT_THEME_ID, reason: "base" },
    loggedToday: null,
    evidenceCycles: null,
  },
  set: (view) => set({ view }),
}));
