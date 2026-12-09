import { describe, expect, it } from "vitest";

import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { UserProfile } from "../../types/profile.ts";
import { defaultProfile } from "../cycle/default-profile.ts";
import { predictNext } from "../cycle/predict-next.ts";
import {
  buildFertilityWindowView,
  buildIdentityView,
  buildPeriodWindowView,
  buildPhaseView,
  buildSupportSignalView,
} from "./build-views.ts";

const starts: StartRecord[] = [
  { date: "2026-09-10", periodDays: 5 },
  { date: "2026-10-08", periodDays: 5 },
  { date: "2026-11-05", periodDays: 5 },
];
const forecastOn = (today: string, list = starts, mode: "normal" | "pregnant" = "normal") =>
  predictNext({ starts: list, notes: {}, profile: { ...defaultProfile(), mode }, today });
const NOW = Date.UTC(2026, 10, 12);

describe("the shared views", () => {
  it("leaves out every private field of the profile in the identity view", () => {
    const profile: UserProfile = {
      displayName: "Asha",
      avatar: { class: "animal", character: "fox" },
      birthday: "1998-04-02",
      tracksCycle: true,
    };
    const view = buildIdentityView(profile);
    expect(Object.keys(view).toSorted()).toEqual(["avatar", "displayName", "v"]);
    expect(JSON.stringify(view)).not.toContain("1998");
  });

  it("gives the period window as dates and nothing else", () => {
    const view = buildPeriodWindowView(forecastOn("2026-11-12"), "Asia/Kolkata", NOW);
    expect(view?.cycles).toHaveLength(3);
    const first = view?.cycles[0];
    expect((first?.likely.start ?? "") <= (first?.likely.end ?? "")).toBe(true);
    // The possible days contain the likely days.
    expect((first?.possible.start ?? "") <= (first?.likely.start ?? "")).toBe(true);
    expect((first?.possible.end ?? "") >= (first?.likely.end ?? "")).toBe(true);
    expect(Object.keys(view ?? {}).toSorted()).toEqual([
      "cycles",
      "irregular",
      "ownerTz",
      "updatedAt",
      "v",
    ]);
  });

  it("gives one coarse word for the phase, never fertile", () => {
    const view = buildPhaseView(
      forecastOn("2026-11-07"),
      starts,
      "2026-11-07",
      "Asia/Kolkata",
      NOW,
    );
    expect(view?.phase).toBe("menstrual");
    for (const today of ["2026-11-12", "2026-11-20", "2026-11-30", "2026-12-02"]) {
      const phase = buildPhaseView(forecastOn(today), starts, today, "UTC", NOW)?.phase;
      expect(["menstrual", "premenstrual", "between"]).toContain(phase);
    }
  });

  it("has nothing to say when the forecast is paused or empty", () => {
    expect(
      buildPeriodWindowView(forecastOn("2026-11-12", starts, "pregnant"), "UTC", NOW),
    ).toBeNull();
    expect(buildPhaseView(forecastOn("2026-11-12", []), [], "2026-11-12", "UTC", NOW)).toBeNull();
    expect(buildFertilityWindowView(forecastOn("2026-11-12", []), "UTC", NOW)).toBeNull();
  });

  it("gives fertile windows near ovulation, or says they are suppressed", () => {
    const view = buildFertilityWindowView(forecastOn("2026-11-12"), "UTC", NOW);
    expect(view?.suppressed).toBe(false);
    expect(view?.windows.length).toBeGreaterThan(0);
    for (const w of view?.windows ?? []) {
      expect(w.fertile.start <= w.fertile.end).toBe(true);
    }
    const hidden = buildFertilityWindowView(forecastOn("2026-11-12", starts, "normal"), "UTC", NOW);
    expect(hidden).not.toBeNull();
  });

  it("makes a support signal for one day only", () => {
    expect(buildSupportSignalView("2026-11-12", NOW)).toEqual({
      v: 1,
      date: "2026-11-12",
      expiresAt: NOW + 86_400_000,
    });
  });
});
