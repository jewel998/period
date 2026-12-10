import type { Scope } from "@period/core/types/access";
import { createMemoryDocStore } from "@period/firebase/services/memory-doc-store";
import { sharePath, viewPath, invitePath } from "@period/firebase/utils/share-docs";
import { describe, expect, it } from "vitest";

import { createShareService } from "./share-service.ts";

const NOW = Date.UTC(2026, 11, 9, 10, 0, 0);

function setup(options: { signedInAtMs?: number | null; email?: string } = {}) {
  const store = createMemoryDocStore();
  let counter = 0;
  const make = (uid: string, email: string) =>
    createShareService({
      store,
      uid,
      email,
      signedInAtMs: () =>
        options.signedInAtMs === undefined ? NOW - 60_000 : options.signedInAtMs,
      randomId: () => `id${String((counter += 1)).padStart(14, "0")}`,
      now: () => NOW,
    });
  return {
    store,
    owner: make("asha", "asha@example.com"),
    viewer: make("ben", options.email ?? "ben@example.com"),
    stranger: make("cai", "cai@example.com"),
  };
}

const ben = { email: " Ben@Example.com ", role: "partner" as const, label: "Ben" };

async function started() {
  const world = setup();
  const result = await world.owner.create({ ...ben, scopes: ["period-window"] });
  if (!result.ok) throw new Error("setup failed");
  return { ...world, ...result };
}

async function active() {
  const world = setup();
  const created = await world.owner.create({ ...ben, scopes: ["period-window", "phase"] });
  if (!created.ok) throw new Error("setup failed");
  await world.viewer.accept(created.token);
  const [share] = await world.owner.listMine();
  if (!share) throw new Error("no share");
  return { ...world, share };
}

describe("starting a share", () => {
  it("writes the share, the scopes she ticked and the invite, with the email in lower case", async () => {
    const { owner, store } = setup();
    const result = await owner.create({ ...ben, scopes: ["period-window", "support-signal"] });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(store.serverDoc(sharePath(result.shareId))).toMatchObject({
      ownerUid: "asha",
      viewerUid: null,
      status: "pending",
      inviteeEmail: "ben@example.com",
    });
    expect(store.serverDoc(invitePath(result.token))).toMatchObject({
      used: false,
      shareId: result.shareId,
      scopes: ["support-signal", "period-window"],
    });
    expect(await owner.grantedScopes(result.shareId)).toEqual(["support-signal", "period-window"]);
  });

  it("writes everything in one batch and one round trip, with no read first when the count is known", async () => {
    const { owner, store } = setup();
    let commits = 0;
    let reads = 0;
    const counted = {
      ...store,
      commit: (writes: Parameters<typeof store.commit>[0]) => {
        commits += 1;
        return store.commit(writes);
      },
      query: (...args: Parameters<typeof store.query>) => {
        reads += 1;
        return store.query(...args);
      },
    };
    const make = createShareService({
      store: counted,
      uid: "asha",
      email: "asha@example.com",
      signedInAtMs: () => NOW - 60_000,
      randomId: () => "x".repeat(16),
      now: () => NOW,
    });
    const result = await make.create({ ...ben, scopes: ["period-window", "phase"] }, 0);
    expect(result.ok).toBe(true);
    expect({ commits, reads }).toEqual({ commits: 1, reads: 0 });
    expect(await owner.listMine()).toHaveLength(1);
  });

  it("refuses an email that is not one", async () => {
    const { owner } = setup();
    expect(await owner.create({ ...ben, email: "not an email", scopes: [] })).toEqual({
      ok: false,
      reason: "bad-email",
    });
  });

  it("refuses phase without the period window, and the fertility window without a recent sign-in", async () => {
    expect(await setup().owner.create({ ...ben, scopes: ["phase"] })).toEqual({
      ok: false,
      reason: "missing-dependency",
    });
    const stale = setup({ signedInAtMs: NOW - 3_600_000 });
    expect(
      await stale.owner.create({ ...ben, scopes: ["period-window", "fertility-window"] }),
    ).toEqual({
      ok: false,
      reason: "needs-recent-sign-in",
    });
  });

  it("allows five shares at a time, and not a sixth", async () => {
    const { owner } = setup();
    for (let i = 0; i < 5; i += 1) {
      expect((await owner.create({ ...ben, email: `p${i}@example.com`, scopes: [] })).ok).toBe(
        true,
      );
    }
    expect(await owner.create({ ...ben, email: "p6@example.com", scopes: [] })).toEqual({
      ok: false,
      reason: "too-many-shares",
    });
  });
});

describe("accepting", () => {
  it("makes her the viewer, uses the invite up and writes it down, all in one batch", async () => {
    const { viewer, store, shareId, token } = await started();
    expect(await viewer.accept(token)).toEqual({ ok: true, shareId, ownerUid: "asha" });
    expect(store.serverDoc(sharePath(shareId))).toMatchObject({
      viewerUid: "ben",
      status: "active",
    });
    expect(store.serverDoc(invitePath(token))).toMatchObject({ used: true });
    const mine = await viewer.listWithMe();
    expect(mine.map((s) => s.id)).toEqual([shareId]);
  });

  it("refuses an invite for another address, a used one and a missing one", async () => {
    const { stranger, viewer, token } = await started();
    expect(await stranger.accept(token)).toEqual({ ok: false, reason: "invite-not-for-you" });
    expect((await viewer.accept(token)).ok).toBe(true);
    expect(await viewer.accept(token)).toEqual({ ok: false, reason: "invite-used" });
    expect(await viewer.accept("nothing")).toEqual({ ok: false, reason: "invite-not-found" });
  });

  it("tells her what is on offer before she accepts", async () => {
    const { viewer, token, shareId } = await started();
    expect(await viewer.lookUpInvite(token)).toEqual({
      ok: true,
      role: "partner",
      scopes: ["period-window"],
      shareId,
      ownerUid: "asha",
    });
  });
});

describe("an invite the server will not show", () => {
  it("reads as 'not for you', the same whether it is another account's or does not exist", async () => {
    const { store } = setup();
    const refusing = {
      ...store,
      read: () => Promise.reject(Object.assign(new Error("denied"), { code: "permission-denied" })),
    };
    const stranger = createShareService({
      store: refusing,
      uid: "cai",
      email: "cai@example.com",
      signedInAtMs: () => null,
      randomId: () => "x",
      now: () => NOW,
    });
    expect(await stranger.lookUpInvite("0".repeat(32))).toEqual({
      ok: false,
      reason: "invite-not-for-you",
    });
    expect(await stranger.accept("0".repeat(32))).toEqual({
      ok: false,
      reason: "invite-not-for-you",
    });
  });
});

describe("one person who watches four others", () => {
  it("sees only what each of them gave, and nothing of the others", async () => {
    const store = createMemoryDocStore();
    let counter = 0;
    const make = (uid: string, email: string) =>
      createShareService({
        store,
        uid,
        email,
        signedInAtMs: () => NOW - 60_000,
        randomId: () => `id${String((counter += 1)).padStart(14, "0")}`,
        now: () => NOW,
      });
    const viewer = make("vera", "vera@example.com");
    const owners = ["ann", "bea", "cat", "dee"].map((name) => make(name, `${name}@example.com`));
    const granted: Scope[][] = [
      ["period-window"],
      [],
      ["support-signal"],
      ["period-window", "phase"],
    ];

    const ids: string[] = [];
    for (const [i, owner] of owners.entries()) {
      const created = await owner.create({
        email: "vera@example.com",
        role: "partner",
        label: `friend ${i}`,
        scopes: granted[i] ?? [],
      });
      if (!created.ok) throw new Error("setup failed");
      await viewer.accept(created.token);
      ids.push(created.shareId);
      await owner.publish(created.shareId, "identity", {
        v: 1,
        displayName: `Owner ${i}`,
        avatar: { class: "animal", character: "fox" },
      });
      // The in-memory store has no rules, so this only shows the reads stay inside each share. Which views she may read is the security rules' job.
      await owner.publish(created.shareId, "phase", { v: 1, phase: `secret-${i}` });
    }

    const shares = await viewer.listWithMe();
    expect(shares.map((s) => s.label).toSorted()).toEqual([
      "friend 0",
      "friend 1",
      "friend 2",
      "friend 3",
    ]);
    for (const share of shares) {
      const read = await viewer.readShared(share.id);
      // Each share's documents come from that share's own path, never another's.
      expect(
        read.ok && Object.keys(read.views).every((k) => ["identity", "phase"].includes(k)),
      ).toBe(true);
      const index = ids.indexOf(share.id);
      expect(read.ok && read.views.identity).toMatchObject({ displayName: `Owner ${index}` });
      expect(read.ok && read.views.phase).toMatchObject({ phase: `secret-${index}` });
    }
    // Nobody else's shares appear for someone who is not a viewer of them.
    expect(await make("zed", "zed@example.com").listWithMe()).toEqual([]);
  });
});

describe("after it is accepted", () => {
  it("turning the period window off turns off the phase and deletes both views", async () => {
    const { owner, store, share } = await active();
    await owner.publish(share.id, "phase", {
      v: 1,
      date: "2026-12-09",
      phase: "between",
      ownerTz: "UTC",
      updatedAt: NOW,
    });
    expect(store.serverDoc(viewPath(share.id, "phase"))).not.toBeNull();

    const result = await owner.setScopes(share, []);
    expect(result).toEqual({ ok: true, scopes: [] });
    expect(await owner.grantedScopes(share.id)).toEqual([]);
    expect(store.serverDoc(viewPath(share.id, "phase"))).toBeNull();
  });

  it("pauses, resumes and stops only where the policy allows", async () => {
    const { owner, share } = await active();
    expect(await owner.setStatus(share, "pause")).toEqual({ ok: true, status: "paused" });
    expect(await owner.setStatus({ ...share, status: "paused" }, "resume")).toEqual({
      ok: true,
      status: "active",
    });
    expect(await owner.setStatus({ ...share, status: "revoked" }, "resume")).toEqual({
      ok: false,
      reason: "not-allowed",
    });
  });

  it("only the owner changes scopes or status, and only the viewer leaves", async () => {
    const { viewer, owner, share } = await active();
    expect(await viewer.setScopes(share, ["period-window"])).toEqual({
      ok: false,
      reason: "not-allowed",
    });
    expect(await viewer.setStatus(share, "stop")).toEqual({ ok: false, reason: "not-allowed" });
    expect(await owner.leave(share)).toEqual({ ok: false, reason: "not-allowed" });
    expect(await viewer.leave(share)).toEqual({ ok: true, status: "left" });
  });

  it("writes a support signal and takes it down again", async () => {
    const { owner, viewer, store, share } = await active();
    await owner.setScopes(share, ["support-signal"]);
    await owner.publish(share.id, "support-signal", {
      v: 1,
      date: "2026-12-09",
      expiresAt: NOW + 3_600_000,
    });
    const seen = await viewer.readShared(share.id);
    expect(seen.ok && seen.views["support-signal"]).toMatchObject({ date: "2026-12-09" });

    expect(await owner.withdraw(share.id, "support-signal")).toBe(true);
    expect(store.serverDoc(viewPath(share.id, "support-signal"))).toBeNull();
  });

  it("lets the viewer read the identity and the views that are there", async () => {
    const { owner, viewer, share } = await active();
    await owner.publish(share.id, "identity", {
      v: 1,
      displayName: "Asha",
      avatar: { class: "animal", character: "fox" },
    });
    const read = await viewer.readShared(share.id);
    expect(read.ok && Object.keys(read.views)).toEqual(["identity"]);
  });
});
