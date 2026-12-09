import { FRIEND_REFRESH_SECONDS } from "@period/core/constants/friends";
import type { FriendProblem, FriendRequestRecord } from "@period/data/services/friend-service";
import { avatarToDoc } from "@period/data/utils/owner-documents";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useProfile } from "../../../hooks/use-profile.ts";
import { useSessionStore } from "../../../stores/session-store.ts";
import { stripFriend } from "../utils/friend-view.ts";
import { useFriendService } from "./use-friend-service.ts";

/**
 * Her friends, the requests to her and the requests from her. Friends are read on demand, and again every minute
 * while the screen is open and visible, because a listener would bill a read to every friend on every heartbeat.
 * Before each read, a request someone accepted is picked up, so both sides end up with the other on their list.
 */
export function useFriends() {
  const service = useFriendService();
  const { profile } = useProfile();
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["friends", uid] });

  const friends = useQuery({
    queryKey: ["friends", uid, "list"],
    enabled: service !== null,
    refetchInterval: FRIEND_REFRESH_SECONDS * 1000,
    queryFn: async () => {
      if (!service) return { friends: [], waiting: 0 };
      await service.settleSent().catch(() => false);
      const found = await service.friends();
      return {
        friends: found.friends.flatMap((f) => {
          const friend = stripFriend(f.uid, f.card, f.presence);
          return friend ? [friend] : [];
        }),
        waiting: found.waiting,
      };
    },
  });

  const incoming = useQuery({
    queryKey: ["friends", uid, "incoming"],
    enabled: service !== null,
    queryFn: () => service?.incoming() ?? [],
  });

  const outgoing = useQuery({
    queryKey: ["friends", uid, "outgoing"],
    enabled: service !== null,
    queryFn: async () => ((await service?.outgoing()) ?? []).filter((r) => r.status !== "accepted"),
  });

  const me = profile
    ? { displayName: profile.displayName, avatar: avatarToDoc(profile.avatar) }
    : null;

  return {
    available: service !== null,
    friends,
    incoming,
    outgoing,
    send: async (email: string): Promise<FriendProblem | null> => {
      if (!service || !me) return "offline";
      // The request carries her name and avatar itself, so it does not wait for her card. The card is kept up to date
      // on its own, and a failure to write it must not stop the request or be reported as one.
      const result = await service.send(email, me);
      void service.saveCard(me);
      await reload();
      return result.ok ? null : result.reason;
    },
    answer: async (request: FriendRequestRecord, answer: "accepted" | "declined" | "blocked") => {
      const result = await service?.answer(request, answer);
      await reload();
      return result;
    },
    cancel: async (request: FriendRequestRecord) => {
      const result = await service?.cancel(request);
      await reload();
      return result;
    },
    remove: async (friendUid: string) => {
      const ok = await service?.remove(friendUid);
      await reload();
      return ok ?? false;
    },
  };
}
