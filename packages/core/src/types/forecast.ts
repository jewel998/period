import type { CycleMode } from "./cycle-profile.ts";
import type { LocalDate } from "./local-date.ts";

export type ForecastStatus = "ok" | "late" | "maybe-missed" | "paused" | "no-data";
export type Confidence = "high" | "medium" | "low";
export type RegularityTier = "regular" | "variable" | "irregular";

export interface DateRange {
  from: LocalDate;
  to: LocalDate;
}

/** One predicted period start. `likely` covers about half the probability, `possible` about 90%. */
export interface StartForecast {
  /** 1 is the next period, 2 the one after. */
  cycle: number;
  median: LocalDate;
  likely: DateRange;
  possible: DateRange;
}

export type FertileSuppression =
  | "mode"
  | "irregular"
  | "not-enough-data"
  | "too-uncertain"
  | "late";

export interface FertileDay {
  date: LocalDate;
  /** Chance that this day is inside the fertile window (five days before ovulation, and the day). */
  probability: number;
  /** `likely` is a chance of 50% or more, or, when her cycles vary so much that no day gets there, the days nearest the best one. */
  level: "likely" | "possible";
}

export interface OvulationForecast {
  /** 0 is the current cycle, 1 the next. */
  cycle: number;
  median: LocalDate;
  likely: DateRange;
  possible: DateRange;
}

export type PromptKind = "missed-log" | "long-gap" | "short" | "assumed-start";

/** A question for the person. Her answer is stored as an interval note. */
export interface Prompt {
  kind: PromptKind;
  /** The later start of the odd interval: the key for the note. */
  at: LocalDate;
  length: number;
}

/** Why the forecast looks the way it does. The UI maps each code to a translated sentence. */
export type ReasonCode =
  | "no-starts"
  | "pregnant"
  | "few-cycles"
  | "leans-on-profile"
  | "skipped-excluded"
  | "late"
  | "assumed-start"
  | "maybe-missed"
  | "variable"
  | "irregular"
  | "contraception"
  | "perimenopause"
  | "luteal-default"
  | "fertile-hidden"
  | "fertile-uncertain";

export interface Reason {
  code: ReasonCode;
  params?: Record<string, number | string>;
}

/** A period that was due, was never logged, and is treated as having happened. Never stored. */
export interface AssumedPeriod {
  /** The date the engine assumes it started: the median of the cycle that was due. */
  start: LocalDate;
  /** The assumed bleeding days, as many as her expected period length. */
  days: LocalDate[];
}

export interface Forecast {
  asOf: LocalDate;
  status: ForecastStatus;
  mode: CycleMode;
  /** The last period she actually logged. Every statistic is computed from logged periods only. */
  lastStart: LocalDate | null;
  /** The start that forecasts count from: the last logged one, or the last assumed one. */
  anchor: { date: LocalDate; kind: "logged" | "assumed" } | null;
  /** Due periods that were not logged, oldest first. Empty when the last log is current. */
  assumed: AssumedPeriod[];
  /** Day 1 is the first day of the period. */
  cycleDay: number | null;
  cycle: {
    median: number;
    sigma: number;
    tier: RegularityTier;
    validCycles: number;
    skippedIntervals: number;
  };
  period: { expectedDays: number; minDays: number; maxDays: number };
  nextStarts: StartForecast[];
  ovulations: OvulationForecast[];
  fertile: { suppressed: FertileSuppression | null; days: FertileDay[] };
  late: { days: number } | null;
  confidence: Confidence;
  prompts: Prompt[];
  reasons: Reason[];
}
