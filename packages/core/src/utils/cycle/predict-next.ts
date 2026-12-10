import {
  DEFAULT_LUTEAL_DAYS,
  FERTILE_DAYS_BEFORE_OVULATION,
  FERTILE_LIKELY,
  FERTILE_MIN_CYCLES,
  FERTILE_MIN_PEAK,
  FERTILE_MIN_PEAK_LATER,
  FERTILE_NEAR_CYCLES,
  FERTILE_POSSIBLE,
  FORECAST_CYCLES,
  FORECAST_HORIZON_DAYS,
  FORECAST_MAX_CYCLES,
  HIGH_CONFIDENCE_CYCLES,
  LATE_MASS,
  LIKELY_QUANTILES,
  LUTEAL_MEAN_SIGMA,
  LUTEAL_MEAN_SIGMA_SET,
  LUTEAL_SIGMA,
  MAX_ASSUMED_STARTS,
  MAX_CYCLE_DAYS,
  MAX_PERIOD_DAYS,
  MEDIUM_CONFIDENCE_CYCLES,
  MIN_CYCLE_DAYS,
  MIN_DAYS_AFTER_PERIOD,
  MIN_FOLLICULAR_SHARE,
  MISSED_LOG_RATIO,
  POSSIBLE_QUANTILES,
  SKEW,
  TAIL_SIGMA_FACTOR,
  TAIL_WEIGHT,
} from "../../constants/cycle-limits.ts";
import type { IntervalNote, StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type {
  AssumedPeriod,
  Confidence,
  DateRange,
  FertileDay,
  FertileSuppression,
  Forecast,
  OvulationForecast,
  Prompt,
  Reason,
  StartForecast,
} from "../../types/forecast.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays, diffDays } from "../date/local-date.ts";
import {
  convolve,
  massBetween,
  mix,
  quantile,
  splitNormalPmf,
  truncateBelow,
  type Pmf,
} from "../stats/pmf.ts";
import { classifyIntervals, referenceLength } from "./classify-intervals.ts";
import { priorWeight } from "./default-profile.ts";
import { estimateCycle, estimatePeriod } from "./estimate-cycle.ts";

export interface PredictInput {
  starts: readonly StartRecord[];
  notes: Readonly<Record<LocalDate, IntervalNote>>;
  profile: CycleProfile;
  today: LocalDate;
}

/** A skewed bell with a thin, wide tail, so one strange cycle does not make the model certain. */
function lengthPmf(centre: number, sigma: number, min: number, max: number): Pmf {
  const body = splitNormalPmf(centre, sigma * (1 - SKEW), sigma * (1 + SKEW), min, max);
  const wide = sigma * TAIL_SIGMA_FACTOR;
  const tail = splitNormalPmf(centre, wide * (1 - SKEW), wide * (1 + SKEW), min, max);
  return mix(body, 1 - TAIL_WEIGHT, tail, TAIL_WEIGHT);
}

/** A bell around zero, for the part of the doubt that every cycle shares. */
function sharedDoubtPmf(sd: number): Pmf {
  const reach = Math.ceil(4 * sd);
  return splitNormalPmf(0, sd, sd, -reach, reach);
}

/** A last resort when almost no probability is left: each further day is a bit less likely. */
function geometricFrom(first: number): Pmf {
  const p = Array.from({ length: 60 }, (_, i) => 0.9 ** i);
  const sum = p.reduce((a, b) => a + b, 0);
  return { offset: first, p: p.map((v) => v / sum) };
}

function range(from: LocalDate, pmf: Pmf, [lo, hi]: readonly [number, number]): DateRange {
  return { from: addDays(from, quantile(pmf, lo)), to: addDays(from, quantile(pmf, hi)) };
}

function empty(input: PredictInput, status: Forecast["status"], reasons: Reason[]): Forecast {
  const { profile, today } = input;
  return {
    asOf: today,
    status,
    mode: profile.mode,
    lastStart: input.starts.at(-1)?.date ?? null,
    anchor: null,
    assumed: [],
    cycleDay: null,
    cycle: {
      median: profile.cycle.usual,
      sigma: 0,
      tier: "irregular",
      validCycles: 0,
      skippedIntervals: 0,
    },
    period: {
      expectedDays: profile.period.usual,
      minDays: profile.period.shortest,
      maxDays: profile.period.longest,
    },
    nextStarts: [],
    ovulations: [],
    fertile: { suppressed: "mode", days: [] },
    late: null,
    confidence: "low",
    prompts: [],
    reasons,
  };
}

/**
 * The forecast for one person on one day. Pure: the same input always gives the same output.
 * Method and evidence: docs/PREDICTION.md.
 */
export function predictNext(input: PredictInput): Forecast {
  const { starts, notes, profile, today } = input;
  if (profile.mode === "pregnant") return empty(input, "paused", [{ code: "pregnant" }]);
  const last = starts.at(-1);
  if (!last) return empty(input, "no-data", [{ code: "no-starts" }]);

  const intervals = classifyIntervals(starts, notes, profile);
  const cycle = estimateCycle(intervals, profile);
  const period = estimatePeriod(starts, profile);
  const reasons: Reason[] = [];

  // Doubt about the estimates themselves widens the spread, most when there is little history.
  const n0 = profile.learning === "profile-only" ? 1 : priorWeight(profile);
  const sigma = cycle.sigma * Math.sqrt(1 + 3 / (n0 + cycle.count));

  // Where a next start falls, before anything is known about today. Built from LOGGED periods only.
  const prior = lengthPmf(cycle.centre, sigma, MIN_CYCLE_DAYS, MAX_CYCLE_DAYS);

  // A period that was due and never logged is assumed to have happened on its median date, and the
  // forecast moves on from there. Nothing is stored and no statistic uses an assumed date. Her
  // answer "it has not come yet" (a `not-started` note on that date) stops the assumption.
  const assumed: AssumedPeriod[] = [];
  let anchorDate = last.date;
  while (assumed.length < MAX_ASSUMED_STARTS) {
    const due = addDays(anchorDate, Math.round(cycle.centre));
    const stillOpen = truncateBelow(prior, Math.max(diffDays(today, anchorDate), 1)).kept;
    if (stillOpen >= LATE_MASS || notes[due] === "not-started" || due > today) break;
    assumed.push({
      start: due,
      days: Array.from({ length: Math.round(period.centre) }, (_, i) => addDays(due, i)),
    });
    anchorDate = due;
  }
  if (assumed.length > 0) {
    reasons.push({ code: "assumed-start", params: { count: assumed.length } });
  }

  const elapsed = diffDays(today, anchorDate);
  const cut = truncateBelow(prior, Math.max(elapsed, 1));
  const late = cut.kept < LATE_MASS;
  const next: Pmf = cut.kept < 1e-9 ? geometricFrom(Math.max(elapsed, 1)) : cut.pmf;

  const reference = referenceLength(intervals, profile);
  const maybeMissed = late && elapsed >= MISSED_LOG_RATIO * reference;
  const status: Forecast["status"] = maybeMissed ? "maybe-missed" : late ? "late" : "ok";
  if (late) reasons.push({ code: maybeMissed ? "maybe-missed" : "late" });

  // Start dates reach about six months ahead. Each cycle adds its own variation, which averages out, and the doubt about
  // her usual length, which does not: if the estimate is a day short it is a day short every cycle, so that part adds up
  // with the number of cycles. The spread above counted it once per cycle, which is right for the next period and too
  // narrow for later ones, so the rest is added here. For the next period nothing is added.
  const centreDoubt = cycle.sigma * Math.sqrt(3 / (n0 + cycle.count));
  const horizonEnd = addDays(today, FORECAST_HORIZON_DAYS);
  const nextStarts: StartForecast[] = [];
  const startPmfs: Pmf[] = [];
  let cumulative = next;
  for (let k = 1; k <= FORECAST_MAX_CYCLES; k += 1) {
    if (k > 1) cumulative = convolve(cumulative, prior);
    const shared = centreDoubt * Math.sqrt(k * (k - 1));
    const pmf = shared < 0.3 ? cumulative : convolve(cumulative, sharedDoubtPmf(shared));
    const median = addDays(anchorDate, quantile(pmf, 0.5));
    // Past the third period, an irregular cycle is not forecast at all: the backtest shows the ranges stop holding.
    if (k > FORECAST_CYCLES && (median > horizonEnd || cycle.tier === "irregular")) break;
    startPmfs.push(pmf);
    nextStarts.push({
      cycle: k,
      median,
      likely: range(anchorDate, pmf, LIKELY_QUANTILES),
      possible: range(anchorDate, pmf, POSSIBLE_QUANTILES),
    });
  }

  // --- Ovulation and the fertile window --------------------------------------------------------
  let suppressed: FertileSuppression | null = null;
  if (profile.mode !== "normal") suppressed = "mode";
  else if (cycle.tier === "irregular") suppressed = "irregular";
  else if (
    cycle.count < FERTILE_MIN_CYCLES &&
    profile.regularity !== "regular" &&
    profile.regularity !== "varies"
  ) {
    suppressed = "not-enough-data";
  } else if (late) suppressed = "late";

  const fertileByDate = new Map<LocalDate, FertileDay>();
  const ovulations: OvulationForecast[] = [];
  if (suppressed === null) {
    const luteal = profile.lutealDays ?? DEFAULT_LUTEAL_DAYS;
    const meanDoubt = profile.lutealDays === null ? LUTEAL_MEAN_SIGMA : LUTEAL_MEAN_SIGMA_SET;
    // Cycle length varies mostly in the follicular phase, so most of the spread belongs to it.
    const follicularVar =
      Math.max(sigma ** 2 - LUTEAL_SIGMA ** 2, MIN_FOLLICULAR_SHARE * sigma ** 2) + meanDoubt ** 2;
    const sigmaF = Math.sqrt(follicularVar);
    const earliest = Math.round(period.centre) + MIN_DAYS_AFTER_PERIOD;
    const centreF = Math.max(cycle.centre - luteal, earliest);
    const follicular = truncateBelow(
      splitNormalPmf(centreF, sigmaF * (1 - SKEW), sigmaF * (1 + SKEW), 1, MAX_CYCLE_DAYS),
      earliest,
    ).pmf;

    let hidden = true;
    // The window of every cycle in the horizon. The farther ones are spread so wide that they fall below the least peak
    // chance and are left out, which is how the forecast says it does not know.
    for (let k = 0; k <= startPmfs.length; k += 1) {
      const startPmf = startPmfs[k - 1];
      const ovulation = k === 0 || !startPmf ? follicular : convolve(startPmf, follicular);
      let peak = 0;
      const days: FertileDay[] = [];
      for (let d = ovulation.offset - 1; d <= ovulation.offset + ovulation.p.length; d += 1) {
        const probability = massBetween(ovulation, d, d + FERTILE_DAYS_BEFORE_OVULATION);
        peak = Math.max(peak, probability);
        if (d < elapsed || probability < FERTILE_POSSIBLE) continue;
        days.push({
          date: addDays(anchorDate, d),
          probability,
          level: probability >= FERTILE_LIKELY ? "likely" : "possible",
        });
      }
      const leastPeak = k <= FERTILE_NEAR_CYCLES ? FERTILE_MIN_PEAK : FERTILE_MIN_PEAK_LATER;
      if (peak < leastPeak || days.length === 0) continue;
      hidden = false;
      // Windows of neighbouring cycles can overlap when they are wide. A day keeps its higher chance.
      for (const day of days) {
        const known = fertileByDate.get(day.date);
        if (!known || known.probability < day.probability) fertileByDate.set(day.date, day);
      }
      ovulations.push({
        cycle: k,
        median: addDays(anchorDate, quantile(ovulation, 0.5)),
        likely: range(anchorDate, ovulation, LIKELY_QUANTILES),
        possible: range(anchorDate, ovulation, POSSIBLE_QUANTILES),
      });
    }
    if (hidden) suppressed = "too-uncertain";
    if (profile.lutealDays === null)
      reasons.push({ code: "luteal-default", params: { days: luteal } });
  }
  const fertileDays = [...fertileByDate.values()].toSorted((a, b) => a.date.localeCompare(b.date));
  if (suppressed !== null) reasons.push({ code: "fertile-hidden", params: { why: suppressed } });

  // --- Confidence, prompts, reasons ------------------------------------------------------------
  let confidence: Confidence = "low";
  if (cycle.count >= HIGH_CONFIDENCE_CYCLES && cycle.tier === "regular") confidence = "high";
  else if (cycle.count >= MEDIUM_CONFIDENCE_CYCLES && cycle.tier !== "irregular")
    confidence = "medium";

  if (assumed.length > 0) confidence = confidence === "high" ? "medium" : "low";

  const flagged = intervals.filter((i) => i.flag !== null);
  const prompts: Prompt[] = intervals
    .slice(-8)
    .filter((i) => i.flag === "missed-log" || i.flag === "long-gap" || i.flag === "short")
    .map((i) => ({ kind: i.flag as Prompt["kind"], at: i.to, length: i.length }));
  for (const a of assumed) {
    prompts.push({ kind: "assumed-start", at: a.start, length: diffDays(today, last.date) });
  }
  if (flagged.length > 0)
    reasons.push({ code: "skipped-excluded", params: { count: flagged.length } });
  if (cycle.count < MEDIUM_CONFIDENCE_CYCLES)
    reasons.push({ code: "few-cycles", params: { count: cycle.count } });
  if (cycle.count < MEDIUM_CONFIDENCE_CYCLES || profile.learning === "profile-only") {
    reasons.push({ code: "leans-on-profile" });
  }
  if (cycle.tier === "variable") reasons.push({ code: "variable" });
  if (cycle.tier === "irregular") reasons.push({ code: "irregular" });
  if (profile.mode === "hormonal-contraception") reasons.push({ code: "contraception" });
  if (profile.mode === "perimenopause") reasons.push({ code: "perimenopause" });

  const periodSigma = period.sigma;
  return {
    asOf: today,
    status,
    mode: profile.mode,
    lastStart: last.date,
    anchor: { date: anchorDate, kind: assumed.length > 0 ? "assumed" : "logged" },
    assumed,
    cycleDay: elapsed + 1,
    cycle: {
      median: cycle.centre,
      sigma: cycle.sigma,
      tier: cycle.tier,
      validCycles: cycle.count,
      skippedIntervals: flagged.length,
    },
    period: {
      expectedDays: Math.round(period.centre),
      minDays: Math.max(1, Math.round(period.centre - 1.645 * periodSigma)),
      maxDays: Math.min(MAX_PERIOD_DAYS, Math.round(period.centre + 1.645 * periodSigma)),
    },
    nextStarts,
    ovulations,
    fertile: { suppressed, days: fertileDays },
    late: late ? { days: Math.max(0, elapsed - Math.round(cycle.centre)) } : null,
    confidence,
    prompts,
    reasons,
  };
}
