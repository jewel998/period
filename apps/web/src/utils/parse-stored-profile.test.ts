import type { UserProfile } from "@period/core/types/profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { describe, expect, it } from "vitest";

import { parseStoredProfile } from "./parse-stored-profile.ts";

const today = "2026-12-09";
const good: UserProfile = {
  displayName: "Asha",
  avatar: { class: "human", traits: defaultHumanTraits("female") },
  birthday: "1994-03-05",
  tracksCycle: true,
};

describe("parseStoredProfile", () => {
  it("returns a valid profile unchanged", () => {
    expect(parseStoredProfile(good, today)).toEqual(good);
  });

  it("drops anything that is not an object with the right fields", () => {
    for (const bad of [
      null,
      "text",
      7,
      [],
      {},
      { ...good, displayName: 5 },
      { ...good, tracksCycle: "yes" },
    ]) {
      expect(parseStoredProfile(bad, today)).toBeNull();
    }
    expect(parseStoredProfile({ ...good, avatar: null }, today)).toBeNull();
  });

  it("drops a profile that no longer passes the rules", () => {
    expect(parseStoredProfile({ ...good, displayName: "   " }, today)).toBeNull();
    expect(parseStoredProfile({ ...good, birthday: "2015-01-01" }, today)).toBeNull();
    expect(parseStoredProfile({ ...good, birthday: "2030-01-01" }, today)).toBeNull();
    expect(
      parseStoredProfile({ ...good, avatar: { class: "animal", character: "dragon" } }, today),
    ).toBeNull();
    expect(parseStoredProfile({ ...good, avatar: { class: "robot" } }, today)).toBeNull();
  });
});
