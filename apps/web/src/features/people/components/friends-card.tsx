import { Trans, useLingui } from "@lingui/react/macro";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { FriendStrip, type StripFriend } from "@period/ui/components/friend-strip";
import { IconButton } from "@period/ui/components/icon-button";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

import { useBusy } from "../../../hooks/use-busy.ts";

type FriendsCardProps = {
  friends: readonly StripFriend[];
  /** The current time in milliseconds, which decides who is online. */
  nowMs: number;
  onAdd: () => void;
  /** Removing a friend may take a moment. Its button shows a spinner meanwhile. */
  onRemove: (id: string) => unknown;
  /** Friends can see the mood she logged today, while she is online. */
  seeMood: boolean;
  onSeeMood: (on: boolean) => void;
  /** Friends see her as offline. */
  appearOffline: boolean;
  onAppearOffline: (on: boolean) => void;
  /** Friends she has accepted who have not yet added her back, so they cannot be shown yet. */
  waiting?: number;
};

/**
 * Her friends, in a row, with who is online and the mood they logged today. A friend sees her name, her avatar, whether
 * she is online and, while she is, the mood she logged today. Never anything about her cycle. Two switches control it,
 * and a friend can be removed at any time.
 */
export function FriendsCard({
  friends,
  nowMs,
  onAdd,
  onRemove,
  seeMood,
  onSeeMood,
  appearOffline,
  onAppearOffline,
  waiting = 0,
}: FriendsCardProps) {
  const { t } = useLingui();
  const headingId = useId();
  const { busy, run } = useBusy();
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Friends</Trans>
      </h3>
      <FriendStrip friends={friends} nowMs={nowMs} onAdd={onAdd} />
      {friends.length === 0 && (
        <p className="text-sm text-tertiary">
          <Trans>
            No friends yet. A friend sees your name, your avatar, whether you are online and the
            mood you logged today. Nothing about your cycle.
          </Trans>
        </p>
      )}
      {waiting > 0 && (
        <p className="text-sm text-tertiary">
          {waiting === 1 ? (
            <Trans>1 friend will show here when they open the app.</Trans>
          ) : (
            <Trans>{waiting} friends will show here when they open the app.</Trans>
          )}
        </p>
      )}
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{t`What friends see`}</legend>
        <Checkbox isSelected={seeMood} onChange={onSeeMood}>
          <Trans>Friends can see my mood</Trans>
        </Checkbox>
        <Checkbox isSelected={appearOffline} onChange={onAppearOffline}>
          <Trans>Appear offline</Trans>
        </Checkbox>
      </fieldset>
      {friends.length > 0 && (
        <ul aria-label={t`Remove a friend`} className="flex flex-col divide-y divide-secondary">
          {friends.map((friend) => (
            <li key={friend.id} className="flex items-center justify-between gap-2 py-1">
              <span className="truncate text-md text-primary">{friend.identity.displayName}</span>
              <IconButton
                icon="trash"
                label={t`Remove ${friend.identity.displayName}`}
                onPress={() => void run(friend.id, () => onRemove(friend.id))}
                isLoading={busy === friend.id}
                isDisabled={busy !== null && busy !== friend.id}
              />
            </li>
          ))}
        </ul>
      )}
    </Surface>
  );
}
