import { SHARED_FERTILE_WINDOWS, SHARED_FORECAST_CYCLES } from "../../constants/cycle-limits.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { Forecast } from "../../types/forecast.ts";
import type { LocalDate } from "../../types/local-date.ts";
import type { UserProfile } from "../../types/profile.ts";
import type {
  FertilityWindowView,
  IdentityView,
  PeriodWindowView,
  PhaseView,
  SupportSignalView,
  ViewWindow,
} from "../../types/shared-views.ts";
import { coarsePhaseOn } from "../cycle/phase-on.ts";
import { addDays, diffDays } from "../date/local-date.ts";
import { toPublicIdentity } from "../profile/profile-rules.ts";

/**
 * Builders for what a person she shares with may see. Each takes only what its scope allows and returns a plain object
 * of dates and words, so a field she never agreed to share cannot slip in. A scope with nothing to say, because the
 * forecast is paused or has no data, gives `null` and the app writes no view.
 */

const hasForecast = (forecast: Forecast) =>
  forecast.status !== "paused" && forecast.status !== "no-data" && forecast.nextStarts.length > 0;

const win = (start: LocalDate, end: LocalDate): ViewWindow => ({ start, end });

/** Everyone with an active share sees her name and avatar, and nothing else about her. */
export function buildIdentityView(profile: UserProfile): IdentityView {
  return { v: 1, ...toPublicIdentity(profile) };
}

/**
 * The next periods as the calendar draws them: the most likely days (her usual length from the median start), and the
 * days around them the start could shift to. The widest range is not shared, as on her own calendar.
 */
export function buildPeriodWindowView(
  forecast: Forecast,
  ownerTz: string,
  nowMs: number,
): PeriodWindowView | null {
  if (!hasForecast(forecast)) return null;
  const length = forecast.period.expectedDays;
  return {
    v: 1,
    cycles: forecast.nextStarts.slice(0, SHARED_FORECAST_CYCLES).map((start) => ({
      likely: win(start.median, addDays(start.median, length - 1)),
      possible: win(
        start.likely.from < start.median ? start.likely.from : start.median,
        addDays(start.likely.to > start.median ? start.likely.to : start.median, length - 1),
      ),
    })),
    irregular: forecast.cycle.tier === "irregular",
    ownerTz,
    updatedAt: nowMs,
  };
}

/** One coarse word for today. */
export function buildPhaseView(
  forecast: Forecast,
  starts: readonly StartRecord[],
  today: LocalDate,
  ownerTz: string,
  nowMs: number,
): PhaseView | null {
  if (!hasForecast(forecast)) return null;
  return {
    v: 1,
    date: today,
    phase: coarsePhaseOn(today, starts, forecast),
    ownerTz,
    updatedAt: nowMs,
  };
}

/** The fertile windows and ovulation ranges, or a flag saying cycles vary too much to give any. */
export function buildFertilityWindowView(
  forecast: Forecast,
  ownerTz: string,
  nowMs: number,
): FertilityWindowView | null {
  if (!hasForecast(forecast)) return null;
  const suppressed = forecast.fertile.suppressed !== null;
  const likely = forecast.fertile.days
    .filter((d) => d.level === "likely")
    .map((d) => d.date)
    .toSorted();
  const windows = suppressed
    ? []
    : forecast.ovulations.slice(0, SHARED_FERTILE_WINDOWS).flatMap((ovulation) => {
        // The run of likely fertile days that ends at or just after this cycle's ovulation.
        const near = likely.filter((d) => Math.abs(diffDays(d, ovulation.median)) <= 7);
        const first = near[0];
        const last = near.at(-1);
        return first && last
          ? [
              {
                ovulation: win(ovulation.likely.from, ovulation.likely.to),
                fertile: win(first, last),
              },
            ]
          : [];
      });
  return { v: 1, windows, suppressed, ownerTz, updatedAt: nowMs };
}

/** "I could use support today", for one day. It carries no reason and no detail. */
export function buildSupportSignalView(today: LocalDate, nowMs: number): SupportSignalView {
  return { v: 1, date: today, expiresAt: nowMs + 24 * 60 * 60 * 1000 };
}
