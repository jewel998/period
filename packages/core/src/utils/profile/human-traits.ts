import { HAIR_GROUPS, HUMAN_TRAITS } from "../../constants/avatars.ts";
import type { HumanTraits } from "../../types/profile.ts";

type HairGroup = keyof typeof HAIR_GROUPS;
const GROUPS = Object.keys(HAIR_GROUPS) as HairGroup[];

type TraitKey = keyof HumanTraits;
type Options = { [K in TraitKey]: readonly HumanTraits[K][] };
/** The same lists, typed so that a trait key gives back exactly its own values. */
const OPTIONS: Options = HUMAN_TRAITS;
const KEYS = Object.keys(HUMAN_TRAITS) as TraitKey[];

/** The allowed values for one trait, typed so a trait key gives back exactly its own values. */
export function traitOptions<K extends TraitKey>(key: K): readonly HumanTraits[K][] {
  return OPTIONS[key];
}

/** Every combination the builder can make: the product of the option counts. */
export function countHumanCombinations(): number {
  return KEYS.reduce((total, key) => total * HUMAN_TRAITS[key].length, 1);
}

export function isValidHumanTraits(value: unknown): value is HumanTraits {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== KEYS.length) return false;
  return KEYS.every((key) => (OPTIONS[key] as readonly unknown[]).includes(record[key]));
}

/** The length group a hairstyle belongs to. */
export function hairGroupOf(hair: HumanTraits["hair"]): HairGroup {
  return GROUPS.find((group) => (HAIR_GROUPS[group] as readonly string[]).includes(hair))!;
}

/**
 * Starting traits for a "look" before she changes anything. The look only sets sensible starting
 * values, every trait stays free to change afterwards, and nothing else in the app reads it.
 */
export function defaultHumanTraits(gender: HumanTraits["gender"]): HumanTraits {
  const base: HumanTraits = {
    hair: "short",
    hairColor: "dark-brown",
    skin: "tone-5",
    gender,
    freckles: "none",
    eyes: "round",
    eyeColor: "dark-brown",
    brows: "straight",
    facialHair: "none",
    facialHairColor: "match",
  };
  if (gender === "female") return { ...base, hair: "long", brows: "arched" };
  if (gender === "male") return { ...base, hair: "short", brows: "thick" };
  return { ...base, hair: "bob" };
}

/**
 * Picks a look in the builder. It takes that look's starting hairstyle and keeps what is most
 * personal: skin, hair colour, freckles and eyes. Choosing the same look again changes nothing.
 */
export function applyLook(traits: HumanTraits, gender: HumanTraits["gender"]): HumanTraits {
  const start = defaultHumanTraits(gender);
  return {
    ...traits,
    gender,
    hair: start.hair,
  };
}

/**
 * A random combination, for the "surprise me" button. `random` returns a number in [0, 1). A feminine
 * look never gets facial hair by chance. She can still add it herself in the builder.
 */
export function randomHumanTraits(random: () => number): HumanTraits {
  const pick = <K extends TraitKey>(key: K): HumanTraits[K] => {
    const list = OPTIONS[key];
    return list[Math.floor(random() * list.length)]!;
  };
  const gender = pick("gender");
  return {
    hair: pick("hair"),
    hairColor: pick("hairColor"),
    skin: pick("skin"),
    gender,
    freckles: pick("freckles"),
    eyes: pick("eyes"),
    eyeColor: pick("eyeColor"),
    brows: pick("brows"),
    facialHair: gender === "female" ? "none" : pick("facialHair"),
    // Most people keep facial hair the colour of their hair, so a surprise does too most of the time.
    facialHairColor: random() < 0.7 ? "match" : pick("facialHairColor"),
  };
}

/**
 * A short, stable code for one combination, such as "4.2.5.0.1.3.2.1.0.0", one index per trait in the
 * order of `HUMAN_TRAITS`. Used as a cache key for the drawn face.
 */
export function encodeHumanTraits(traits: HumanTraits): string {
  return KEYS.map((key) => (OPTIONS[key] as readonly string[]).indexOf(traits[key])).join(".");
}

export function decodeHumanTraits(code: string): HumanTraits | null {
  const parts = code.split(".");
  if (parts.length !== KEYS.length) return null;
  const decoded: Record<string, string> = {};
  for (const [index, key] of KEYS.entries()) {
    const position = Number(parts[index]);
    const value = (OPTIONS[key] as readonly string[])[position];
    if (!Number.isInteger(position) || value === undefined) return null;
    decoded[key] = value;
  }
  return isValidHumanTraits(decoded) ? decoded : null;
}
