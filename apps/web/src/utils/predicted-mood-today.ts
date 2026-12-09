import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry } from "@period/core/types/day-entry";
import type { Forecast } from "@period/core/types/forecast";
import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog, PredictedMood } from "@period/core/types/mood";
import { detectPeriodStarts } from "@period/core/utils/cycle/detect-period-starts";
import { moodPhaseOn } from "@period/core/utils/mood/mood-phase";
import { buildMoodProfile } from "@period/core/utils/mood/mood-profile";
import { predictMood } from "@period/core/utils/mood/predict-mood";

/**
 * The mood her own logs lean towards for today's part of her cycle, or `undefined` when she does not track a
 * cycle, there is no forecast yet, or the logs for this part of the cycle do not meet the evidence rule (at least
 * three cycles and eight logs). It is only ever used to choose a colour, and it is never shown as a mood.
 */
export function predictedMoodToday(input: {
  cycle: CycleProfile | null;
  forecast: Forecast | null;
  days: readonly DayEntry[];
  moods: readonly MoodLog[];
  today: LocalDate;
}): PredictedMood | undefined {
  const { cycle, forecast, days, moods, today } = input;
  if (!cycle || !forecast || forecast.cycleDay === null) return undefined;
  const starts = detectPeriodStarts(days, cycle, today);
  const phase = moodPhaseOn(today, starts, forecast, cycle);
  if (!phase) return undefined;
  const profile = buildMoodProfile(moods, starts, cycle);
  return predictMood(profile, phase, forecast.cycleDay) ?? undefined;
}
