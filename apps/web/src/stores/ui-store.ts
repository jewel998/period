import type { LocalDate } from "@period/core/types/local-date";
import { create } from "zustand";

export type Sheet = "log" | null;

type UiState = {
  sheet: Sheet;
  selectedDate: LocalDate | null;
  /** Whether the browser offered to install the app. */
  canInstall: boolean;
  /** A palette picked for today only, from "not today". */
  themeOverride: string | null;
  openSheet: (sheet: Exclude<Sheet, null>, date?: LocalDate) => void;
  closeSheet: () => void;
  selectDate: (date: LocalDate | null) => void;
  setCanInstall: (value: boolean) => void;
  setThemeOverride: (themeId: string | null) => void;
};

/** Small screen state that nothing else needs to keep. */
export const useUiStore = create<UiState>()((set) => ({
  sheet: null,
  selectedDate: null,
  canInstall: false,
  themeOverride: null,
  openSheet: (sheet, date) => set((s) => ({ sheet, selectedDate: date ?? s.selectedDate })),
  closeSheet: () => set({ sheet: null }),
  selectDate: (selectedDate) => set({ selectedDate }),
  setCanInstall: (canInstall) => set({ canInstall }),
  setThemeOverride: (themeOverride) => set({ themeOverride }),
}));
