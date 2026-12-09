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
  return { lastSeenMs: data.lastSeen, mood };
}

async function attempt<R extends { ok: boolean }>(
  run: () => Promise<R>,
): Promise<R | { ok: false; reason: "offline" }> {
  try {
    return await run();
  } catch {
    return { ok: false, reason: "offline" };
  }
}

/**
 * Friends: a name and avatar on a public card, a heartbeat that says she is here, and requests between two people.
 * Each side only ever writes its own documents. Adding someone only lets that person see her card and her presence,
 * so her list is hers to change freely. A friend who removed her shows up as a card that can no longer be read, and
 * is then taken off the list.
 */
export function createFriendService(ports: FriendServicePorts) {
  const { store, uid } = ports;

  const myFriendUids = async (source: "cache" | "server"): Promise<string[]> => {
    const list = await store.read(friendListPath(uid), source).catch(() => null);
    return textList(list?.friendUids);
  };

  /**
   * Writes her list of friends. It is a document only she can read. Her card and her presence, which her friends read,
   * hold no list, so one friend cannot see who the others are. The rules look this list up to decide who may read them.
   */
  async function writeList(friendUids: readonly string[]): Promise<void> {
    await store.commit([
      { path: friendListPath(uid), data: { v: 1, friendUids: [...friendUids] } },
    ]);
  }

  async function requestsWhere(field: "toEmail" | "fromUid", value: string) {
    const found = await store.query(FRIEND_REQUESTS, field, value);
    return found.flatMap((f) => {
      const record = toRequest(f.id, f.data);
      return record ? [record] : [];
    });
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
     * Her friends, each with their card and presence. A friend whose card she can no longer read has removed her, so
     * they are taken off her list. Presence she may not read just means offline.
     */
    friends: async (): Promise<FriendRecord[]> => {
      const list = await myFriendUids("server");
      type Read =
        | { kind: "friend"; friendUid: string; card: DocData; presence: Presence | null }
        | { kind: "gone"; friendUid: string }
        | { kind: "unknown"; friendUid: string };
      const read: Read[] = await Promise.all(
        list.map(async (friendUid): Promise<Read> => {
          try {
            const card = await store.read(friendCardPath(friendUid), "server");
            if (!card) return { kind: "gone", friendUid };
            const presence = await store
              .read(friendPresencePath(friendUid), "server")
              .catch(() => null);
            return { kind: "friend", friendUid, card, presence: toPresence(presence) };
          } catch (error) {
            // A card she may not read means she is no longer a friend. Any other failure is left for the next try.
            return { kind: isDenied(error) ? "gone" : "unknown", friendUid };
          }
        }),
      );
      const gone = read.filter((r) => r.kind === "gone").map((r) => r.friendUid);
      if (gone.length > 0) {
        await writeList(list.filter((f) => !gone.includes(f))).catch(() => undefined);
      }
      return read.flatMap((r) =>
        r.kind === "friend" ? [{ uid: r.friendUid, card: r.card, presence: r.presence }] : [],
      );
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
    send: (toEmailRaw: string, me: CardInput): Promise<FriendResult<{ id: string }>> =>
      attempt(async () => {
        if (!ports.email) return { ok: false, reason: "needs-email" };
        const toEmail = normalizeEmail(toEmailRaw);
        const [friends, sent] = await Promise.all([
          myFriendUids("server"),
          requestsWhere("fromUid", uid),
        ]);
        const problem = friendRequestProblem({
          toEmail,
          ownEmail: ports.email,
          friendCount: friends.length,
          pendingTo: sent.filter((r) => r.status === "pending").map((r) => r.toEmail),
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
          const friends = await myFriendUids("server");
          if (friends.length >= MAX_FRIENDS) return { ok: false, reason: "too-many-friends" };
          if (!friends.includes(request.fromUid)) {
            await writeList([...friends, request.fromUid]);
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
      const accepted = sent.filter((r) => r.status === "accepted" && r.acceptedByUid);
      if (accepted.length === 0) return false;
      const friends = await myFriendUids("server");
      const next = [...friends];
      for (const r of accepted) {
        if (r.acceptedByUid && !next.includes(r.acceptedByUid) && next.length < MAX_FRIENDS) {
          next.push(r.acceptedByUid);
        }
      }
      if (next.length !== friends.length) await writeList(next);
      await store.commit(
        accepted.map((r): DocWrite => ({ path: friendRequestPath(r.id), data: {}, delete: true })),
      );
      return next.length !== friends.length;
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
      myFriendUids("server")
        .then((list) => writeList(list.filter((f) => f !== friendUid)))
        .then(() => true)
        .catch(() => false),

    /**
     * Writes the heartbeat. `presence.lastSeenMs` is 0 when she appears offline. With no friends there is nobody to
     * read it, so nothing is written.
     */
    beat: async (presence: Presence): Promise<boolean> => {
      try {
        const list = await myFriendUids("cache");
        if (list.length === 0) return true;
        await store.commit([
          {
            path: friendPresencePath(uid),
            data: { v: 1, lastSeen: presence.lastSeenMs, mood: presence.mood },
          },
        ]);
        return true;
      } catch {
        return false;
      }
    },
  };
}
