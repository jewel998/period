import { createPredictorService } from "@period/data/services/predictor-service";

import { createLocalPatternsPort } from "../services/local-patterns-port.ts";
import { useClockStore } from "./clock-store.ts";

/** The app's one predictor, over this device's storage and the clock store. */
export const predictor = createPredictorService({
  patterns: createLocalPatternsPort(localStorage),
  clock: { today: () => useClockStore.getState().today },
});

/** The learned history is read once, the first time anything asks for it. */
let loading: Promise<void> | null = null;
export function loadPredictor(): Promise<void> {
  loading ??= predictor.load();
  return loading;
}
