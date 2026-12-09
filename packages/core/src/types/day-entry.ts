import type { LocalDate } from "./local-date.ts";

export type Flow = "spotting" | "light" | "medium" | "heavy";

/** The parts of a logged day that the cycle engine reads. */
export interface DayEntry {
  date: LocalDate;
  flow?: Flow;
  /** The person's correction of a wrong guess. */
  startOverride?: "start" | "not-start";
  /**
   * When she last changed this day, in milliseconds on the clock of the device she used. When two devices changed the
   * same day, the later change wins. Days from before this was kept have none, and lose to any day that has one.
   */
  updatedAt?: number;
}
