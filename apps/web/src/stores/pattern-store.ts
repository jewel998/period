import type { CyclePattern } from "@period/core/types/cycle-pattern";
import { create } from "zustand";

type PatternState = {
  /** The learned cycle history as last read or saved, or `null` if there is none. */
  pattern: CyclePattern | null;
};

/**
 * A copy of the learned history that the account sync can watch. The predictor owns the history and keeps it on this
 * device through its port. This store only reflects it, so nothing else should write to it.
 */
export function createPatternStore() {
  return create<PatternState>()(() => ({ pattern: null }));
}

export const usePatternStore = createPatternStore();
