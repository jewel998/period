import { FRIEND_REFRESH_SECONDS } from "@period/core/constants/friends";
import { normalizeEmail } from "@period/core/utils/profile/email";
import type { FriendProblem, FriendRequestRecord } from "@period/data/services/friend-service";
import { avatarToDoc } from "@period/data/utils/owner-documents";
import type { StripFriend } from "@period/ui/components/friend-strip";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { useProfile } from "../../../hooks/use-profile.ts";
import { useSessionStore } from "../../../stores/session-store.ts";
import { stripFriend } from "../utils/friend-view.ts";
import { useFriendService } from "./use-friend-service.ts";

/** What the friends list holds once read. */
interface FriendsRead {
  friends: StripFriend[];
  waiting: number;
}

/**
 * Her friends as the strip draws them, and how many are still waiting to add her back. They are read on demand, and
 * again every minute while the screen is open and visible, because a listener would bill a read to every friend on every
 * heartbeat. Before each read, a request someone accepted is picked up, so both sides end up with the other on their list.
 * Every screen that shows friends reads the same list, so it is read once.
 */
export function useFriendList() {
  const service = useFriendService();
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  return useQuery({
    queryKey: ["friends", uid, "list"],
    enabled: service !== null,
    refetchInterval: FRIEND_REFRESH_SECONDS * 1000,
    queryFn: async (): Promise<FriendsRead> => {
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
}

/**
 * Puts someone on her list with no request, and reads the list again once they are on it. It is for a person she has just
 * shared with or been shared with.
 */
export function useBefriend() {
  const service = useFriendService();
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const queryClient = useQueryClient();
  // The same function until the service or the person changes, so an effect that uses it runs only then.
  return useCallback(
    async (otherUid: string): Promise<"added" | "full" | "failed"> => {
      if (!service) return "failed";
      const result = await service.befriend(otherUid);
      if (result === "added") void queryClient.invalidateQueries({ queryKey: ["friends", uid] });
      return result;
    },
    [service, uid, queryClient],
  );
}

/**
 * Her friends, the requests to her and the requests from her, and what she can do about each. A change shows at once
 * and is confirmed by reading again in the background.
 */
export function useFriends() {
  const service = useFriendService();
  const { profile } = useProfile();
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const sessionEmail = useSessionStore((s) => s.user?.email ?? null);
  const queryClient = useQueryClient();
  const listKey = ["friends", uid, "list"];
  const incomingKey = ["friends", uid, "incoming"];
  const outgoingKey = ["friends", uid, "outgoing"];
  // A change is shown at once from what the service answered, and the list is read again in the background to
  // confirm it. Waiting for that read would hold every button for several more round trips.
  const changeRequests = (
    key: readonly unknown[],
    change: (list: FriendRequestRecord[]) => FriendRequestRecord[],
  ) => {
    queryClient.setQueryData<FriendRequestRecord[]>(key, (list) => (list ? change(list) : list));
    void queryClient.invalidateQueries({ queryKey: key });
  };

  const friends = useFriendList();

  const incoming = useQuery({
    queryKey: incomingKey,
    enabled: service !== null,
    queryFn: () => service?.incoming() ?? [],
  });

  const outgoing = useQuery({
    queryKey: outgoingKey,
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
      // When the screen has read her friends and her open requests, the limits are checked from those, so the request
      // is one round trip.
      const read = friends.data;
      const known =
        read && outgoing.data
          ? {
              friendCount: read.friends.length + read.waiting,
              pendingTo: outgoing.data.filter((r) => r.status === "pending").map((r) => r.toEmail),
            }
          : undefined;
      const result = await service.send(email, me, known);
      void service.saveCard(me);
      if (!result.ok) return result.reason;
      if (uid) {
        const sent: FriendRequestRecord = {
          id: result.id,
          fromUid: uid,
          fromEmail: normalizeEmail(sessionEmail ?? ""),
          fromCard: me,
          toEmail: normalizeEmail(email),
          status: "pending",
          acceptedByUid: null,
          createdAt: Date.now(),
        };
        changeRequests(outgoingKey, (list) => [...list.filter((r) => r.id !== sent.id), sent]);
      }
      return null;
    },
    answer: async (request: FriendRequestRecord, answer: "accepted" | "declined" | "blocked") => {
      const result = await service?.answer(request, answer);
      if (result?.ok) {
        // The new friend cannot be read until they have added her back, so for now they are one more waiting.
        if (answer === "accepted") {
          queryClient.setQueryData<FriendsRead>(listKey, (read) =>
            read ? { ...read, waiting: read.waiting + 1 } : read,
          );
          void queryClient.invalidateQueries({ queryKey: listKey });
        }
        changeRequests(incomingKey, (list) => list.filter((r) => r.id !== request.id));
      }
      return result;
    },
    cancel: async (request: FriendRequestRecord) => {
      const result = await service?.cancel(request);
      if (result?.ok)
        changeRequests(outgoingKey, (list) => list.filter((r) => r.id !== request.id));
      return result;
    },
    remove: async (friendUid: string) => {
      const ok = (await service?.remove(friendUid)) ?? false;
      if (ok) {
        queryClient.setQueryData<FriendsRead>(listKey, (read) =>
          read ? { ...read, friends: read.friends.filter((f) => f.id !== friendUid) } : read,
        );
        void queryClient.invalidateQueries({ queryKey: listKey });
      }
      return ok;
    },
  };
}
