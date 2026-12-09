import { describe, expect, it } from "vitest";

import { AVATAR_CHARACTERS, MOOD_CATEGORIES, PRESET_CLASSES } from "../../constants/avatars.ts";
import type { UserProfile } from "../../types/profile.ts";
import { defaultHumanTraits, encodeHumanTraits } from "./human-traits.ts";
import {
  ageOn,
  avatarArtId,
  checkProfile,
  isOldEnough,
  isValidAvatar,
  restingMood,
  toPublicIdentity,
} from "./profile-rules.ts";

const profile: UserProfile = {
  displayName: "  Asha ",
  avatar: { class: "animal", character: "fox" },
  birthday: "2000-02-29",
  tracksCycle: true,
};

describe("age", () => {
  it("counts the birthday itself as the new age", () => {
    expect(ageOn("2010-06-15", "2026-06-14")).toBe(15);
    expect(ageOn("2010-06-15", "2026-06-15")).toBe(16);
    expect(isOldEnough("2010-06-15", "2026-06-14")).toBe(false);
    expect(isOldEnough("2010-06-15", "2026-06-15")).toBe(true);
  });

  it("handles a leap-day birthday", () => {
    expect(ageOn("2000-02-29", "2025-02-28")).toBe(24);
    expect(ageOn("2000-02-29", "2025-03-01")).toBe(25);
  });
});

describe("profile checks", () => {
  const today = "2026-12-08";

  it("accepts a good profile", () => {
    expect(checkProfile(profile, today)).toEqual([]);
  });

  it("reports every problem at once", () => {
    const bad: UserProfile = {
      displayName: "   ",
      avatar: { class: "animal", character: "dragon" } as never,
      birthday: "2015-01-01",
      tracksCycle: true,
    };
    expect(checkProfile(bad, today)).toEqual(["name", "avatar", "too-young"]);
  });

  it("rejects an invalid or future birthday", () => {
    expect(checkProfile({ ...profile, birthday: "2001-02-30" }, today)).toContain("birthday");
    expect(checkProfile({ ...profile, birthday: "2030-01-01" }, today)).toContain("future");
  });

  it("rejects names that are too long", () => {
    expect(checkProfile({ ...profile, displayName: "x".repeat(41) }, today)).toContain("name");
  });
});

describe("what leaves the account", () => {
  it("is only the trimmed name and the avatar, never the birthday", () => {
    const shown = toPublicIdentity(profile);
    expect(shown).toEqual({ displayName: "Asha", avatar: { class: "animal", character: "fox" } });
    expect(JSON.stringify(shown)).not.toContain("2000");
    expect(Object.keys(shown).toSorted()).toEqual(["avatar", "displayName"]);
  });
});

describe("avatars", () => {
  it("has a drawing per mood for every preset character", () => {
    const ids = new Set<string>();
    for (const cls of PRESET_CLASSES) {
      for (const character of AVATAR_CHARACTERS[cls]) {
        expect(isValidAvatar({ class: cls, character })).toBe(true);
        for (const mood of MOOD_CATEGORIES) {
          ids.add(avatarArtId({ class: cls, character }, mood));
        }
      }
    }
    expect(ids.size).toBe(AVATAR_CHARACTERS.animal.length * MOOD_CATEGORIES.length);
  });

  it("falls back to calm when no mood is known", () => {
    expect(avatarArtId(profile.avatar, null)).toBe("animal/fox/calm");
  });

  it("does not accept a class that does not exist", () => {
    expect(isValidAvatar({ class: "robot", character: "fox" } as never)).toBe(false);
  });
});

describe("a built human avatar", () => {
  const traits = defaultHumanTraits("male");
  const built: UserProfile = { ...profile, avatar: { class: "human", traits } };

  it("is valid, has a drawing id per mood, and is copied whole into the public identity", () => {
    expect(isValidAvatar(built.avatar)).toBe(true);
    expect(avatarArtId(built.avatar, "low")).toBe(`human/${encodeHumanTraits(traits)}/low`);
    expect(toPublicIdentity(built).avatar).toEqual({ class: "human", traits });
  });

  it("is rejected with an unknown trait", () => {
    const bad = { class: "human", traits: { ...traits, hair: "mohawk" } } as never;
    expect(isValidAvatar(bad)).toBe(false);
    expect(checkProfile({ ...built, avatar: bad }, "2026-12-08")).toContain("avatar");
  });

  it("shares the traits with friends but never the birthday", () => {
    expect(JSON.stringify(toPublicIdentity(built))).not.toContain("2000");
  });
});

describe("the resting face", () => {
  it("is calm for someone who tracks a cycle and happy for someone who does not", () => {
    expect(restingMood({ tracksCycle: true })).toBe("calm");
    expect(restingMood({ tracksCycle: false })).toBe("happy");
  });
});
