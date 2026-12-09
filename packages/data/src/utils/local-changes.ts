import type { DocData } from "@period/firebase/types/doc-store";
import {
  monthDoc,
  patternsDoc,
  profileDoc,
  settingsDoc,
  type OwnerDoc,
} from "@period/firebase/utils/owner-docs";

import type { LocalSnapshot } from "../types/owner-sync.ts";
import {
  cycleProfileToDoc,
  dayToPatch,
  moodToPatch,
  patternToDoc,
  profileToDoc,
  removedDayToPatch,
  removedMoodToPatch,
  type MonthPatch,
} from "./owner-documents.ts";

export interface DocChange {
  doc: OwnerDoc;
  patch: DocData;
}

export const EMPTY_SNAPSHOT: LocalSnapshot = {
  profile: null,
  cycleProfile: null,
  days: [],
  moods: [],
  pattern: null,
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** What of `snapshot` is there at all, so an empty device can be told from one with her data on it. */
export function hasLocalData(snapshot: LocalSnapshot): boolean {
  return (
    snapshot.profile !== null ||
    snapshot.cycleProfile !== null ||
    snapshot.days.length > 0 ||
    snapshot.moods.length > 0 ||
    snapshot.pattern !== null
  );
}

/**
 * Whether the device holds anything she logged, as opposed to only the answers she gave when setting up. A device that
 * has only those has nothing to lose by taking her account's data, so it is never asked to choose.
 */
export function hasLocalLogs(snapshot: LocalSnapshot): boolean {
  return (
    snapshot.days.length > 0 ||
    snapshot.moods.length > 0 ||
    (snapshot.pattern?.starts.length ?? 0) > 0
  );
}

/**
 * The changes to write so the account matches `next`, given that it matched `prev`. Only what differs is written.
 * Something she took away becomes a removal. Her profile and cycle settings are never removed from the account
 * by their going missing here: deleting them is a separate act.
 */
export function localChanges(uid: string, prev: LocalSnapshot, next: LocalSnapshot): DocChange[] {
  const changes: DocChange[] = [];
  if (next.profile && !same(prev.profile, next.profile)) {
    changes.push({ doc: profileDoc(uid), patch: profileToDoc(next.profile) });
  }
  if (next.cycleProfile && !same(prev.cycleProfile, next.cycleProfile)) {
    changes.push({ doc: settingsDoc(uid, "cycle"), patch: cycleProfileToDoc(next.cycleProfile) });
  }
  if (next.pattern && !same(prev.pattern, next.pattern)) {
    changes.push({ doc: patternsDoc(uid), patch: patternToDoc(next.pattern) });
  }

  const monthChanges: MonthPatch[] = [];
  const before = new Map(prev.days.map((d) => [d.date, d]));
  const now = new Map(next.days.map((d) => [d.date, d]));
  for (const [date, entry] of now) {
    if (!same(before.get(date), entry)) monthChanges.push(dayToPatch(entry));
  }
  for (const date of before.keys()) if (!now.has(date)) monthChanges.push(removedDayToPatch(date));

  const moodsBefore = new Map(prev.moods.map((m) => [m.date, m]));
  const moodsNow = new Map(next.moods.map((m) => [m.date, m]));
  for (const [date, log] of moodsNow) {
    if (!same(moodsBefore.get(date), log)) monthChanges.push(moodToPatch(log));
  }
  for (const date of moodsBefore.keys()) {
    if (!moodsNow.has(date)) monthChanges.push(removedMoodToPatch(date));
  }

  for (const { month, patch } of monthChanges) {
    changes.push({ doc: monthDoc(uid, month), patch });
  }
  return changes;
}
