import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import { MAX_FRIENDS } from "@period/core/constants/friends";
import type { Presence } from "@period/core/types/friends";
import {
  friendRequestExpired,
  friendRequestProblem,
} from "@period/core/utils/friends/friend-requests";
import { normalizeEmail } from "@period/core/utils/profile/email";
import type { DocData, DocStore, DocValue, DocWrite } from "@period/firebase/types/doc-store";
import { isList, isMap } from "@period/firebase/utils/doc-value";
import {
  friendCardPath,
  friendListPath,
  friendPresencePath,
  friendRequestPath,
  FRIEND_REQUESTS,
} from "@period/firebase/utils/friend-docs";

/** A request as the app reads it. The name and avatar are as the sender wrote them and are checked where they are drawn. */
export interface FriendRequestRecord {
  id: string;
  fromUid: string;
  fromEmail: string;
  /** The sender's name and avatar, as stored. */
  fromCard: DocData;
  toEmail: string;
  status: "pending" | "accepted" | "declined" | "blocked";
  acceptedByUid: string | null;
  createdAt: number;
}

/** One friend: their card as stored, and what they last said about being online. */
export interface FriendRecord {
  uid: string;
  card: DocData;
  presence: Presence | null;
}

export type FriendProblem =
  | "bad-email"
  | "own-email"
  | "too-many-friends"
  | "too-many-pending"
  | "already-asked"
  | "needs-email"
  | "refused"
  | "offline";

export type FriendResult<T> = ({ ok: true } & T) | { ok: false; reason: FriendProblem };

export interface FriendServicePorts {
  store: DocStore;
  uid: string;
  /** The Google account's address, as the sign-in token has it. */
  email: string | null;
  /** A short fixed fingerprint of a text, so one request to one address has one id. */
  hash: (text: string) => Promise<string>;
  now: () => number;
}

/** Her list of friends, and which of them are confirmed. */
interface ListState {
  friends: string[];
  confirmed: string[];
}

/** What a screen already knows of her friends, so a request need not read it again. */
export interface FriendCounts {
  friendCount: number;
  /** The addresses she asked who have not answered. */
  pendingTo: readonly string[];
}

/** Her own name and avatar, as the card holds them. */
export interface CardInput {
  displayName: string;
  avatar: DocData;
}

/** The server said the rules do not let her read it, as opposed to the network failing. */
const isDenied = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === "permission-denied";

const textList = (value: DocValue | undefined): string[] =>
  isList(value) ? value.flatMap((v) => (typeof v === "string" ? [v] : [])) : [];

function toRequest(id: string, data: DocData): FriendRequestRecord | null {
  const { fromUid, fromEmail, fromName, fromAvatar, toEmail, status, acceptedByUid, createdAt } =
    data;
  if (typeof fromUid !== "string" || typeof fromEmail !== "string" || typeof toEmail !== "string") {
    return null;
  }
  if (
    status !== "pending" &&
    status !== "accepted" &&
    status !== "declined" &&
    status !== "blocked"
  ) {
    return null;
  }
  return {
    id,
    fromUid,
    fromEmail,
    fromCard: {
      displayName: typeof fromName === "string" ? fromName : "",
      avatar: isMap(fromAvatar) ? fromAvatar : {},
    },
    toEmail,
    status,
    acceptedByUid: typeof acceptedByUid === "string" ? acceptedByUid : null,
    createdAt: typeof createdAt === "number" ? createdAt : 0,
  };
}

function toPresence(data: DocData | null): Presence | null {
  if (!data || typeof data.lastSeen !== "number") return null;
  const mood = MOOD_CATEGORIES.find((m) => m === data.mood) ?? null;
  // A document from before moods had their own time is as fresh as its last beat.
  const moodAtMs =
    mood === null ? null : typeof data.moodAt === "number" ? data.moodAt : data.lastSeen;
  return { lastSeenMs: data.lastSeen, mood, moodAtMs };
}

/** A call the server refused is not the same as no network, and each is told to her in its own words. */
async function attempt<R extends { ok: boolean }>(
  run: () => Promise<R>,
): Promise<R | { ok: false; reason: "offline" | "refused" }> {
  try {
    return await run();
  } catch (error) {
    return { ok: false, reason: isDenied(error) ? "refused" : "offline" };
  }
}

/**
 * Friends: a name and avatar on a public card, a heartbeat that says she is here, and requests between two people.
 * Each side only ever writes its own documents. Adding someone only lets that person see her card and her presence,
 * so her list is hers to change freely. A friend who removed her shows up as a card that can no longer be read, and
 * is then taken off the list, once she has read their card at least once (before that they have only not added her yet).
 */
export function createFriendService(ports: FriendServicePorts) {
  const { store, uid } = ports;

  /** Her friends, and which of them are confirmed: she has read their card, so they have added her too. */
  const myList = async (
    source: "cache" | "server",
    /** A change to the list must stop when the list cannot be read, or it would write over friends it never saw. */
    strict = false,
  ): Promise<{ friends: string[]; confirmed: string[] }> => {
    const read = store.read(friendListPath(uid), source);
    const list = await (strict ? read : read.catch(() => null));
    const friends = textList(list?.friendUids);
    return { friends, confirmed: textList(list?.confirmedUids).filter((f) => friends.includes(f)) };
  };
  const myFriendUids = async (source: "cache" | "server"): Promise<string[]> =>
    (await myList(source)).friends;

  /**
   * Writes her list of friends. It is a document only she can read. Her card and her presence, which her friends read,
   * hold no list, so one friend cannot see who the others are. The rules look this list up to decide who may read them.
   */
  const listWrite = (
    friendUids: readonly string[],
    confirmedUids: readonly string[],
  ): DocWrite => ({
    path: friendListPath(uid),
    data: {
      v: 1,
      friendUids: [...friendUids],
      confirmedUids: confirmedUids.filter((c) => friendUids.includes(c)),
    },
  });
  async function writeList(
    friendUids: readonly string[],
    confirmedUids: readonly string[],
  ): Promise<void> {
    await store.commit([listWrite(friendUids, confirmedUids)]);
  }

  async function requestsWhere(field: "toEmail" | "fromUid", value: string) {
    const found = await store.query(FRIEND_REQUESTS, field, value);
    return found.flatMap((f) => {
      const record = toRequest(f.id, f.data);
      return record ? [record] : [];
    });
  }

  /** One read of her friends: each friend's card and presence, and who is still waiting to add her back. */
  async function readFriends({
    friends: list,
    confirmed,
  }: ListState): Promise<{ friends: FriendRecord[]; waiting: number }> {
    type Read =
      | { kind: "friend"; friendUid: string; card: DocData; presence: Presence | null }
      | { kind: "refused"; friendUid: string }
      | { kind: "unknown"; friendUid: string };
    const read: Read[] = await Promise.all(
      list.map(async (friendUid): Promise<Read> => {
        try {
          // The card and the presence are read together. Presence she may not read means offline.
          const [card, presence] = await Promise.all([
            store.read(friendCardPath(friendUid), "server"),
            store.read(friendPresencePath(friendUid), "server").catch(() => null),
          ]);
          if (!card) return { kind: "refused", friendUid };
          return { kind: "friend", friendUid, card, presence: toPresence(presence) };
        } catch (error) {
          // Any other failure is left for the next try.
          return { kind: isDenied(error) ? "refused" : "unknown", friendUid };
        }
      }),
    );
    const readable = read.filter((r) => r.kind === "friend").map((r) => r.friendUid);
    const removedHer = read
      .filter((r) => r.kind === "refused" && confirmed.includes(r.friendUid))
      .map((r) => r.friendUid);
    const nextFriends = list.filter((f) => !removedHer.includes(f));
    const nextConfirmed = [...new Set([...confirmed, ...readable])].filter(
      (f) => !removedHer.includes(f),
    );
    if (removedHer.length > 0 || nextConfirmed.length !== confirmed.length) {
      await writeList(nextFriends, nextConfirmed).catch(() => undefined);
    }
    return {
      friends: read.flatMap((r) =>
        r.kind === "friend" ? [{ uid: r.friendUid, card: r.card, presence: r.presence }] : [],
      ),
      waiting: read.filter((r) => r.kind === "refused" && !confirmed.includes(r.friendUid)).length,
    };
  }

  /**
   * Takes the people who said yes to her requests onto her list, and deletes those requests so a friend she removes
   * later is not added again. Her list and the deletions are separate documents that depend on nothing in each other, so
   * they go in one batch, one round trip. It gives back the list as it is now, and whether it changed.
   */
  async function settleWith(
    sent: readonly FriendRequestRecord[],
    current: ListState,
  ): Promise<{ list: ListState; changed: boolean }> {
    const accepted = sent.filter((r) => r.status === "accepted" && r.acceptedByUid);
    if (accepted.length === 0) return { list: current, changed: false };
    const next = [...current.friends];
    for (const r of accepted) {
      if (r.acceptedByUid && !next.includes(r.acceptedByUid) && next.length < MAX_FRIENDS) {
        next.push(r.acceptedByUid);
      }
    }
    const changed = next.length !== current.friends.length;
    await store.commit([
      ...(changed ? [listWrite(next, current.confirmed)] : []),
      ...accepted.map((r): DocWrite => ({ path: friendRequestPath(r.id), data: {}, delete: true })),
    ]);
    return {
      list: { friends: next, confirmed: current.confirmed.filter((c) => next.includes(c)) },
      changed,
    };
  }

  return {
    /** Her own list of friends, from this device if it has it. */
    friendUids: myFriendUids,

    /** Keeps the name and avatar on her card up to date. */
    saveCard: (card: CardInput): Promise<boolean> =>
      store
        .commit([{ path: friendCardPath(uid), data: { v: 1, ...card } }])
        .then(() => true)
        .catch(() => false),

    /**
     * Her friends, each with their card and presence, and how many are still waiting to add her back.
     *
     * Adding a friend is two steps, one by each person, so for a while one side can read the other and not the reverse.
     * A card she cannot read is only "removed her" once she has read it before. Until then the friend is waiting, and
     * stays on her list. A friend who has removed her is taken off the list. Presence she may not read means offline.
     */
    friends: async (): Promise<{ friends: FriendRecord[]; waiting: number }> =>
      readFriends(await myList("server")),

    /**
     * Everything the friends screen needs, in as few round trips as possible: the requests she sent and her list are
     * read together, those who said yes are put on the list in one write, and then each friend is read. Before, each of
     * these waited for the one before.
     */
    refresh: async (): Promise<{ friends: FriendRecord[]; waiting: number }> => {
      const [sent, current] = await Promise.all([
        requestsWhere("fromUid", uid).catch((): FriendRequestRecord[] => []),
        myList("server", true),
      ]);
      const { list } = await settleWith(sent, current).catch(() => ({ list: current }));
      return readFriends(list);
    },

    /** Requests addressed to her, still waiting and not run out. */
    incoming: async (): Promise<FriendRequestRecord[]> => {
      if (!ports.email) return [];
      const found = await requestsWhere("toEmail", normalizeEmail(ports.email));
      return found.filter(
        (r) => r.status === "pending" && !friendRequestExpired(r.createdAt, ports.now()),
      );
    },

    /** Requests she sent that have not been settled yet. */
    outgoing: async (): Promise<FriendRequestRecord[]> => {
      return requestsWhere("fromUid", uid);
    },

    /** Asks someone to be a friend. Nothing is sent: it is a document they find when they sign in. */
    send: (
      toEmailRaw: string,
      me: CardInput,
      known?: FriendCounts,
    ): Promise<FriendResult<{ id: string }>> =>
      attempt(async () => {
        if (!ports.email) return { ok: false, reason: "needs-email" };
        const toEmail = normalizeEmail(toEmailRaw);
        // The screen has usually read both already, and the limits are the app's own courtesy, so a screen that knows
        // them says so and the request is one round trip. Otherwise they are read first.
        const counts: FriendCounts =
          known ??
          (await (async () => {
            const [friends, sent] = await Promise.all([
              myFriendUids("server"),
              requestsWhere("fromUid", uid),
            ]);
            return {
              friendCount: friends.length,
              pendingTo: sent.filter((r) => r.status === "pending").map((r) => r.toEmail),
            };
          })());
        const problem = friendRequestProblem({
          toEmail,
          ownEmail: ports.email,
          friendCount: counts.friendCount,
          pendingTo: counts.pendingTo,
        });
        if (problem) return { ok: false, reason: problem };
        const id = `${uid}_${await ports.hash(toEmail)}`;
        await store.commit([
          {
            path: friendRequestPath(id),
            data: {
              v: 1,
              fromUid: uid,
              fromEmail: normalizeEmail(ports.email),
              fromName: me.displayName,
              fromAvatar: me.avatar,
              toEmail,
              status: "pending",
              acceptedByUid: null,
              createdAt: ports.now(),
            },
          },
        ]);
        return { ok: true, id };
      }),

    /** Accept, decline or block. Accepting also puts the sender on her own list. A block is never lifted by the sender. */
    answer: (
      request: FriendRequestRecord,
      answer: "accepted" | "declined" | "blocked",
    ): Promise<FriendResult<unknown>> =>
      attempt(async () => {
        const writes: DocWrite[] = [];
        if (answer === "accepted") {
          const { friends, confirmed } = await myList("server", true);
          if (friends.length >= MAX_FRIENDS) return { ok: false, reason: "too-many-friends" };
          // Her list and the answer are two documents that depend on nothing in each other, so they go together.
          if (!friends.includes(request.fromUid)) {
            writes.push(listWrite([...friends, request.fromUid], confirmed));
          }
        }
        writes.push({
          path: friendRequestPath(request.id),
          data: {
            status: answer,
            ...(answer === "accepted" ? { acceptedByUid: uid } : {}),
          },
        });
        await store.commit(writes);
        return { ok: true };
      }),

    /**
     * Picks up the requests she sent that were accepted: each person who said yes goes on her list, and the request is
     * deleted so a friend she later removes is not added again. It says whether the list changed.
     */
    settleSent: async (): Promise<boolean> => {
      const sent = await requestsWhere("fromUid", uid);
      // Her list is only read when someone said yes, so a check with nothing to do costs one read.
      if (!sent.some((r) => r.status === "accepted" && r.acceptedByUid)) return false;
      const { changed } = await settleWith(sent, await myList("server", true));
      return changed;
    },

    /**
     * Puts someone on her list with no request, for a person she has just shared with or been shared with. Adding them
     * only lets them see her card and presence, and she can remove them at any time. It says what happened.
     */
    befriend: async (otherUid: string): Promise<"added" | "full" | "failed"> => {
      if (otherUid === uid) return "added";
      try {
        const { friends, confirmed } = await myList("server", true);
        if (friends.includes(otherUid)) return "added";
        if (friends.length >= MAX_FRIENDS) return "full";
        await writeList([...friends, otherUid], confirmed);
        return "added";
      } catch {
        return "failed";
      }
    },

    /** Takes back a request she sent, or clears one. */
    cancel: (request: FriendRequestRecord): Promise<FriendResult<unknown>> =>
      attempt(async () => {
        if (request.fromUid !== uid) return { ok: false, reason: "offline" };
        await store.commit([{ path: friendRequestPath(request.id), data: {}, delete: true }]);
        return { ok: true };
      }),

    /** Removes a friend. They can no longer read her card or presence from this moment. */
    remove: (friendUid: string): Promise<boolean> =>
      myList("server", true)
        .then(({ friends, confirmed }) =>
          writeList(
            friends.filter((f) => f !== friendUid),
            confirmed.filter((f) => f !== friendUid),
          ),
        )
        .then(() => true)
        .catch(() => false),

    /**
     * Writes the heartbeat. `presence.lastSeenMs` is 0 when she appears offline or is not here, and her mood stays. With no friends there is nobody to
     * read it, so nothing is written.
     */
    beat: async (presence: Presence): Promise<boolean> => {
      try {
        const list = await myFriendUids("cache");
        if (list.length === 0) return true;
        await store.commit([
          {
            path: friendPresencePath(uid),
            data: {
              v: 1,
              lastSeen: presence.lastSeenMs,
              mood: presence.mood,
              moodAt: presence.moodAtMs,
            },
          },
        ]);
        return true;
      } catch {
        return false;
      }
    },
  };
}
