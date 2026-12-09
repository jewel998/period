import type { MessageDescriptor } from "@lingui/core";
import { useLingui } from "@lingui/react/macro";
import type { AvatarFocus } from "@period/avatars/types/avatar-focus";
import { renderAvatar } from "@period/avatars/utils/render-avatar";
import { cx } from "@period/components/utils/cx";
import type { Avatar as AvatarData, MoodCategory } from "@period/core/types/profile";
import { useMemo } from "react";

import { MOOD_NAMES } from "../constants/trait-messages.ts";
import { SvgNodeView } from "./svg-node-view.tsx";

type AvatarProps = {
  avatar: AvatarData;
  /** `null` draws the calm face. */
  mood: MoodCategory | null;
  /** Width and height in pixels. */
  size?: number;
  /** A green dot in the corner, for a friend who is online. */
  online?: boolean;
  /**
   * The name read to a screen reader, for example "Dev". The mood is added. Leave it out when the
   * name is already written next to the avatar, and the drawing is hidden from screen readers.
   */
  label?: string;
  /** Add the mood to the spoken name. Turn off when the label already says it, or must not. */
  speakMood?: boolean;
  /** Crops a built face to one feature, so a small preview shows what an option changes. */
  focus?: AvatarFocus;
  className?: string;
};

/** Any avatar in any mood. The drawing comes from `@period/avatars` and is memoised per face and mood. */
export function Avatar({
  avatar,
  mood,
  size = 64,
  online = false,
  label,
  speakMood = true,
  focus = "full",
  className,
}: AvatarProps) {
  const { i18n } = useLingui();
  const _ = (descriptor: MessageDescriptor) => i18n._(descriptor);
  const node = useMemo(() => renderAvatar(avatar, mood, focus), [avatar, mood, focus]);
  const spoken =
    label === undefined
      ? undefined
      : speakMood
        ? `${label}, ${_(MOOD_NAMES[mood ?? "calm"])}`
        : label;
  return (
    <span
      className={cx("relative inline-block shrink-0 leading-none", className)}
      style={{ width: size, height: size }}
    >
      <span
        role={spoken ? "img" : undefined}
        aria-label={spoken}
        aria-hidden={spoken ? undefined : true}
        className="block size-full overflow-hidden rounded-full [&>svg]:size-full"
      >
        <SvgNodeView node={node} />
      </span>
      {online && (
        <span
          aria-hidden="true"
          data-online
          className="absolute right-0 bottom-0 size-[24%] rounded-full border-2 border-[var(--color-bg-primary)] bg-fg-brand-primary"
        />
      )}
    </span>
  );
}
