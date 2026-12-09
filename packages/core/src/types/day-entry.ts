import type { LocalDate } from "./local-date.ts";

export type Flow = "spotting" | "light" | "medium" | "heavy";

/** The parts of a logged day that the cycle engine reads. */
export interface DayEntry {
  date: LocalDate;
  flow?: Flow;
  /** The person's correction of a wrong guess. */
  startOverride?: "start" | "not-start";
}
