import type { LocalDate } from "./local-date.ts";
import type { PublicIdentity } from "./profile.ts";

/** A run of civil dates, both ends included. */
export type ViewWindow = {
  start: LocalDate;
  end: LocalDate;
};

/**
 * What a person with the `period-window` scope sees: for each of the next periods, the days it most likely falls on and
 * the days around them it could shift to. Dates only, in the owner's zone.
 */
export type PeriodWindowView = {
  v: 1;
  cycles: { likely: ViewWindow; possible: ViewWindow }[];
  irregular: boolean;
  ownerTz: string;
  updatedAt: number;
};

/** What a person with the `phase` scope sees: one coarse word for today. Never fertile, never more detailed. */
export type PhaseView = {
  v: 1;
  date: LocalDate;
  phase: "menstrual" | "premenstrual" | "between";
  ownerTz: string;
  updatedAt: number;
};

/** What a person with the `fertility-window` scope sees. `suppressed` is true when cycles vary too much to say. */
export type FertilityWindowView = {
  v: 1;
  windows: { ovulation: ViewWindow; fertile: ViewWindow }[];
  suppressed: boolean;
  ownerTz: string;
  updatedAt: number;
};

/** What a person with the `support-signal` scope sees: that she asked for support today, and nothing else. */
export type SupportSignalView = {
  v: 1;
  date: LocalDate;
  expiresAt: number;
};

/** The name and avatar every active viewer sees. It is `PublicIdentity` with a version. */
export type IdentityView = PublicIdentity & { v: 1 };
