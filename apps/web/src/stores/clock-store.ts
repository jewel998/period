import type { LocalDate } from "@period/core/types/local-date";
import { todayIn } from "@period/core/utils/date/local-date";
import { create } from "zustand";

type ClockState = {
  /** Today's civil date in `zone`. */
  today: LocalDate;
  /** The IANA zone "today" is read in. */
  zone: string;
  /** Reads the date again. Call it at midnight, when the app returns to the front, and on a zone change. */
  refresh: (zone?: string, now?: Date) => void;
};

/** The device's current time zone, as an IANA id. */
export function deviceZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** Today's date and zone. It holds civil dates only, so no instant is ever stored. */
export const useClockStore = create<ClockState>()((set) => {
  const zone = deviceZone();
  return {
    today: todayIn(zone),
    zone,
    refresh: (nextZone = deviceZone(), now = new Date()) =>
      set({ zone: nextZone, today: todayIn(nextZone, now) }),
  };
});
