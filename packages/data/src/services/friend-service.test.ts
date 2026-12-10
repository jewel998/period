import { createMemoryDocStore } from "@period/firebase/services/memory-doc-store";
import type { DocStore } from "@period/firebase/types/doc-store";
import {
  friendCardPath,
  friendListPath,
  friendPresencePath,
} from "@period/firebase/utils/friend-docs";
import { describe, expect, it } from "vitest";

import { createFriendService } from "./friend-service.ts";

const NOW = Date.UTC(2026, 11, 9, 10, 0, 0);
const asha = { displayName: "Asha", avatar: { class: "animal", character: "fox" } };
const ben = { displayName: "Ben", avatar: { class: "animal", character: "owl" } };

/** A store that refuses to read some paths the way the rules would, as the server does. */
function withDenied(store: DocStore, denied: readonly string[]): DocStore {
  return {
    ...store,
    read: (path, source) =>
      denied.includes(path)
        ? Promise.reject(Object.assign(new Error("denied"), { code: "permission-denied" }))
        : store.read(path, source),
  };
}

const ownerOf = (path: string) => /^friend-(?:cards|presence)\/(.+)$/.exec(path)?.[1];

/**
 * A store that reads the way the security rules do: a card or presence belongs to its owner, and a friend may read it
 * only once its owner's list holds her.
 */
function withFriendRules(store: DocStore, readerUid: string): DocStore {
  return {
    ...store,
    read: async (path, source) => {
      const who = ownerOf(path);
      if (who && who !== readerUid) {
        const list = await store.read(friendListPath(who), "server");
        const friends = Array.isArray(list?.friendUids) ? list.friendUids : [];
        if (!friends.includes(readerUid)) {
          throw Object.assign(new Error("denied"), { code: "permission-denied" });
        }
      }
      return store.read(path, source);
    },
  };
}

function setup() {
  const store = createMemoryDocStore();
  const make = (uid: string, email: string, over?: DocStore) =>
    createFriendService({
      store: over ?? store,
      uid,
      email,
      hash: (text) => Promise.resolve(`h${text.length}`),
      now: () => NOW,
    });
  return {
    store,
    make,
    asha: make("asha", "asha@example.com"),
    ben: make("ben", "ben@example.com"),
  };
}

describe("asking and answering", () => {
  it("writes a request that the other person finds by address, and refuses a second one", async () => {
    const { asha: a, ben: b } = setup();
    const sent = await a.send(" Ben@Example.com ", asha);
    expect(sent.ok).toBe(true);
    expect((await b.incoming()).map((r) => r.fromUid)).toEqual(["asha"]);
    expect(await a.send("ben@example.com", asha)).toEqual({ ok: false, reason: "already-asked" });
    expect(await a.send("asha@example.com", asha)).toEqual({ ok: false, reason: "own-email" });
  });

  it("sends with no read first when the screen knows the counts, and checks the limits from them", async () => {
    const { asha: a, store } = setup();
    let reads = 0;
    const counted = {
      ...store,
      read: (...args: Parameters<typeof store.read>) => {
        reads += 1;
        return store.read(...args);
      },
      query: (...args: Parameters<typeof store.query>) => {
        reads += 1;
        return store.query(...args);
      },
    };
    const quick = createFriendService({
      store: counted,
      uid: "asha",
      email: "asha@example.com",
      hash: (text) => Promise.resolve(`h${text.length}`),
      now: () => NOW,
    });
    expect(
      await quick.send("ben@example.com", asha, { friendCount: 0, pendingTo: [] }),
    ).toMatchObject({ ok: true });
    expect(reads).toBe(0);
    expect(await quick.send("cai@example.com", asha, { friendCount: 20, pendingTo: [] })).toEqual({
      ok: false,
      reason: "too-many-friends",
    });
    expect((await a.outgoing()).map((r) => r.toEmail)).toEqual(["ben@example.com"]);
  });

  it("puts someone on her list with no request, once, and never over a list it could not read", async () => {
    const { asha: a, store } = setup();
    expect(await a.befriend("ben")).toBe("added");
    expect(await a.befriend("ben")).toBe("added");
    expect(await a.friendUids("server")).toEqual(["ben"]);

    const failing = createFriendService({
      store: {
        ...store,
        read: () => Promise.reject(new Error("offline")),
      },
      uid: "asha",
      email: "asha@example.com",
      hash: (text) => Promise.resolve(`h${text.length}`),
      now: () => NOW,
    });
    expect(await failing.befriend("cai")).toBe("failed");
    expect(await failing.remove("ben")).toBe(false);
    expect(await a.friendUids("server")).toEqual(["ben"]);
  });

  it("accepting writes her list and the answer in one batch", async () => {
    const { asha: a, ben: b, store } = setup();
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");
    let commits = 0;
    const counted = {
      ...store,
      commit: (writes: Parameters<typeof store.commit>[0]) => {
        commits += 1;
        return store.commit(writes);
      },
    };
    const answering = createFriendService({
      store: counted,
      uid: "ben",
      email: "ben@example.com",
      hash: (text) => Promise.resolve(`h${text.length}`),
      now: () => NOW,
    });
    expect(await answering.answer(request, "accepted")).toEqual({ ok: true });
    expect(commits).toBe(1);
    expect(await b.friendUids("server")).toEqual(["asha"]);
  });

  it("puts each person on the other's list once both sides have done their part", async () => {
    const { asha: a, ben: b } = setup();
    await a.saveCard(asha);
    await b.saveCard(ben);
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");

    expect(await b.answer(request, "accepted")).toEqual({ ok: true });
    expect(await b.friendUids("server")).toEqual(["asha"]);
    expect(await a.friendUids("server")).toEqual([]);

    expect(await a.settleSent()).toBe(true);
    expect(await a.friendUids("server")).toEqual(["ben"]);
    // The accepted request is gone, so removing the friend later does not bring them back.
    expect(await a.outgoing()).toEqual([]);
    await a.remove("ben");
    expect(await a.settleSent()).toBe(false);
    expect(await a.friendUids("server")).toEqual([]);
  });

  it("does not list a declined request as waiting for an answer, and keeps the sender in the dark", async () => {
    const { asha: a, ben: b } = setup();
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");
    await b.answer(request, "blocked");
    expect(await b.incoming()).toEqual([]);
    expect(await b.friendUids("server")).toEqual([]);
    expect((await a.outgoing()).map((r) => r.status)).toEqual(["blocked"]);
  });
});

describe("friends", () => {
  it("reads each friend's card and what they said about being online", async () => {
    const { asha: a, ben: b } = setup();
    await a.saveCard(asha);
    await b.saveCard(ben);
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");
    await b.answer(request, "accepted");
    await a.settleSent();

    await b.beat({ lastSeenMs: NOW, mood: "happy", moodAtMs: NOW });
    const [friend] = (await a.friends()).friends;
    expect(friend).toMatchObject({
      uid: "ben",
      card: { displayName: "Ben" },
      presence: { lastSeenMs: NOW, mood: "happy", moodAtMs: NOW },
    });
  });

  it("keeps who her friends are out of everything a friend can read", async () => {
    const { asha: a, ben: b, store } = setup();
    await a.saveCard(asha);
    await b.saveCard(ben);
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");
    await b.answer(request, "accepted");
    await a.settleSent();
    await a.beat({ lastSeenMs: NOW, mood: "happy", moodAtMs: NOW });
    for (const path of [friendCardPath("asha"), friendPresencePath("asha")]) {
      expect(JSON.stringify(store.serverDoc(path))).not.toContain("friendUids");
      expect(JSON.stringify(store.serverDoc(path))).not.toContain("ben");
    }
    expect(store.serverDoc(friendListPath("asha"))).toMatchObject({ friendUids: ["ben"] });
  });

  it("shows a friend once both have added each other, and not before, and never drops them while they are only waiting", async () => {
    const world = setup();
    const a = world.make("asha", "asha@example.com", withFriendRules(world.store, "asha"));
    const b = world.make("ben", "ben@example.com", withFriendRules(world.store, "ben"));
    await a.saveCard(asha);
    await b.saveCard(ben);
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");

    // Ben says yes. Asha has not added him yet, so he cannot read her card. He must stay on his list.
    await b.answer(request, "accepted");
    expect(await b.friends()).toEqual({ friends: [], waiting: 1 });
    expect(await b.friendUids("server")).toEqual(["asha"]);
    expect(await b.friends()).toEqual({ friends: [], waiting: 1 });

    // Asha opens the app, finds the answer, and adds him. Now each can read the other.
    expect(await a.settleSent()).toBe(true);
    expect((await a.friends()).friends.map((f) => f.uid)).toEqual(["ben"]);
    expect((await b.friends()).friends.map((f) => f.uid)).toEqual(["asha"]);
    expect((await b.friends()).waiting).toBe(0);

    // Later Asha removes him. Ben had read her card before, so he now knows he was removed.
    await a.remove("ben");
    expect(await b.friends()).toEqual({ friends: [], waiting: 0 });
    expect(await b.friendUids("server")).toEqual([]);
  });

  it("takes off her list a friend who has removed her, but only one she had read before", async () => {
    const world = setup();
    const { store } = world;
    await world.asha.saveCard(asha);
    await store.commit([
      {
        path: friendListPath("asha"),
        data: { friendUids: ["ben", "cai"], confirmedUids: ["ben", "cai"] },
      },
    ]);
    await store.commit([
      { path: friendCardPath("cai"), data: { v: 1, displayName: "Cai", avatar: ben.avatar } },
    ]);
    const a = world.make("asha", "asha@example.com", withDenied(store, [friendCardPath("ben")]));
    expect((await a.friends()).friends.map((f) => f.uid)).toEqual(["cai"]);
    expect(await a.friendUids("server")).toEqual(["cai"]);
  });

  it("keeps a friend on the list when the network fails, and treats unreadable presence as offline", async () => {
    const world = setup();
    await world.asha.saveCard(asha);
    await world.store.commit([
      { path: friendListPath("asha"), data: { friendUids: ["ben"] } },
      { path: friendCardPath("ben"), data: { v: 1, displayName: "Ben", avatar: ben.avatar } },
    ]);
    const a = world.make(
      "asha",
      "asha@example.com",
      withDenied(world.store, [friendPresencePath("ben")]),
    );
    const [friend] = (await a.friends()).friends;
    expect(friend).toMatchObject({ uid: "ben", presence: null });
    expect(await a.friendUids("server")).toEqual(["ben"]);
  });

  it("writes nothing for a heartbeat when she has no friends, and an offline one when she hides", async () => {
    const { asha: a, store } = setup();
    await a.saveCard(asha);
    await a.beat({ lastSeenMs: NOW, mood: null, moodAtMs: null });
    expect(store.serverDoc(friendPresencePath("asha"))).toBeNull();

    await store.commit([{ path: friendListPath("asha"), data: { friendUids: ["ben"] } }]);
    await a.beat({ lastSeenMs: 0, mood: null, moodAtMs: null });
    expect(store.serverDoc(friendPresencePath("asha"))).toMatchObject({ lastSeen: 0, mood: null });
  });

  it("keeps her mood readable when she is not here, and reads an older document whose mood had no time", async () => {
    const { asha: a, ben: b, store } = setup();
    await a.saveCard(asha);
    await b.saveCard(ben);
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");
    await b.answer(request, "accepted");
    await a.settleSent();

    // She has left the app: the dot is gone, the mood she shared stays, with the time it was written.
    await b.beat({ lastSeenMs: 0, mood: "low", moodAtMs: NOW - 1000 });
    const [away] = (await a.friends()).friends;
    expect(away?.presence).toEqual({ lastSeenMs: 0, mood: "low", moodAtMs: NOW - 1000 });

    // A document written before moods had their own time is as fresh as its last beat.
    await store.commit([{ path: friendPresencePath("ben"), data: {}, delete: true }]);
    await store.commit([
      { path: friendPresencePath("ben"), data: { v: 1, lastSeen: NOW - 5000, mood: "happy" } },
    ]);
    const [older] = (await a.friends()).friends;
    expect(older?.presence).toEqual({
      lastSeenMs: NOW - 5000,
      mood: "happy",
      moodAtMs: NOW - 5000,
    });
  });
});

describe("refreshing the friends", () => {
  it("reads her requests and her list together, and settles who said yes in one write", async () => {
    const { asha: a, ben: b, store } = setup();
    await a.saveCard(asha);
    await b.saveCard(ben);
    await a.send("ben@example.com", asha);
    const [request] = await b.incoming();
    if (!request) throw new Error("no request");
    await b.answer(request, "accepted");

    const seen = { inFlight: 0, most: 0, commits: [] as string[][] };
    const watching = {
      ...store,
      read: async (...args: Parameters<typeof store.read>) => {
        seen.inFlight += 1;
        seen.most = Math.max(seen.most, seen.inFlight);
        await new Promise((resolve) => setTimeout(resolve, 0));
        seen.inFlight -= 1;
        return store.read(...args);
      },
      query: async (...args: Parameters<typeof store.query>) => {
        seen.inFlight += 1;
        seen.most = Math.max(seen.most, seen.inFlight);
        await new Promise((resolve) => setTimeout(resolve, 0));
        seen.inFlight -= 1;
        return store.query(...args);
      },
      commit: (writes: Parameters<typeof store.commit>[0]) => {
        seen.commits.push(writes.map((w) => (w.delete ? `delete ${w.path}` : `write ${w.path}`)));
        return store.commit(writes);
      },
    };
    const refreshing = createFriendService({
      store: watching,
      uid: "asha",
      email: "asha@example.com",
      hash: (text) => Promise.resolve(`h${text.length}`),
      now: () => NOW,
    });

    const result = await refreshing.refresh();

    // The requests and her list were being read at the same moment. Her list and the request's removal went in one batch,
    // and a second, later one only notes that ben's card could be read.
    expect(seen.most).toBeGreaterThanOrEqual(2);
    expect(seen.commits).toHaveLength(2);
    expect(seen.commits[0]).toHaveLength(2);
    expect(seen.commits[0]?.some((w) => w.startsWith("delete friendRequests/"))).toBe(true);
    expect(seen.commits[1]).toHaveLength(1);
    expect(result.friends.map((f) => f.uid)).toEqual(["ben"]);
    expect(await a.friendUids("server")).toEqual(["ben"]);
    expect(await a.outgoing()).toEqual([]);
  });

  it("writes nothing when nobody has said yes, and reads her list once", async () => {
    const { asha: a, store } = setup();
    let reads = 0;
    const counted = {
      ...store,
      read: (...args: Parameters<typeof store.read>) => {
        reads += 1;
        return store.read(...args);
      },
    };
    const refreshing = createFriendService({
      store: counted,
      uid: "asha",
      email: "asha@example.com",
      hash: (text) => Promise.resolve(`h${text.length}`),
      now: () => NOW,
    });
    await a.befriend("ben");
    reads = 0;
    const result = await refreshing.refresh();
    // Her list, then each friend's card and presence: three reads, and no more.
    expect(reads).toBe(3);
    expect(result.waiting).toBe(1);
  });
});
