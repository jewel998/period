/** The five mood categories used by the mood predictor, the theme decider and avatars. */
export const MOOD_CATEGORIES = ["happy", "calm", "energetic", "low", "irritable"] as const;

export const AVATAR_CLASSES = ["animal", "human"] as const;

/** Classes whose characters are fixed drawings, one per mood. */
export const PRESET_CLASSES = ["animal"] as const;

/**
 * Characters offered in each preset class. Every character needs one drawing per mood category, so a
 * class with 6 characters is 30 drawings. The drawings are original characters, not existing ones.
 */
export const AVATAR_CHARACTERS = {
  animal: ["fox", "owl", "cat", "panda", "otter", "deer"],
} as const;

/**
 * The human avatar is a chibi: a big head with large eyes, drawn from these traits. It is built from
 * parts, not chosen from a list, so it needs no per-mood artwork: the mood only changes the eyes,
 * brows, mouth, blush and small extras. Each list is the set of allowed ids, in the order the builder
 * shows them. `gender` only sets a starting hairstyle, it changes no drawing by itself.
 */
export const HUMAN_TRAITS = {
  hair: [
    "bald",
    "buzz",
    "short",
    "bob",
    "long",
    "curly",
    "puff",
    "buns",
    "ponytail",
    "braids",
    "locs",
    "headscarf",
    "crew",
    "quiff",
    "sidepart",
    "pixie",
    "shortcurls",
    "bobfringe",
    "lob",
    "shag",
    "curtain",
    "topknot",
    "pigtails",
  ],
  hairColor: [
    "black",
    "dark-brown",
    "brown",
    "auburn",
    "red",
    "blonde",
    "grey",
    "blue",
    "purple",
    "green",
  ],
  skin: [
    "tone-1",
    "tone-2",
    "tone-3",
    "tone-4",
    "tone-5",
    "tone-6",
    "tone-7",
    "tone-8",
    "tone-9",
    "tone-10",
  ],
  gender: ["female", "male", "non-binary"],
  freckles: ["none", "light", "heavy"],
  eyes: ["round", "large", "almond", "narrow", "upturned", "downturned", "sleepy", "monolid"],
  eyeColor: ["black", "dark-brown", "brown", "amber", "hazel", "green", "blue", "grey"],
  brows: ["straight", "arched", "thick", "thin"],
  facialHair: ["none", "stubble", "mustache", "goatee", "beard"],
  /** "match" follows the hair colour on the head. Any other value is the facial hair's own colour. */
  facialHairColor: [
    "match",
    "black",
    "dark-brown",
    "brown",
    "auburn",
    "red",
    "blonde",
    "grey",
    "blue",
    "purple",
    "green",
  ],
} as const;

/**
 * The hairstyles grouped by length, in the order the builder shows them. Every hairstyle is in exactly one
 * group, and a group is only a way to browse: it is not stored and changes no drawing.
 */
export const HAIR_GROUPS = {
  "very-short": ["bald", "buzz", "crew"],
  short: ["short", "sidepart", "quiff", "pixie", "shortcurls"],
  medium: ["bob", "bobfringe", "lob", "shag", "curly", "puff"],
  long: ["long", "curtain", "braids", "locs"],
  "tied-up": ["ponytail", "pigtails", "buns", "topknot", "headscarf"],
} as const satisfies Record<string, readonly (typeof HUMAN_TRAITS.hair)[number][]>;

export const MIN_AGE = 16;
export const DISPLAY_NAME_MAX = 40;
