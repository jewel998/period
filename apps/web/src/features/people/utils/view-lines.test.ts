import { i18n } from "@lingui/core";
import { beforeAll, describe, expect, it } from "vitest";

import { avatarFromIdentity, nameFromIdentity, viewLines } from "./view-lines.ts";

beforeAll(() => {
  i18n.load("en", {});
  i18n.activate("en");
});

const TODAY = "2026-12-09";

describe("viewLines", () => {
  it("says what each view holds, from the dates and words in it", () => {
    const lines = viewLines(
      {
        "period-window": {
          v: 1,
          cycles: [
            {
              likely: { start: "2026-12-28", end: "2027-01-01" },
              possible: { start: "2026-12-27", end: "2027-01-02" },
            },
          ],
          irregular: false,
          ownerTz: "UTC",
          updatedAt: 1,
        },
        phase: { v: 1, date: TODAY, phase: "premenstrual", ownerTz: "UTC", updatedAt: 1 },
        "fertility-window": {
          v: 1,
          windows: [
            {
              ovulation: { start: "2026-12-15", end: "2026-12-17" },
              fertile: { start: "2026-12-12", end: "2026-12-17" },
            },
          ],
          suppressed: false,
          ownerTz: "UTC",
          updatedAt: 1,
        },
      },
      "en",
      TODAY,
    );
    // The browser puts thin spaces around the dash in a range, and the words are what matter here.
    expect(lines.map((line) => line.replaceAll(/[\u2009\u202f]/g, " "))).toEqual([
      "Their next period is likely Dec 28 – Jan 1.",
      "Their period is a few days away.",
      "Their fertile days are likely Dec 12 – 17.",
    ]);
  });

  it("does not say a phase from another day", () => {
    const lines = viewLines(
      { phase: { v: 1, date: "2026-12-01", phase: "menstrual", ownerTz: "UTC", updatedAt: 1 } },
      "en",
      TODAY,
    );
    expect(lines).toEqual([]);
  });

  it("says when the fertile window is not given, and leaves out a view that does not fit", () => {
    expect(
      viewLines({ "fertility-window": { v: 1, windows: [], suppressed: true } }, "en", TODAY),
    ).toEqual(["Their cycles vary too much to say when their fertile days are."]);
    expect(
      viewLines(
        {
          "period-window": { v: 1, cycles: [{ likely: "soon" }] },
          phase: { date: TODAY, phase: "bad" },
        },
        "en",
        TODAY,
      ),
    ).toEqual([]);
  });
});

describe("the identity view", () => {
  it("gives a trimmed, shortened name, or nothing", () => {
    expect(nameFromIdentity({ displayName: "  Asha  " })).toBe("Asha");
    expect(nameFromIdentity({ displayName: "x".repeat(60) })).toHaveLength(40);
    expect(nameFromIdentity({ displayName: "  " })).toBeNull();
    expect(nameFromIdentity({ displayName: 3 })).toBeNull();
  });

  it("only gives an avatar the app can draw", () => {
    expect(avatarFromIdentity({ avatar: { class: "animal", character: "fox" } })).toEqual({
      class: "animal",
      character: "fox",
    });
    expect(avatarFromIdentity({ avatar: { class: "animal", character: "<script>" } })).toBeNull();
    expect(avatarFromIdentity({ avatar: { class: "human", traits: { hair: "bald" } } })).toBeNull();
    expect(avatarFromIdentity({ avatar: "fox" })).toBeNull();
    expect(avatarFromIdentity(undefined)).toBeNull();
  });
});
