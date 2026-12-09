import { t } from "@lingui/core/macro";
import { AVATAR_CHARACTERS, HUMAN_TRAITS, PRESET_CLASSES } from "@period/core/constants/avatars";
import type { Avatar, HumanTraits } from "@period/core/types/profile";
import { isValidAvatar } from "@period/core/utils/profile/profile-rules";
import type { DocData } from "@period/firebase/types/doc-store";

import { formatCivilRange } from "../../../utils/format-date.ts";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The value as a plain record, or `null`. Unlike `isRecord` it does not narrow the type it is given. */
const asRecord = (value: unknown): Record<string, unknown> | null =>
  isRecord(value) ? value : null;

const isDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

function windowText(value: unknown, locale: string): string | null {
  if (!isRecord(value) || !isDate(value.start) || !isDate(value.end)) return null;
  return formatCivilRange(value.start, value.end, locale);
}

/** Whether a record has a text value for each of the ten traits of a built face. */
function hasAllTraits(
  value: Record<string, unknown>,
): value is Record<string, unknown> & HumanTraits {
  return Object.keys(HUMAN_TRAITS).every((trait) => typeof value[trait] === "string");
}

/** A fixed drawing from a class and a character, or `null` when they are not ones we have. */
function presetOf(kind: string, character: string): Avatar | null {
  for (const preset of PRESET_CLASSES) {
    if (preset !== kind) continue;
    const found = AVATAR_CHARACTERS[preset].find((c) => c === character);
    if (found) return { class: preset, character: found };
  }
  return null;
}

/** A name from an identity view, trimmed and cut to the length a name can have, or `null`. */
export function nameFromIdentity(view: DocData | undefined): string | null {
  const name = view?.displayName;
  return typeof name === "string" && name.trim() !== "" ? name.trim().slice(0, 40) : null;
}

/** An avatar from an identity view, only if it is one the app can draw. Anything else is left out. */
export function avatarFromIdentity(view: DocData | undefined): Avatar | null {
  const avatar = asRecord(view?.avatar);
  if (!avatar) return null;
  // Only the shape is checked here. `isValidAvatar` then checks every value against the lists the drawing knows.
  const traits = asRecord(avatar.traits);
  if (avatar.class === "human" && traits && hasAllTraits(traits)) {
    const human: Avatar = { class: "human", traits };
    return isValidAvatar(human) ? human : null;
  }
  const { class: kind, character } = avatar;
  if (kind !== "human" && typeof kind === "string" && typeof character === "string") {
    const preset = presetOf(kind, character);
    return preset && isValidAvatar(preset) ? preset : null;
  }
  return null;
}

/**
 * What a shared view says, in sentences, for the dates and words she was given. Each view is checked before it is read,
 * because it came from someone else's phone: one that does not fit its shape is left out and never shown.
 */
export function viewLines(views: Record<string, DocData>, locale: string, today: string): string[] {
  const lines: string[] = [];

  const periods = views["period-window"]?.cycles;
  if (Array.isArray(periods) && isRecord(periods[0])) {
    const likely = windowText(periods[0].likely, locale);
    if (likely) lines.push(t`Their next period is likely ${likely}.`);
  }

  const phase = views.phase;
  if (phase && phase.date === today) {
    if (phase.phase === "menstrual") lines.push(t`Today they are on their period.`);
    else if (phase.phase === "premenstrual") lines.push(t`Their period is a few days away.`);
    else if (phase.phase === "between") lines.push(t`Today they are between periods.`);
  }

  const fertile = views["fertility-window"];
  if (fertile && fertile.suppressed === true) {
    lines.push(t`Their cycles vary too much to say when their fertile days are.`);
  } else if (Array.isArray(fertile?.windows) && isRecord(fertile.windows[0])) {
    const days = windowText(fertile.windows[0].fertile, locale);
    if (days) lines.push(t`Their fertile days are likely ${days}.`);
  }

  const signal = views["support-signal"];
  if (signal && signal.date === today && typeof signal.expiresAt === "number") {
    lines.push(t`They could use some support today.`);
  }
  return lines;
}
