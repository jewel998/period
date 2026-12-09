import { EMOTION_TAGS } from "@period/core/constants/mood";
import type { CyclePattern } from "@period/core/types/cycle-pattern";
import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry } from "@period/core/types/day-entry";
import type { MoodLog } from "@period/core/types/mood";
import type { Avatar, UserProfile } from "@period/core/types/profile";
import type { DocData } from "@period/firebase/types/doc-store";
import { remove } from "@period/firebase/utils/field-op";

/** Where a day sits in the month's document: the month (`2026-12`) and the day key (`08`). */
function split(date: string): { month: string; day: string } {
  return { month: date.slice(0, 7), day: date.slice(8, 10) };
}

export function monthOf(date: string): string {
  return split(date).month;
}

export function avatarToDoc(avatar: Avatar): DocData {
  return avatar.class === "human"
    ? { class: "human", traits: { ...avatar.traits } }
    : { class: avatar.class, character: avatar.character };
}

export function profileToDoc(profile: UserProfile): DocData {
  return {
    displayName: profile.displayName,
    avatar: avatarToDoc(profile.avatar),
    birthday: profile.birthday,
    tracksCycle: profile.tracksCycle,
  };
}

export function cycleProfileToDoc(profile: CycleProfile): DocData {
  return {
    cycle: { ...profile.cycle },
    period: { ...profile.period },
    regularity: profile.regularity,
    lutealDays: profile.lutealDays,
    bleedGapTolerance: profile.bleedGapTolerance,
    mode: profile.mode,
    learning: profile.learning,
  };
}

export function patternToDoc(pattern: CyclePattern): DocData {
  return {
    starts: pattern.starts.map((s) => ({ date: s.date, periodDays: s.periodDays })),
    notes: { ...pattern.notes },
  };
}

/** A change to one day's month document. Fields she took away are removed, not left behind. */
export interface MonthPatch {
  month: string;
  patch: DocData;
}

/** A logged day's flow and correction. Mood is a separate part of the same day, so it is left alone. */
export function dayToPatch(entry: DayEntry): MonthPatch {
  const { month, day } = split(entry.date);
  return {
    month,
    patch: {
      days: {
        [day]: {
          flow: entry.flow ?? remove(),
          startOverride: entry.startOverride ?? remove(),
          updatedAt: entry.updatedAt ?? remove(),
        },
      },
    },
  };
}

export function removedDayToPatch(date: string): MonthPatch {
  const { month, day } = split(date);
  return {
    month,
    patch: {
      days: { [day]: { flow: remove(), startOverride: remove(), updatedAt: remove() } },
    },
  };
}

/**
 * A day's mood. Emotions are a map, so two devices that tag the same day merge. That also means a tag taken off on
 * one device is not taken off the account, which is accepted because the app does not log emotions yet.
 */
export function moodToPatch(log: MoodLog): MonthPatch {
  const { month, day } = split(log.date);
  const emotions = log.emotions ? Object.fromEntries(log.emotions.map((tag) => [tag, true])) : null;
  return {
    month,
    patch: {
      days: {
        [day]: {
          mood: {
            score: log.score,
            energy: log.energy ?? remove(),
            emotions: emotions ?? remove(),
            updatedAt: log.updatedAt ?? remove(),
          },
        },
      },
    },
  };
}

export function removedMoodToPatch(date: string): MonthPatch {
  const { month, day } = split(date);
  return { month, patch: { days: { [day]: { mood: remove() } } } };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The `days` map of a month document, or an empty one. */
function daysOf(doc: DocData): Record<string, unknown> {
  return isRecord(doc.days) ? doc.days : {};
}

/** A document with the bookkeeping fields left out, so what remains is what the device would store. */
export function withoutBookkeeping(doc: DocData): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(doc).filter(
      ([field]) => field !== "v" && field !== "rev" && field !== "updatedAt",
    ),
  );
}

/** The logged days of a month, as the device stores them. A day with neither flow nor correction is not one. */
export function daysFromMonth(month: string, doc: DocData): unknown[] {
  const result: unknown[] = [];
  for (const [day, value] of Object.entries(daysOf(doc))) {
    if (!isRecord(value)) continue;
    if (value.flow === undefined && value.startOverride === undefined) continue;
    result.push({
      date: `${month}-${day}`,
      flow: value.flow,
      startOverride: value.startOverride,
      updatedAt: value.updatedAt,
    });
  }
  return result;
}

/** The mood logs of a month, as the device stores them. */
export function moodsFromMonth(month: string, doc: DocData): unknown[] {
  const result: unknown[] = [];
  for (const [day, value] of Object.entries(daysOf(doc))) {
    if (!isRecord(value) || !isRecord(value.mood)) continue;
    const { score, energy, emotions, updatedAt } = value.mood;
    const tags = isRecord(emotions)
      ? Object.keys(emotions).filter((tag) => (EMOTION_TAGS as readonly string[]).includes(tag))
      : [];
    result.push({
      date: `${month}-${day}`,
      score,
      energy,
      emotions: tags.length > 0 ? tags : undefined,
      updatedAt,
    });
  }
  return result;
}

/** The learned history, as the device stores it. */
export function patternFromDoc(doc: DocData): unknown {
  const { starts, notes } = withoutBookkeeping(doc);
  return { version: 1, starts, notes };
}
