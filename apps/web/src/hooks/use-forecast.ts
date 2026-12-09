import type { Forecast } from "@period/core/types/forecast";
import { useEffect, useSyncExternalStore } from "react";

import { useClockStore } from "../stores/clock-store.ts";
import { useCycleStore } from "../stores/cycle-store.ts";
import { loadPredictor, predictor } from "../stores/predictor.ts";

/**
 * The forecast for today, or `null` before cycle setup. It loads the learned history once, folds in
 * the logged days whenever they or the profile change, and re-reads when the day changes. The
 * predictor memoises, so reading it on every render is cheap.
 */
export function useForecast(): Forecast | null {
  const profile = useCycleStore((s) => s.profile);
  const days = useCycleStore((s) => s.days);
  // Reading today makes a new day re-render this hook, which gives a new forecast.
  useClockStore((s) => s.today);

  useEffect(() => {
    if (!profile) return;
    void loadPredictor().then(() => predictor.observe(days, profile));
  }, [days, profile]);

  return useSyncExternalStore(predictor.subscribe, () =>
    profile ? predictor.forecast(profile) : null,
  );
}
