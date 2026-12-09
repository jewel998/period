import type { Avatar, MoodCategory } from "@period/core/types/profile";

import { CATEGORY_EXPRESSION } from "../constants/expressions.ts";
import type { AvatarFocus } from "../types/avatar-focus.ts";
import type { SvgNode } from "../types/svg-node.ts";
import { renderHumanAvatar } from "./human/render-human.ts";
import { renderPresetAvatar } from "./preset/render-preset.ts";
import { toSvgString } from "./svg/to-svg-string.ts";

/**
 * The drawing for any avatar. With no mood the calm drawing is used. `focus` crops a built face to
 * one feature, and is ignored for the preset characters.
 */
export function renderAvatar(
  avatar: Avatar,
  mood: MoodCategory | null,
  focus: AvatarFocus = "full",
): SvgNode {
  const shown = mood ?? "calm";
  return avatar.class === "human"
    ? renderHumanAvatar(avatar.traits, CATEGORY_EXPRESSION[shown], focus)
    : renderPresetAvatar(avatar, shown);
}

/** The same drawing as SVG text, for export or tests. */
export function renderAvatarToString(avatar: Avatar, mood: MoodCategory | null): string {
  return toSvgString(renderAvatar(avatar, mood));
}
