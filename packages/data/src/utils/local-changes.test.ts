import { remove } from "@period/firebase/utils/field-op";
import { describe, expect, it } from "vitest";

import type { LocalSnapshot } from "../types/owner-sync.ts";
import { EMPTY_SNAPSHOT, hasLocalData, localChanges } from "./local-changes.ts";
import {
  daysFromMonth,
  moodsFromMonth,
  patternFromDoc,
  withoutBookkeeping,
} from "./owner-documents.ts";

const UID = "abc";
const snapshot = (part: Partial<LocalSnapshot>): LocalSnapshot => ({ ...EMPTY_SNAPSHOT, ...part });

describe("the time of a change", () => {
  it("goes into the day's patch, and comes back out of the month", () => {
    const [change] = localChanges(
      UID,
      EMPTY_SNAPSHOT,
      snapshot({ days: [{ date: "2026-12-08", flow: "heavy", updatedAt: 1234 }] }),
    );
    expect(change?.patch).toEqual({
      days: { "08": { flow: "heavy", startOverride: remove(), updatedAt: 1234 } },
    });
    expect(
      daysFromMonth("2026-12", { days: { "08": { flow: "heavy", updatedAt: 1234 } } }),
    ).toEqual([{ date: "2026-12-08", flow: "heavy", startOverride: undefined, updatedAt: 1234 }]);
    expect(
      moodsFromMonth("2026-12", { days: { "08": { mood: { score: 4, updatedAt: 99 } } } }),
    ).toEqual([
      { date: "2026-12-08", score: 4, energy: undefined, emotions: undefined, updatedAt: 99 },
    ]);
  });
});

describe("localChanges", () => {
  it("writes nothing when nothing changed", () => {
    const now = snapshot({ days: [{ date: "2026-12-08", flow: "heavy" }] });
    expect(localChanges(UID, now, now)).toEqual([]);
  });

  it("writes a changed day into its month, and takes away what she took away", () => {
    const prev = snapshot({
      days: [{ date: "2026-12-08", flow: "heavy", startOverride: "start" }],
    });
    const next = snapshot({ days: [{ date: "2026-12-08", flow: "light" }] });
    const [change, ...rest] = localChanges(UID, prev, next);
    expect(rest).toEqual([]);
    expect(change?.doc.path).toBe("users/abc/months/2026-12");
    expect(change?.patch).toEqual({
      days: { "08": { flow: "light", startOverride: remove(), updatedAt: remove() } },
    });
  });

  it("removes a day's flow when the day is taken away, and leaves its mood", () => {
    const prev = snapshot({ days: [{ date: "2026-12-08", flow: "heavy" }] });
    const [change] = localChanges(UID, prev, snapshot({}));
    expect(change?.patch).toEqual({
      days: { "08": { flow: remove(), startOverride: remove(), updatedAt: remove() } },
    });
  });

  it("writes a mood as its own part of the day", () => {
    const [change] = localChanges(
      UID,
      EMPTY_SNAPSHOT,
      snapshot({ moods: [{ date: "2026-12-08", score: 4 }] }),
    );
    expect(change?.patch).toEqual({
      days: {
        "08": { mood: { score: 4, energy: remove(), emotions: remove(), updatedAt: remove() } },
      },
    });
  });

  it("never removes her profile or cycle settings from the account because they went missing here", () => {
    const prev = snapshot({
      profile: {
        displayName: "Asha",
        avatar: { class: "animal", character: "fox" },
        birthday: "1998-04-02",
        tracksCycle: true,
      },
    });
    expect(localChanges(UID, prev, snapshot({}))).toEqual([]);
  });

  it("sends the profile's fields and nothing the rules would refuse", () => {
    const [change] = localChanges(
      UID,
      EMPTY_SNAPSHOT,
      snapshot({
        profile: {
          displayName: "Asha",
          avatar: { class: "animal", character: "fox" },
          birthday: "1998-04-02",
          tracksCycle: true,
        },
      }),
    );
    expect(Object.keys(change?.patch ?? {}).toSorted()).toEqual([
      "avatar",
      "birthday",
      "displayName",
      "tracksCycle",
    ]);
  });
});

describe("hasLocalData", () => {
  it("is false for an empty device and true for any one of her data", () => {
    expect(hasLocalData(EMPTY_SNAPSHOT)).toBe(false);
    expect(hasLocalData(snapshot({ moods: [{ date: "2026-12-08", score: 3 }] }))).toBe(true);
  });
});

describe("reading the account's documents", () => {
  const month = {
    v: 1,
    rev: 3,
    days: {
      "08": { flow: "heavy", mood: { score: 4, emotions: { calm: true, nonsense: true } } },
      "09": { mood: { score: 2 } },
      "10": {},
    },
  };

  it("lists the logged days of a month and skips days with only a mood", () => {
    expect(daysFromMonth("2026-12", month)).toEqual([
      { date: "2026-12-08", flow: "heavy", startOverride: undefined },
    ]);
  });

  it("lists the moods, with known emotion tags only", () => {
    expect(moodsFromMonth("2026-12", month)).toEqual([
      { date: "2026-12-08", score: 4, energy: undefined, emotions: ["calm"], updatedAt: undefined },
      { date: "2026-12-09", score: 2, energy: undefined, emotions: undefined },
    ]);
  });

  it("leaves out the bookkeeping fields", () => {
    expect(withoutBookkeeping({ v: 1, rev: 2, updatedAt: 3, displayName: "Asha" })).toEqual({
      displayName: "Asha",
    });
    expect(patternFromDoc({ v: 1, rev: 2, starts: [], notes: {} })).toEqual({
      version: 1,
      starts: [],
      notes: {},
    });
  });
});
