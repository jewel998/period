import { MOOD_CATEGORIES } from "../../constants/avatars.ts";
import { HISTORY_CYCLES } from "../../constants/cycle-limits.ts";
import { MOOD_PHASES, MOOD_RECENCY_HALF_LIFE_CYCLES } from "../../constants/mood.ts";
import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { CycleProfile } from "../../types/cycle-profile.ts";
import type { MoodLog, MoodPhase, MoodProfile } from "../../types/mood.ts";
import type { MoodCategory } from "../../types/profile.ts";
import { categorizeMood } from "./categorize-mood.ts";
import { historicalMoodPhase } from "./mood-phase.ts";

function emptyShare(): Record<MoodCategory, number> {
  return Object.fromEntries(MOOD_CATEGORIES.map((category) => [category, 0])) as Record<
    MoodCategory,
    number
  >;
}

/**
 * Groups every past mood log by where in her cycle it fell, from her last `HISTORY_CYCLES` actual
 * period starts (the same recency window the cycle estimate uses). Each entry is weighted by
 * recency, with a half-life of `MOOD_RECENCY_HALF_LIFE_CYCLES` cycles, so a stale pattern fades as
 * fresher logs arrive. A log outside that window, or in the open cycle since the last start, is
 * not counted: there is no "where it fell" for it yet. Cost is O(L) for L entries in `days`. LLD
 * section 11.
 */
export function buildMoodProfile(
  days: readonly MoodLog[],
  starts: readonly StartRecord[],
  profile: Pick<CycleProfile, "period" | "lutealDays">,
): MoodProfile {
  const window = starts.slice(-(HISTORY_CYCLES + 1));
  const share = new Map<MoodPhase, Record<MoodCategory, number>>(
    MOOD_PHASES.map((phase) => [phase, emptyShare()]),
  );
  const entries = new Map<MoodPhase, number>(MOOD_PHASES.map((phase) => [phase, 0]));
  const cycles = new Map<MoodPhase, Set<number>>(MOOD_PHASES.map((phase) => [phase, new Set()]));

  for (const log of days) {
    const found = historicalMoodPhase(log.date, window, profile);
    if (!found) continue;
    const { phase, cycleIndex } = found;
    const weight = 2 ** (-cycleIndex / MOOD_RECENCY_HALF_LIFE_CYCLES);
    const phaseShare = share.get(phase)!;
    phaseShare[categorizeMood(log)] += weight;
    entries.set(phase, entries.get(phase)! + 1);
    cycles.get(phase)!.add(cycleIndex);
  }

  return Object.fromEntries(
    MOOD_PHASES.map((phase) => {
      const phaseShare = share.get(phase)!;
      const total = MOOD_CATEGORIES.reduce((sum, category) => sum + phaseShare[category], 0);
      const normalized =
        total > 0
          ? (Object.fromEntries(
              MOOD_CATEGORIES.map((category) => [category, phaseShare[category] / total]),
            ) as Record<MoodCategory, number>)
          : phaseShare;
      return [
        phase,
        { share: normalized, cycles: cycles.get(phase)!.size, entries: entries.get(phase)! },
      ];
    }),
  ) as MoodProfile;
}
