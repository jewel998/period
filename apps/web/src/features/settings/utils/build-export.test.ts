import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { describe, expect, it } from "vitest";

import { buildExport, exportFileName } from "./build-export.ts";

describe("buildExport", () => {
  it("holds the profile, the cycle profile and every logged day, with when it was made", () => {
    const profile = {
      displayName: "Sam",
      avatar: { class: "human", traits: defaultHumanTraits("female") },
      birthday: "1999-04-02",
      tracksCycle: true,
    } as const;
    const days = [{ date: "2026-12-01", flow: "medium", startOverride: "start" }] as const;
    const moods = [{ date: "2026-12-02", score: 4 }];
    const file = buildExport({
      profile,
      cycleProfile: defaultProfile(),
      days,
      moods,
      now: new Date("2026-12-09T08:30:00Z"),
    });
    expect(file).toEqual({
      app: "period",
      version: 1,
      exportedAt: "2026-12-09T08:30:00.000Z",
      profile,
      cycleProfile: defaultProfile(),
      days,
      moods,
    });
    expect(JSON.parse(JSON.stringify(file))).toEqual(file);
  });

  it("is still a valid file before anything is set up", () => {
    const file = buildExport({
      profile: null,
      cycleProfile: null,
      days: [],
      moods: [],
      now: new Date(0),
    });
    expect(file.profile).toBeNull();
    expect(file.days).toEqual([]);
  });

  it("names the download after the day", () => {
    expect(exportFileName("2026-12-09")).toBe("period-2026-12-09.json");
  });
});
