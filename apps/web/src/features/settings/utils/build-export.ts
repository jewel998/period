import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry } from "@period/core/types/day-entry";
import type { MoodLog } from "@period/core/types/mood";
import type { UserProfile } from "@period/core/types/profile";

/** Everything the app keeps about a person on this device, in one readable file. */
export interface DataExport {
  app: "period";
  /** Bumped if the shape of this file changes. */
  version: 1;
  exportedAt: string;
  profile: UserProfile | null;
  cycleProfile: CycleProfile | null;
  days: readonly DayEntry[];
  moods: readonly MoodLog[];
}

export function buildExport(input: {
  profile: UserProfile | null;
  cycleProfile: CycleProfile | null;
  days: readonly DayEntry[];
  moods: readonly MoodLog[];
  now: Date;
}): DataExport {
  return {
    app: "period",
    version: 1,
    exportedAt: input.now.toISOString(),
    profile: input.profile,
    cycleProfile: input.cycleProfile,
    days: input.days,
    moods: input.moods,
  };
}

/** A file name for the download, such as `period-2026-12-09.json`, from a civil date. */
export const exportFileName = (today: string): string => `period-${today}.json`;
