import { create } from "zustand";
import { persist } from "zustand/middleware";

type AgeGateStatus = "unknown" | "passed" | "blocked";

type AgeGateState = {
  status: AgeGateStatus;
  pass: () => void;
  block: () => void;
};

/**
 * The outcome of the age screen. Only the outcome is kept, never the birth date.
 * A blocked visitor stays blocked on this device until browser storage is cleared.
 */
export const useAgeGateStore = create<AgeGateState>()(
  persist(
    (set) => ({
      status: "unknown",
      pass: () => set({ status: "passed" }),
      block: () => set({ status: "blocked" }),
    }),
    { name: "period:age-gate", partialize: (state) => ({ status: state.status }) },
  ),
);
