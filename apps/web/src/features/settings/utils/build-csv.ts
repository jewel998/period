import type { DayEntry } from "@period/core/types/day-entry";
import type { MoodLog } from "@period/core/types/mood";

/**
 * Her days as a spreadsheet any other app or sheet can open: one row for each date she logged anything on, with the
 * flow, `start` on a day she marked as the first of a period, and the mood from 1 to 5. Every value is a fixed word or a
 * number, so nothing she typed can be read as a formula. `readImport` reads this file back.
 */
export function buildCsv(days: readonly DayEntry[], moods: readonly MoodLog[]): string {
  const byDate = new Map<string, { flow: string; start: string; mood: string }>();
  const row = (date: string) => {
    const existing = byDate.get(date);
    if (existing) return existing;
    const created = { flow: "", start: "", mood: "" };
    byDate.set(date, created);
    return created;
  };
  for (const day of days) {
    const entry = row(day.date);
    entry.flow = day.flow ?? "";
    entry.start = day.startOverride === "start" ? "start" : "";
  }
  for (const log of moods) row(log.date).mood = String(log.score);
  const lines = [...byDate]
    .toSorted((a, b) => a[0].localeCompare(b[0]))
    .map(([date, e]) => `${date},${e.flow},${e.start},${e.mood}`);
  return ["date,flow,start,mood", ...lines].join("\n") + "\n";
}

/** A file name for the download, such as `period-2026-12-09.csv`, from a civil date. */
export const csvFileName = (today: string): string => `period-${today}.csv`;
