import {
  DEFAULT_LUTEAL_DAYS,
  FERTILE_DAYS_BEFORE_OVULATION,
} from "../../constants/cycle-limits.ts";
import { LATE_LUTEAL_DAYS } from "../../constants/mood.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { Forecast } from "../../types/forecast.ts";
import type { LocalDate } from "../../types/local-date.ts";
import type { MoodPhase } from "../../types/mood.ts";
import { diffDays } from "../date/local-date.ts";

/**
 * Which of the five mood-predictor phases day index `dayIndex` (0 = the start date) falls in,
 * inside a cycle of `cycleLength` days: `periodDays` of bleeding, ovulation estimated
 * `lutealDays` before the next start, and the last `LATE_LUTEAL_DAYS` always reading as late
 * luteal regardless of ovulation. Pure day arithmetic, shared by the historical and "today" phase
 * lookups below so the two can never disagree. LLD section 11.
 */
export function phaseAtDayIndex(
  dayIndex: number,
  cycleLength: number,
  periodDays: number,
  lutealDays: number,
): MoodPhase {
  if (dayIndex < periodDays) return "menstrual";
  if (cycleLength - dayIndex <= LATE_LUTEAL_DAYS) return "late-luteal";
  const ovulationIndex = cycleLength - lutealDays;
  const fertileStart = ovulationIndex - FERTILE_DAYS_BEFORE_OVULATION;
  if (dayIndex < fertileStart) return "follicular";
  if (dayIndex <= ovulationIndex) return "fertile";
  return "early-luteal";
}

interface CycleBracket {
  start: StartRecord;
  next: StartRecord;
  /** 0 is the most recent completed cycle in `starts`, counting back. */
  cycleIndex: number;
}

/** The two actual starts bracketing `date`, if any: `starts[i].date <= date < starts[i + 1].date`. */
function bracketCycle(date: LocalDate, starts: readonly StartRecord[]): CycleBracket | null {
  for (let i = starts.length - 2; i >= 0; i -= 1) {
    const start = starts[i]!;
    const next = starts[i + 1]!;
    if (date >= start.date && date < next.date) {
      return { start, next, cycleIndex: starts.length - 2 - i };
    }
  }
  return null;
}

export interface HistoricalPhase {
  phase: MoodPhase;
  /** 0 is the most recent completed cycle, counting back: `buildMoodProfile`'s recency weight. */
  cycleIndex: number;
}

/**
 * The phase a past, fully-elapsed cycle day fell in, from her actual period starts. `null` when
 * `date` is not bracketed by two actual starts: before the first one, or in the open cycle since
 * the last one, where the next start, and so the late-luteal window, is not known yet.
 */
export function historicalMoodPhase(
  date: LocalDate,
  starts: readonly StartRecord[],
  profile: Pick<CycleProfile, "period" | "lutealDays">,
): HistoricalPhase | null {
  const bracket = bracketCycle(date, starts);
  if (!bracket) return null;
  const { start, next, cycleIndex } = bracket;
  const periodDays = start.periodDays ?? profile.period.usual;
  const lutealDays = profile.lutealDays ?? DEFAULT_LUTEAL_DAYS;
  const phase = phaseAtDayIndex(
    diffDays(date, start.date),
    diffDays(next.date, start.date),
    periodDays,
    lutealDays,
  );
  return { phase, cycleIndex };
}

/**
 * Today's phase bucket for the mood predictor. For a day before the last actual start, it is the
 * same historical lookup. For the open cycle since the last start, the cycle length and ovulation
 * are not known yet, so it uses the forecast's median next start and median ovulation instead,
 * the same estimates `phaseOn` and `coarsePhaseOn` use. A cycle running late, past that median,
 * reads as late luteal, same as still waiting for a period that is due any day. `null` only when
 * there is not enough to say: no starts, or the forecast has no next start (paused or no data).
 */
export function moodPhaseOn(
  date: LocalDate,
  starts: readonly StartRecord[],
  forecast: Forecast,
  profile: Pick<CycleProfile, "period" | "lutealDays">,
): MoodPhase | null {
  const last = starts.at(-1);
  if (!last || date < last.date) return historicalMoodPhase(date, starts, profile)?.phase ?? null;

  const next = forecast.nextStarts[0];
  if (!next) return null;
  const cycleLength = diffDays(next.median, last.date);
  const dayIndex = diffDays(date, last.date);

  const periodDays = last.periodDays ?? profile.period.usual;
  // `ovulations[0]` is not always this cycle's: once today is past its fertile window, the
  // forecast carries only the next cycle's. Only an estimate for cycle 0 is usable here.
  const ovulation = forecast.ovulations.find((o) => o.cycle === 0);
  const lutealDays = ovulation
    ? diffDays(next.median, ovulation.median)
    : (profile.lutealDays ?? DEFAULT_LUTEAL_DAYS);
  return phaseAtDayIndex(dayIndex, cycleLength, periodDays, lutealDays);
}
