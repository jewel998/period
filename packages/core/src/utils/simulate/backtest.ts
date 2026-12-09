import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { defaultProfile } from "../cycle/default-profile.ts";
import { predictNext } from "../cycle/predict-next.ts";
import { addDays, diffDays } from "../date/local-date.ts";
import { median } from "../stats/robust.ts";
import { loggedStarts, simulateCycles, type PersonaSpec } from "./persona.ts";

export interface BacktestResult {
  persona: string;
  /** Predictions evaluated. */
  samples: number;
  /** Mean and median absolute error of the next start, in days. */
  maeModel: number;
  medianAeModel: number;
  maeMeanLast3: number;
  maeMedianLast6: number;
  maeProfileOnly: number;
  /** Share of true next starts inside the likely (about 50%) and possible (about 90%) range. */
  coverageLikely: number;
  coverageStartPossible: number;
  /** Share of cycles where a fertile window was shown. */
  shown: number;
  /** Of cycles with a window shown: share of true ovulation days inside the possible range. */
  ovulationCoverage: number;
  /** Of cycles with a window shown: share of true fertile days that were highlighted at all. */
  fertileRecall: number;
  /** Of highlighted days labelled likely: share that were truly fertile. */
  likelyPrecision: number;
  /** Mean number of highlighted days per window shown. */
  daysShown: number;
}

export interface BacktestOptions {
  cycles?: number;
  seeds?: number;
  /** Profile given to the engine. Default is "knows nothing". */
  profile?: CycleProfile;
  warmup?: number;
}

const mean = (xs: number[]) => (xs.length === 0 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length);

/**
 * Walk through a simulated person's history. On the second day of each cycle, predict the next
 * start and the fertile window from only what she had logged by then, and score against the truth.
 */
export function backtest(spec: PersonaSpec, options: BacktestOptions = {}): BacktestResult {
  const { cycles: total = 24, seeds = 40, warmup = 3 } = options;
  const profile = options.profile ?? defaultProfile();
  const errModel: number[] = [];
  const errMean3: number[] = [];
  const errMedian6: number[] = [];
  const errProfile: number[] = [];
  let likely = 0;
  let possible = 0;
  let windows = 0;
  let evaluated = 0;
  let ovCovered = 0;
  let fertileTrue = 0;
  let fertileHit = 0;
  let likelyDays = 0;
  let likelyCorrect = 0;
  let daysShown = 0;

  for (let seed = 1; seed <= seeds; seed += 1) {
    const truth = simulateCycles(spec, total, seed * 7919);
    for (let i = warmup; i < truth.length - 1; i += 1) {
      const current = truth[i]!;
      const upcoming = truth[i + 1]!;
      if (!current.logged || !upcoming.logged) continue;
      const today: LocalDate = addDays(current.start, 1);
      const starts = loggedStarts(truth, today);
      const lengths = starts.slice(1).map((s, j) => diffDays(s.date, starts[j]!.date));
      const actual = diffDays(upcoming.start, current.start);

      const forecast = predictNext({ starts, notes: {}, profile, today });
      const first = forecast.nextStarts[0]!;
      evaluated += 1;
      errModel.push(Math.abs(diffDays(first.median, current.start) - actual));
      errMean3.push(Math.abs(mean(lengths.slice(-3)) - actual));
      errMedian6.push(Math.abs(median(lengths.slice(-6)) - actual));
      errProfile.push(Math.abs(profile.cycle.usual - actual));
      if (upcoming.start >= first.likely.from && upcoming.start <= first.likely.to) likely += 1;
      if (upcoming.start >= first.possible.from && upcoming.start <= first.possible.to) {
        possible += 1;
      }

      const ovulation = forecast.ovulations.find((o) => o.cycle === 0);
      if (forecast.fertile.suppressed === null && ovulation) {
        windows += 1;
        const trueOvulation = addDays(current.start, current.follicular);
        if (trueOvulation >= ovulation.possible.from && trueOvulation <= ovulation.possible.to) {
          ovCovered += 1;
        }
        const shown = new Map(
          forecast.fertile.days
            .filter((d) => d.date < upcoming.start)
            .map((d) => [d.date, d.level] as const),
        );
        let truly = 0;
        for (let k = 0; k <= 5; k += 1) {
          const day = addDays(trueOvulation, -k);
          if (day < today) continue; // Already past on the day of the forecast.
          truly += 1;
          if (shown.has(day)) fertileHit += 1;
        }
        fertileTrue += truly;
        daysShown += shown.size;
        for (const [date, level] of shown) {
          if (level !== "likely") continue;
          likelyDays += 1;
          if (date <= trueOvulation && date >= addDays(trueOvulation, -5)) likelyCorrect += 1;
        }
      }
    }
  }
  return {
    persona: spec.name,
    samples: evaluated,
    maeModel: mean(errModel),
    medianAeModel: median(errModel),
    maeMeanLast3: mean(errMean3),
    maeMedianLast6: mean(errMedian6),
    maeProfileOnly: mean(errProfile),
    coverageLikely: likely / evaluated,
    coverageStartPossible: possible / evaluated,
    shown: windows / evaluated,
    ovulationCoverage: ovCovered / windows,
    fertileRecall: fertileHit / fertileTrue,
    likelyPrecision: likelyDays === 0 ? NaN : likelyCorrect / likelyDays,
    daysShown: daysShown / windows,
  };
}
