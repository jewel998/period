import { useEffect } from "react";

import { deviceZone, useClockStore } from "../stores/clock-store.ts";
import { msUntilNextDay } from "../utils/ms-until-next-day.ts";

/**
 * Keeps "today" right: it reads the date again at midnight in the current zone, when the app comes back
 * to the front, and when the device's zone changes.
 */
export function useClockSync(): void {
  const refresh = useClockStore((s) => s.refresh);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      const wait = msUntilNextDay(useClockStore.getState().zone, new Date()) + 500;
      timer = setTimeout(() => {
        refresh();
        schedule();
      }, wait);
    };
    const reread = () => {
      refresh(deviceZone());
      schedule();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") reread();
    };
    schedule();
    window.addEventListener("focus", reread);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", reread);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);
}
