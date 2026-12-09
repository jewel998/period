import type {
  AVATAR_CHARACTERS,
  AVATAR_CLASSES,
  HUMAN_TRAITS,
  MOOD_CATEGORIES,
  PRESET_CLASSES,
} from "../constants/avatars.ts";
import type { LocalDate } from "./local-date.ts";

export type MoodCategory = (typeof MOOD_CATEGORIES)[number];
export type AvatarClass = (typeof AVATAR_CLASSES)[number];
export type PresetClass = (typeof PRESET_CLASSES)[number];
export type PresetCharacter = (typeof AVATAR_CHARACTERS)[PresetClass][number];

/** One value from each list in `HUMAN_TRAITS`. */
export interface HumanTraits {
  hair: (typeof HUMAN_TRAITS.hair)[number];
  hairColor: (typeof HUMAN_TRAITS.hairColor)[number];
  skin: (typeof HUMAN_TRAITS.skin)[number];
  gender: (typeof HUMAN_TRAITS.gender)[number];
  freckles: (typeof HUMAN_TRAITS.freckles)[number];
  eyes: (typeof HUMAN_TRAITS.eyes)[number];
  eyeColor: (typeof HUMAN_TRAITS.eyeColor)[number];
  brows: (typeof HUMAN_TRAITS.brows)[number];
  facialHair: (typeof HUMAN_TRAITS.facialHair)[number];
  facialHairColor: (typeof HUMAN_TRAITS.facialHairColor)[number];
}

/** A fixed drawing, chosen from a list. */
export interface PresetAvatar {
  class: PresetClass;
  character: PresetCharacter;
}

/** A face built from parts. */
export interface HumanAvatar {
  class: "human";
  traits: HumanTraits;
}

export type Avatar = PresetAvatar | HumanAvatar;

/** Stored in `users/{uid}/profile`. Only `displayName` and `avatar` are ever shown to anyone else. */
export interface UserProfile {
  displayName: string;
  avatar: Avatar;
  /** Owner only. Never copied into a share, a view or a calendar file. */
  birthday: LocalDate;
  /**
   * Whether she tracks a menstrual cycle. Someone who does not skips cycle setup and gets a
   * mood-only app. This is a choice, not something worked out from the avatar.
   */
  tracksCycle: boolean;
}

/** What a viewer may see of a person: no birthday, and no mood. */
export interface PublicIdentity {
  displayName: string;
  avatar: Avatar;
}
