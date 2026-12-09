import {
  AVATAR_CHARACTERS,
  AVATAR_CLASSES,
  DISPLAY_NAME_MAX,
  MIN_AGE,
} from "../../constants/avatars.ts";
import type { LocalDate } from "../../types/local-date.ts";
import type { Avatar, MoodCategory, PublicIdentity, UserProfile } from "../../types/profile.ts";
import { isLocalDate } from "../date/local-date.ts";
import { encodeHumanTraits, isValidHumanTraits } from "./human-traits.ts";

/** Whole years between a birthday and a date, counting the birthday itself as the new age. */
export function ageOn(birthday: LocalDate, today: LocalDate): number {
  const [by, bm, bd] = birthday.split("-").map(Number) as [number, number, number];
  const [ty, tm, td] = today.split("-").map(Number) as [number, number, number];
  const hadBirthday = tm > bm || (tm === bm && td >= bd);
  return ty - by - (hadBirthday ? 0 : 1);
}

export function isOldEnough(birthday: LocalDate, today: LocalDate, minAge: number = MIN_AGE) {
  return ageOn(birthday, today) >= minAge;
}

export function isValidAvatar(avatar: Avatar): boolean {
  if (!(AVATAR_CLASSES as readonly string[]).includes(avatar.class)) return false;
  if (avatar.class === "human") return isValidHumanTraits(avatar.traits);
  return (AVATAR_CHARACTERS[avatar.class] as readonly string[]).includes(avatar.character);
}

export type ProfileProblem = "name" | "avatar" | "birthday" | "too-young" | "future";

/** Everything wrong with a profile, so a form can mark every field at once. */
export function checkProfile(profile: UserProfile, today: LocalDate): ProfileProblem[] {
  const problems: ProfileProblem[] = [];
  const name = profile.displayName.trim();
  if (name.length === 0 || name.length > DISPLAY_NAME_MAX) problems.push("name");
  if (!isValidAvatar(profile.avatar)) problems.push("avatar");
  if (!isLocalDate(profile.birthday)) problems.push("birthday");
  else if (profile.birthday > today) problems.push("future");
  else if (!isOldEnough(profile.birthday, today)) problems.push("too-young");
  return problems;
}

/** The only part of a profile that leaves the owner's account. Allow-list, not a deny-list. */
export function toPublicIdentity(profile: UserProfile): PublicIdentity {
  const avatar = profile.avatar;
  return {
    displayName: profile.displayName.trim(),
    avatar:
      avatar.class === "human"
        ? { class: "human", traits: { ...avatar.traits } }
        : { class: avatar.class, character: avatar.character },
  };
}

/**
 * Identifier of the drawing to show: "animal/fox/low" for a preset, "human/4.2.5.0.1.3.2.1/low" for a
 * built face. With no mood the calm drawing is used.
 */
export function avatarArtId(avatar: Avatar, mood: MoodCategory | null): string {
  const who = avatar.class === "human" ? encodeHumanTraits(avatar.traits) : avatar.character;
  return `${avatar.class}/${who}/${mood ?? "calm"}`;
}

/**
 * The face shown when no mood was logged today. Someone who tracks a cycle rests on calm. Someone
 * who does not rests on happy. She can pick any mood for the day, as anyone can.
 */
export function restingMood(profile: Pick<UserProfile, "tracksCycle">): MoodCategory {
  return profile.tracksCycle ? "calm" : "happy";
}
