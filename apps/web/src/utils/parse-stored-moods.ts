import { EMOTION_TAGS } from "@period/core/constants/mood";
import type { EmotionTag, MoodLog } from "@period/core/types/mood";
import { isLocalDate } from "@period/core/utils/date/local-date";

import { isStamp } from "./parse-stored-cycle.ts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isRating = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
const isTag = (value: unknown): value is EmotionTag =>
  typeof value === "string" && (EMOTION_TAGS as readonly string[]).includes(value);

/**
 * The mood logs read from storage. A damaged entry is dropped on its own and the rest are kept, and when
 * two entries share a date the later one in the list wins. The result is in date order.
 */
export function parseStoredMoods(raw: unknown): MoodLog[] {
  if (!Array.isArray(raw)) return [];
  const byDate = new Map<string, MoodLog>();
  for (const item of raw) {
    if (!isRecord(item) || typeof item.date !== "string" || !isLocalDate(item.date)) continue;
    if (!isRating(item.score)) continue;
    const log: MoodLog = { date: item.date, score: item.score };
    if (isRating(item.energy)) log.energy = item.energy;
    if (Array.isArray(item.emotions)) {
      const tags = item.emotions.filter(isTag);
      if (tags.length > 0) log.emotions = tags;
    }
    if (isStamp(item.updatedAt)) log.updatedAt = item.updatedAt;
    byDate.set(log.date, log);
  }
  return [...byDate.values()].toSorted((a, b) => a.date.localeCompare(b.date));
}
