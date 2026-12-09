import type { CyclePattern } from "@period/core/types/cycle-pattern";
import { createPredictorService } from "@period/data/services/predictor-service";

import { createLocalPatternsPort, PATTERNS_KEY } from "../services/local-patterns-port.ts";
import { useClockStore } from "./clock-store.ts";
import { usePatternStore } from "./pattern-store.ts";

const localPatterns = createLocalPatternsPort(localStorage);

/** The app's one predictor, over this device's storage and the clock store. */
export const predictor = createPredictorService({
  patterns: {
    load: async () => {
      const pattern = await localPatterns.load();
      usePatternStore.setState({ pattern });
      return pattern;
    },
    save: async (pattern) => {
      await localPatterns.save(pattern);
      usePatternStore.setState({ pattern });
    },
  },
  clock: { today: () => useClockStore.getState().today },
});

/** The learned history is read once, the first time anything asks for it. */
let loading: Promise<void> | null = null;
export function loadPredictor(): Promise<void> {
  loading ??= predictor.load();
  return loading;
}

/** Takes a learned history that came from the account: keeps it on the device and has the predictor read it again. */
export function replacePattern(pattern: CyclePattern): void {
  void localPatterns.save(pattern);
  usePatternStore.setState({ pattern });
  void predictor.load();
}

/** Forgets the learned history on this device. */
export function forgetPattern(): void {
  localStorage.removeItem(PATTERNS_KEY);
  usePatternStore.setState({ pattern: null });
  void predictor.load();
}
