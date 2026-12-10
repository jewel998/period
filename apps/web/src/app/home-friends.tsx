import { useLingui } from "@lingui/react/macro";
import { FriendStrip } from "@period/ui/components/friend-strip";
import { Skeleton } from "@period/ui/components/skeleton";
import { Surface } from "@period/ui/components/surface";

import { useFriendService } from "../features/people/hooks/use-friend-service.ts";
import { useFriendList } from "../features/people/hooks/use-friends.ts";

/**
 * Her friends on the home screen, so she does not have to open People to see who is online. It is the same row as in
 * People without the add button and without any way to remove someone, which stay in People. It shows nothing when she
 * is signed out or has no friends yet, and holds a place while the friends are being read so the screen below does
 * not jump.
 */
export function HomeFriends() {
  const { t } = useLingui();
  const available = useFriendService() !== null;
  const list = useFriendList();
  if (!available) return null;
  if (list.isPending) {
    return (
      <Surface aria-hidden="true" className="flex gap-3">
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="size-11 rounded-full" />
      </Surface>
    );
  }
  const friends = list.data?.friends ?? [];
  if (friends.length === 0) return null;
  return (
    <Surface aria-label={t`Friends`}>
      <FriendStrip friends={friends} nowMs={list.dataUpdatedAt} />
    </Surface>
  );
}
