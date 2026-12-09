import type { MoodCategory, PresetAvatar } from "@period/core/types/profile";

import type { SvgNode } from "../../types/svg-node.ts";
import { renderAnimal } from "./animals.ts";

/**
 * The animal presets. They are original drawings made for this app, with one drawing per
 * character and mood. They are not any existing character, because using one would need its owner's
 * licence. Replacing the art means replacing `animals.ts`.
 */
export function renderPresetAvatar(avatar: PresetAvatar, mood: MoodCategory): SvgNode {
  return renderAnimal(avatar.character, mood);
}
