import type { MessageDescriptor } from "@lingui/core";
import { useLingui } from "@lingui/react/macro";
import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import type { Avatar as AvatarData, MoodCategory } from "@period/core/types/profile";

import { MOOD_NAMES } from "../constants/trait-messages.ts";
import { Avatar } from "./avatar.tsx";
import { type Option, OptionGrid } from "./option-grid.tsx";

type MoodPickerProps = {
  /** Whose face is shown in each mood. */
  avatar: AvatarData;
  value: MoodCategory | null;
  onChange: (mood: MoodCategory) => void;
  /** The group's name for a screen reader. Defaults to "Mood". */
  label?: string;
};

/**
 * Choose today's mood by tapping your own face in it. Each button is named with the mood word, so the
 * mood never depends on reading the drawing.
 */
export function MoodPicker({ avatar, value, onChange, label }: MoodPickerProps) {
  const { t, i18n } = useLingui();
  const _ = (descriptor: MessageDescriptor) => i18n._(descriptor);
  const options: Option<MoodCategory>[] = MOOD_CATEGORIES.map((mood) => ({
    value: mood,
    label: _(MOOD_NAMES[mood]),
    // The face is 44 pixels where there is room and shrinks with its cell on a narrow phone, never past it. The
    // wrapper is a flex box so the face is not an inline box, which would leave a line gap under it.
    preview: (
      <span className="flex aspect-square w-full max-w-11 min-w-9">
        <Avatar avatar={avatar} mood={mood} size={44} className="size-full!" />
      </span>
    ),
  }));
  return (
    <OptionGrid
      label={label ?? t`Mood`}
      value={value}
      options={options}
      onChange={onChange}
      columns={5}
    />
  );
}
