import type { MessageDescriptor } from "@lingui/core";
import { useLingui } from "@lingui/react/macro";
import type { Presence } from "@period/core/types/friends";
import type { PublicIdentity } from "@period/core/types/profile";
import { viewFriend } from "@period/core/utils/friends/friend-presence";

import { MOOD_NAMES } from "../constants/trait-messages.ts";
import { Avatar } from "./avatar.tsx";
import { IconButton } from "./icon-button.tsx";

export type StripFriend = {
  id: string;
  identity: PublicIdentity;
  /** `null` when nothing is known, which reads as offline. */
  presence: Presence | null;
};

type FriendStripProps = {
  friends: readonly StripFriend[];
  /** The current time in milliseconds. Passed in, so the strip is the same wherever it is drawn. */
  nowMs: number;
  onAdd?: () => void;
};

/**
 * Friends in a row. An online friend shows a dot. The mood a friend shared shows whether or not they are online, for a
 * day after they wrote it, and a friend with no fresh mood shows the calm face (`viewFriend` decides).
 */
export function FriendStrip({ friends, nowMs, onAdd }: FriendStripProps) {
  const { t, i18n } = useLingui();
  const _ = (descriptor: MessageDescriptor) => i18n._(descriptor);
  return (
    <ul aria-label={t`Friends`} className="flex flex-wrap items-start justify-start gap-3">
      {friends.map((friend) => {
        const view = viewFriend(friend.identity, friend.presence, nowMs);
        const name = view.identity.displayName;
        const moodName = view.mood ? _(MOOD_NAMES[view.mood]) : "";
        const spoken = view.online
          ? view.mood
            ? t`${name}, online, ${moodName}`
            : t`${name}, online`
          : view.mood
            ? t`${name}, offline, ${moodName}`
            : t`${name}, offline`;
        return (
          <li key={friend.id} className="flex min-h-16 w-14 flex-col items-center gap-0.5">
            <Avatar
              avatar={view.identity.avatar}
              mood={view.mood}
              size={44}
              online={view.online}
              label={spoken}
              speakMood={false}
            />
            <span aria-hidden="true" className="w-full truncate text-center text-xs text-tertiary">
              {view.identity.displayName}
            </span>
          </li>
        );
      })}
      {onAdd && (
        <li className="flex min-h-16 w-14 flex-col items-center gap-0.5">
          <IconButton icon="plus" label={t`Add a friend`} onPress={onAdd} />
          <span aria-hidden="true" className="text-xs text-tertiary">
            {t`Add`}
          </span>
        </li>
      )}
    </ul>
  );
}
