import { useAgeGateStore } from "../stores/age-gate-store.ts";
import type { YearMonth } from "../types/year-month.ts";

/** Today's month in the device's time zone. Only used for the age check. */
function currentYearMonth(): YearMonth {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function useAgeGate() {
  const status = useAgeGateStore((s) => s.status);
  const pass = useAgeGateStore((s) => s.pass);
  const block = useAgeGateStore((s) => s.block);
  return { status, pass, block, today: currentYearMonth() };
}
