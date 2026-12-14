import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { HAIR_GROUPS } from "@period/core/constants/avatars";
import type { HumanTraits, MoodCategory, PresetCharacter } from "@period/core/types/profile";

/** Names for every option the avatar builder offers. Each is translated where it is shown. */
type Names<K extends keyof HumanTraits> = Record<HumanTraits[K], MessageDescriptor>;

export const MOOD_NAMES: Record<MoodCategory, MessageDescriptor> = {
  happy: msg`Happy`,
  calm: msg`Calm`,
  energetic: msg`Energetic`,
  low: msg`Low`,
  irritable: msg`Irritable`,
};

export const HAIR_NAMES: Names<"hair"> = {
  bald: msg`Bald`,
  buzz: msg`Buzz cut`,
  short: msg`Short`,
  bob: msg`Bob`,
  long: msg`Long`,
  curly: msg`Curly`,
  puff: msg`Afro puff`,
  buns: msg`Buns`,
  ponytail: msg`Ponytail`,
  braids: msg`Braids`,
  locs: msg`Locs`,
  headscarf: msg`Headscarf`,
  crew: msg`Crew cut`,
  quiff: msg`Quiff`,
  sidepart: msg`Side part`,
  pixie: msg`Pixie cut`,
  shortcurls: msg`Short curls`,
  bobfringe: msg`Bob with fringe`,
  lob: msg`Long bob`,
  shag: msg`Shag`,
  curtain: msg`Curtain fringe`,
  topknot: msg`Top knot`,
  pigtails: msg`Pigtails`,
};

export const HAIR_GROUP_NAMES: Record<keyof typeof HAIR_GROUPS, MessageDescriptor> = {
  "very-short": msg`Very short`,
  short: msg`Short`,
  medium: msg`Medium`,
  long: msg`Long`,
  "tied-up": msg`Tied up`,
};

export const HAIR_COLOR_NAMES: Names<"hairColor"> = {
  black: msg`Black`,
  "dark-brown": msg`Dark brown`,
  brown: msg`Brown`,
  auburn: msg`Auburn`,
  red: msg`Red`,
  blonde: msg`Blonde`,
  grey: msg`Grey`,
  blue: msg`Blue`,
  purple: msg`Purple`,
  green: msg`Green`,
};

export const SKIN_NAMES: Names<"skin"> = {
  "tone-1": msg`Skin tone 1, lightest`,
  "tone-2": msg`Skin tone 2`,
  "tone-3": msg`Skin tone 3`,
  "tone-4": msg`Skin tone 4`,
  "tone-5": msg`Skin tone 5`,
  "tone-6": msg`Skin tone 6`,
  "tone-7": msg`Skin tone 7`,
  "tone-8": msg`Skin tone 8`,
  "tone-9": msg`Skin tone 9`,
  "tone-10": msg`Skin tone 10, deepest`,
};

export const GENDER_NAMES: Names<"gender"> = {
  female: msg`Feminine`,
  male: msg`Masculine`,
  "non-binary": msg`Neutral`,
};

export const FRECKLE_NAMES: Names<"freckles"> = {
  none: msg`No freckles`,
  light: msg`Light freckles`,
  heavy: msg`Many freckles`,
};

export const EYE_NAMES: Names<"eyes"> = {
  round: msg`Round eyes`,
  large: msg`Large eyes`,
  almond: msg`Almond eyes`,
  narrow: msg`Narrow eyes`,
  upturned: msg`Upturned eyes`,
  downturned: msg`Downturned eyes`,
  sleepy: msg`Sleepy eyes`,
  monolid: msg`Monolid eyes`,
};

export const EYE_COLOR_NAMES: Names<"eyeColor"> = {
  black: msg`Black eyes`,
  "dark-brown": msg`Dark brown eyes`,
  brown: msg`Brown eyes`,
  amber: msg`Amber eyes`,
  hazel: msg`Hazel eyes`,
  green: msg`Green eyes`,
  blue: msg`Blue eyes`,
  grey: msg`Grey eyes`,
};

export const BROW_NAMES: Names<"brows"> = {
  straight: msg`Straight brows`,
  arched: msg`Arched brows`,
  thick: msg`Thick brows`,
  thin: msg`Thin brows`,
};

/** "Same as hair" follows the colour on the head, the others are a colour of their own. */
export const FACIAL_HAIR_COLOR_NAMES: Names<"facialHairColor"> = {
  match: msg`Same as hair`,
  ...HAIR_COLOR_NAMES,
};

export const FACIAL_HAIR_NAMES: Names<"facialHair"> = {
  none: msg`No facial hair`,
  stubble: msg`Stubble`,
  mustache: msg`Moustache`,
  goatee: msg`Goatee`,
  beard: msg`Full beard`,
};

export const PRESET_NAMES: Record<PresetCharacter, MessageDescriptor> = {
  fox: msg`Fox`,
  owl: msg`Owl`,
  cat: msg`Cat`,
  panda: msg`Panda`,
  otter: msg`Otter`,
  deer: msg`Deer`,
};
