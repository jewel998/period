/**
 * Every number the prediction engine uses, in one place. See docs/PREDICTION.md for the evidence
 * behind each one. "Research" means a published figure. "Default" means an engineering choice that
 * the backtest in `utils/simulate` checks but real data has not validated.
 */

// --- Plausible ranges ---------------------------------------------------------------------------
/** Shortest interval treated as a cycle. Below it, a start is probably spotting. Default. */
export const MIN_CYCLE_DAYS = 10;
/** Longest interval treated as a cycle. Default. */
export const MAX_CYCLE_DAYS = 180;
/** Bleeding longer than this is out of range (Clue treats over 10 as an outlier). Default. */
export const MAX_PERIOD_DAYS = 14;

// --- Unknown-person defaults (Bull 2019 mean 29.3 and median about 28, FIGO 2018 24 to 38) -----
export const DEFAULT_CYCLE = { shortest: 24, usual: 28, longest: 38 } as const;
/** FIGO 2018 normal bleeding is up to 8 days, ACOG 2 to 7. */
export const DEFAULT_PERIOD = { shortest: 3, usual: 5, longest: 8 } as const;
/** Bull 2019: mean luteal phase 12.4 days (95% range 7 to 17). Not 14. */
export const DEFAULT_LUTEAL_DAYS = 12;
export const LUTEAL_RANGE = { min: 10, max: 18 } as const;

// --- Blending the person's own ranges with her history -----------------------------------------
/** Worth of the profile in cycles, by regularity. Default. */
export const PRIOR_CYCLES: Record<string, number> = {
  regular: 4,
  varies: 2,
  "very-irregular": 1,
  unknown: 0.5,
};
export const PERIOD_PRIOR_CYCLES = 2;
/** A stated range of shortest to longest spans about this many standard deviations. Default. */
export const RANGE_IN_SIGMAS = 3.5;
/** How many recent valid cycles feed the estimate, and how fast older ones fade. Default. */
export const HISTORY_CYCLES = 6;
export const RECENCY_DECAY = 0.85;
/** Day resolution and noise floor. A person's own spread is rarely below this. Default. */
export const MIN_CYCLE_SIGMA = 1;
export const MIN_PERIOD_SIGMA = 0.5;
/** Consistent with the normal-consistency constant for MAD. */
export const MAD_TO_SIGMA = 1.4826;
/** Perimenopause cycles vary more. Default. */
export const PERIMENOPAUSE_SIGMA_FACTOR = 1.5;

// --- Shape of the cycle-length distribution -----------------------------------------------------
/** Right skew: upper side is wider than the lower. Bull 2019 and Li 2022 show long tails. Default. */
export const SKEW = 0.15;
/** Share of probability given to a much wider component, so one odd cycle does not surprise. */
export const TAIL_WEIGHT = 0.05;
export const TAIL_SIGMA_FACTOR = 3;
/** The fewest cycles ahead start dates are forecast, whatever her cycle length. */
export const FORECAST_CYCLES = 3;
/** How far ahead the forecast reaches, so she can plan: about six months. A cycle is forecast while its median start falls inside. */
export const FORECAST_HORIZON_DAYS = 183;
/** The most cycles forecast, however short her cycles are. */
export const FORECAST_MAX_CYCLES = 12;
/** How many cycles a partner's or guardian's period view carries, and how many fertile windows its fertility view carries. */
export const SHARED_FORECAST_CYCLES = 3;
export const SHARED_FERTILE_WINDOWS = 2;
/**
 * What the calendar draws for the periods after the next one. A band is drawn only while the chances are narrow enough
 * for it to mean something, and the next period is always drawn in full. From the backtest (docs/PREDICTION.md, section 7)
 * a typical person's middle-half range is 7.6 days wide two periods ahead, 10 three ahead and 18 six ahead. Defaults.
 *
 * The best-guess run (her usual length from the median start) is drawn when the middle half spans at most this many days:
 */
export const CALENDAR_RUN_MAX_SPAN_DAYS = 6;
/** The days the start could shift to are drawn when the middle half spans at most this many days. */
export const CALENDAR_BAND_MAX_SPAN_DAYS = 8;
/** The widest band, the middle nine in ten, is drawn when it spans at most this many days. */
export const CALENDAR_WIDEST_MAX_SPAN_DAYS = 16;

// --- Intervals, missed logs (Li 2022) -----------------------------------------------------------
/** An interval this many times the usual length or more is a candidate for an unlogged period. */
export const MISSED_LOG_RATIO = 1.6;
/** How close to a whole multiple of the usual length an interval must be to suggest a skipped log. */
export const MISSED_LOG_TOLERANCE = 0.4;
/** An interval under this share of the usual length, and under 21 days, is probably spotting. */
export const SHORT_INTERVAL_RATIO = 0.6;
export const SHORT_INTERVAL_DAYS = 21;

// --- Regularity tiers. Range is about 3.3 sigma, FIGO 2018 normal variation is up to 7 to 9 days
export const REGULAR_SIGMA = 2.1;
export const VARIABLE_SIGMA = 4;

// --- Ovulation and the fertile window (Wilcox 2000, Wilcox 1995) -------------------------------
/** Fertile days before ovulation, plus the day of ovulation itself. */
export const FERTILE_DAYS_BEFORE_OVULATION = 5;
/** Spread of the luteal phase within one person. Default. */
export const LUTEAL_SIGMA = 1.5;
/** Uncertainty about her own average luteal length when she has not set it. Default. */
export const LUTEAL_MEAN_SIGMA = 1.5;
export const LUTEAL_MEAN_SIGMA_SET = 1;
/** Follicular spread is at least this share of the cycle spread. Default. */
export const MIN_FOLLICULAR_SHARE = 0.5;
/** Ovulation is never earlier than this many days after the period ends. Default. */
export const MIN_DAYS_AFTER_PERIOD = 2;
/** Probability that a day is fertile at which it is labelled likely, and possible. Default. */
export const FERTILE_LIKELY = 0.5;
export const FERTILE_POSSIBLE = 0.15;
/** Below this peak probability the window is too vague to show. Default. */
export const FERTILE_MIN_PEAK = 0.3;
/**
 * A window for a cycle two or more ahead needs a day that is likely, a chance of 50% or more, to be drawn at all. Far
 * out the chances are spread thin, and a window of nothing but possible days would shade the calendar for no use.
 * The current cycle and the next keep the lower limit above. Default.
 */
export const FERTILE_MIN_PEAK_LATER = 0.5;
/** How many cycles from now keep the lower limit: this one and the next. */
export const FERTILE_NEAR_CYCLES = 1;
/** Valid cycles needed before the fertile window is shown without a regularity statement. */
export const FERTILE_MIN_CYCLES = 2;
// --- Quantiles shown to the person --------------------------------------------------------------
export const LIKELY_QUANTILES = [0.25, 0.75] as const;
export const POSSIBLE_QUANTILES = [0.05, 0.95] as const;

// --- Periods that were due and never logged ---------------------------------------------------
/**
 * When a period is due, passes the end of its "possible" range, and nothing was logged, the engine
 * assumes it happened on its median date and forecasts onward from there. At most this many in a
 * row: after that the person has been away too long for a guess, and the app asks her instead.
 */
export const MAX_ASSUMED_STARTS = 2;

// --- Late periods -------------------------------------------------------------------------------
/** If less than this probability is left at or after today, the period is late. */
export const LATE_MASS = 0.05;

// --- Confidence ---------------------------------------------------------------------------------
export const HIGH_CONFIDENCE_CYCLES = 6;
export const MEDIUM_CONFIDENCE_CYCLES = 3;

// --- Retention ----------------------------------------------------------------------------------
/** Starts kept in the pattern document. About three years of cycles. */
export const PATTERN_MAX_STARTS = 36;

// --- What a person may enter in setup and settings -----------------------------------------------
/** The ranges the setup screen allows. A value outside them is refused, not clamped silently. */
export const SETUP_LIMITS = {
  cycle: { min: 15, max: 120 },
  period: { min: 1, max: MAX_PERIOD_DAYS },
  bleedGapTolerance: { min: 0, max: 4 },
} as const;
