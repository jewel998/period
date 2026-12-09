import type { CyclePattern } from "@period/core/types/cycle-pattern";
import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry, Flow } from "@period/core/types/day-entry";
import { checkCycleProfile } from "@period/core/utils/cycle/check-cycle-profile";
import { isLocalDate } from "@period/core/utils/date/local-date";

const FLOWS: readonly Flow[] = ["spotting", "light", "medium", "heavy"];
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A time a change was made, in milliseconds. Anything else is not one. */
export const isStamp = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const range = (value: Record<string, unknown>) => ({
  shortest: Number(value.shortest),
  usual: Number(value.usual),
  longest: Number(value.longest),
});

/** A cycle profile read from storage, or `null` if it is damaged or no longer passes the rules. */
export function parseStoredCycleProfile(raw: unknown): CycleProfile | null {
  if (!isRecord(raw) || !isRecord(raw.cycle) || !isRecord(raw.period)) return null;
  const profile: CycleProfile = {
    cycle: range(raw.cycle),
    period: range(raw.period),
    regularity: raw.regularity as CycleProfile["regularity"],
    lutealDays: raw.lutealDays === null ? null : Number(raw.lutealDays),
    bleedGapTolerance: Number(raw.bleedGapTolerance),
    mode: raw.mode as CycleProfile["mode"],
    learning: raw.learning as CycleProfile["learning"],
  };
  return checkCycleProfile(profile).length === 0 ? profile : null;
}

/** The logged days read from storage. A damaged entry is dropped on its own and the rest are kept. */
export function parseStoredDays(raw: unknown): DayEntry[] {
  if (!Array.isArray(raw)) return [];
  const days: DayEntry[] = [];
  for (const item of raw) {
    if (!isRecord(item) || typeof item.date !== "string" || !isLocalDate(item.date)) continue;
    const entry: DayEntry = { date: item.date };
    if (typeof item.flow === "string" && (FLOWS as readonly string[]).includes(item.flow)) {
      entry.flow = item.flow as Flow;
    }
    if (item.startOverride === "start" || item.startOverride === "not-start") {
      entry.startOverride = item.startOverride;
    }
    if (isStamp(item.updatedAt)) entry.updatedAt = item.updatedAt;
    days.push(entry);
  }
  return days;
}

/** The learned history read from storage, or `null` if it is not the expected shape. */
export function parseStoredPattern(raw: unknown): CyclePattern | null {
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.starts) || !isRecord(raw.notes)) {
    return null;
  }
  const starts = raw.starts.flatMap((s: unknown) =>
    isRecord(s) && typeof s.date === "string" && isLocalDate(s.date)
      ? [{ date: s.date, periodDays: typeof s.periodDays === "number" ? s.periodDays : null }]
      : [],
  );
  const notes: CyclePattern["notes"] = {};
  for (const [date, note] of Object.entries(raw.notes)) {
    if (isLocalDate(date) && (note === "real" || note === "skipped" || note === "not-started")) {
      notes[date] = note;
    }
  }
  return { version: 1, starts, notes };
}
