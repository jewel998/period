import type { PatternsPort } from "@period/data/types/predictor-ports";

import { parseStoredPattern } from "../utils/parse-stored-cycle.ts";

export const PATTERNS_KEY = "period:patterns";

/**
 * Keeps the learned cycle history on this device. The predictor reads and writes it through this port,
 * so moving it to Firestore later means a different port and no change to the predictor.
 */
export function createLocalPatternsPort(
  storage: Pick<Storage, "getItem" | "setItem">,
): PatternsPort {
  return {
    load: async () => {
      try {
        const raw = storage.getItem(PATTERNS_KEY);
        return raw ? parseStoredPattern(JSON.parse(raw)) : null;
      } catch {
        return null;
      }
    },
    save: async (pattern) => {
      storage.setItem(PATTERNS_KEY, JSON.stringify(pattern));
    },
  };
}
