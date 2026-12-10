import type { DayEntry } from "@period/core/types/day-entry";
import { createMemoryDocStore } from "@period/firebase/services/memory-doc-store";
import type { DocData, DocWrite } from "@period/firebase/types/doc-store";
import { increment } from "@period/firebase/utils/field-op";
import { manifestPath, monthDoc, profileDoc } from "@period/firebase/utils/owner-docs";
import { describe, expect, it, vi } from "vitest";

import type {
  ApplyMode,
  LocalSnapshot,
  OwnerLocalPort,
  OwnerSyncState,
  RemoteChange,
} from "../types/owner-sync.ts";
import { EMPTY_SNAPSHOT } from "../utils/local-changes.ts";
import { createOwnerSync } from "./owner-sync.ts";

const UID = "abc";
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/** The app's stores, as one object. Applying a month replaces or fills that month's days. */
function fakeLocal(start: Partial<LocalSnapshot> = {}) {
  let snapshot: LocalSnapshot = { ...EMPTY_SNAPSHOT, ...start };
  const listeners = new Set<() => void>();
  const applied: { change: RemoteChange; mode: ApplyMode }[] = [];
  const set = (next: LocalSnapshot) => {
    snapshot = next;
    for (const listener of listeners) listener();
  };
  const port: OwnerLocalPort = {
    snapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    apply: (change, mode) => {
      applied.push({ change, mode });
      if (change.kind !== "month") return;
      const remote = change.days.map((d) => d as DayEntry);
      const here = snapshot.days.filter((d) => d.date.startsWith(change.month));
      const others = snapshot.days.filter((d) => !d.date.startsWith(change.month));
      const kept =
        mode === "replace"
          ? remote
          : [...here, ...remote.filter((r) => !here.some((h) => h.date === r.date))];
      set({
        ...snapshot,
        days: [...others, ...kept].toSorted((a, b) => a.date.localeCompare(b.date)),
      });
    },
    clear: () => set(EMPTY_SNAPSHOT),
  };
  return { port, applied, set, get: () => snapshot };
}

const asha = {
  displayName: "Asha",
  avatar: { class: "animal", character: "fox" },
  birthday: "1998-04-02",
  tracksCycle: true,
} as const;

function setup(
  local: ReturnType<typeof fakeLocal>,
  settled = false,
  dirty = false,
  owner: string | null = null,
) {
  const store = createMemoryDocStore();
  const states: OwnerSyncState[] = [];
  let isSettled = settled;
  let isDirty = dirty;
  const timers: (() => void)[] = [];
  const sync = createOwnerSync({
    store,
    uid: UID,
    local: local.port,
    months: () => ["2026-11", "2026-12"],
    wasSettled: () => isSettled,
    markSettled: () => {
      isSettled = true;
    },
    deviceOwner: () => owner,
    isDirty: () => isDirty,
    setDirty: (value) => {
      isDirty = value;
    },
    later: (run) => {
      timers.push(run);
      return () => undefined;
    },
    onState: (s) => states.push(s),
    onPending: vi.fn<(count: number) => void>(),
    onSynced: vi.fn<() => void>(),
    onRejected: vi.fn<(error: unknown) => void>(),
    onError: vi.fn<(error: unknown) => void>(),
  });
  return {
    store,
    sync,
    states,
    settled: () => isSettled,
    dirty: () => isDirty,
    fireTimers: () => timers.splice(0).forEach((t) => t()),
  };
}

/** What another device writes: a month with one day, and the manifest counter, in one batch. */
function otherDevice(month: string, days: DocData): DocWrite[] {
  const doc = monthDoc(UID, month);
  return [
    { path: doc.path, data: { v: 1, rev: increment(1), days } },
    { path: manifestPath(UID), data: { v: 1, rev: { [doc.key]: increment(1) } } },
  ];
}

describe("the owner sync", () => {
  it("gives an empty account the device's data, once", async () => {
    const local = fakeLocal({
      profile: asha,
      days: [{ date: "2026-12-08", flow: "heavy" }],
    });
    const { store, sync, states, settled } = setup(local);
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "syncing"]);
    expect(settled()).toBe(true);
    expect(store.serverDoc(profileDoc(UID).path)).toMatchObject({ displayName: "Asha", rev: 1 });
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)).toMatchObject({
      rev: 1,
      days: { "08": { flow: "heavy" } },
    });
    expect(store.serverDoc(manifestPath(UID))).toEqual({
      v: 1,
      rev: { profile: 1, "2026-12": 1 },
    });
  });

  it("uploads months older than the ones on show", async () => {
    const local = fakeLocal({ days: [{ date: "2024-03-02", flow: "light" }] });
    const { store, sync } = setup(local);
    await sync.start();
    await settle();
    expect(store.serverDoc(monthDoc(UID, "2024-03").path)).toMatchObject({
      days: { "02": { flow: "light" } },
    });
  });

  it("gives an empty device the account's data and writes nothing back", async () => {
    const local = fakeLocal();
    const { store, sync, states } = setup(local);
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "heavy" } }));
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "syncing"]);
    expect(local.get().days).toEqual([
      { date: "2026-12-08", flow: "heavy", startOverride: undefined },
    ]);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.rev).toBe(1);
  });

  it("takes the account's data without asking when the device holds only her setup answers", async () => {
    const local = fakeLocal({ profile: { ...asha, displayName: "Other" } });
    const { store, sync, states, settled } = setup(local);
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "heavy" } }));
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "syncing"]);
    expect(settled()).toBe(true);
    expect(local.get().days.map((d) => d.date)).toEqual(["2026-12-08"]);
    // The account is not written to: it already had her data.
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.rev).toBe(1);
  });

  it("says so when the account holds her profile and the device cannot use it, and does not treat the account as empty", async () => {
    const local = fakeLocal();
    const { store, sync, states } = setup(local);
    store.writeFromElsewhere([
      { path: profileDoc(UID).path, data: { v: 1, rev: increment(1), displayName: 3 } },
      { path: manifestPath(UID), data: { v: 1, rev: { profile: increment(1) } } },
    ]);
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "syncing", "unreadable"]);
  });

  it("looks at the account again when the device had settled with it but now holds nothing", async () => {
    const local = fakeLocal();
    const { store, sync, states } = setup(local, true);
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "heavy" } }));
    await sync.start();
    await settle();

    expect(states[0]).toBe("restoring");
    expect(local.get().days.map((d) => d.date)).toEqual(["2026-12-08"]);
  });

  it("meets the account first when the device may hold changes it never sent, so both sides keep everything", async () => {
    // Two devices were offline with different days. This one starts again with its day not sent.
    const local = fakeLocal({ days: [{ date: "2026-12-01", flow: "light" }] });
    const { store, sync, settled, dirty } = setup(local, true, true);
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "heavy" } }));
    await sync.start();
    await settle();

    expect(settled()).toBe(true);
    expect(local.get().days.map((d) => [d.date, d.flow])).toEqual([
      ["2026-12-01", "light"],
      ["2026-12-08", "heavy"],
    ]);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.days).toEqual({
      "01": { flow: "light" },
      "08": { flow: "heavy" },
    });
    // The account has it all now, so the device is no longer in doubt.
    expect(dirty()).toBe(false);
  });

  it("does not send another account's data to this one, and removes it when it is safely in theirs", async () => {
    const local = fakeLocal({ profile: asha, days: [{ date: "2026-12-01", flow: "light" }] });
    const { store, sync, settled } = setup(local, false, false, "someone-else");
    await sync.start();
    await settle();

    expect(local.get().days).toEqual([]);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)).toBeNull();
    expect(settled()).toBe(true);
  });

  it("asks before touching another account's data that may not be in their account yet", async () => {
    const local = fakeLocal({ days: [{ date: "2026-12-01", flow: "light" }] });
    const { store, sync, states } = setup(local, false, true, "someone-else");
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "needs-choice"]);
    expect(local.get().days).toHaveLength(1);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)).toBeNull();
  });

  it("sends its own day again when it was changed later than the account's copy", async () => {
    const local = fakeLocal({ days: [{ date: "2026-12-08", flow: "heavy", updatedAt: 2000 }] });
    // As the app's stores do, the device keeps its own, later version, and says so.
    local.port.apply = (change) => (change.kind === "month" ? { keptNewer: true } : undefined);
    const { store, sync } = setup(local, true);
    await sync.start();
    await settle();
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "light", updatedAt: 1000 } }));
    await settle();
    await sync.flush();
    await settle();

    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.days).toMatchObject({
      "08": { flow: "heavy", updatedAt: 2000 },
    });
  });

  it("marks the device in doubt when she changes something, and clear once the account has it", async () => {
    const local = fakeLocal({ profile: asha });
    const { sync, dirty } = setup(local);
    await sync.start();
    await settle();
    expect(dirty()).toBe(false);

    local.set({ ...local.get(), days: [{ date: "2026-12-09", flow: "light" }] });
    expect(dirty()).toBe(true);
    await sync.flush();
    await settle();
    expect(dirty()).toBe(false);
  });

  it("waits for her choice when the device and the account both have data", async () => {
    const local = fakeLocal({ days: [{ date: "2026-12-01", flow: "light" }] });
    const { store, sync, states, settled } = setup(local);
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "heavy" } }));
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "needs-choice"]);
    expect(settled()).toBe(false);
    expect(local.applied).toHaveLength(0);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.rev).toBe(1);
  });

  it("combines: keeps the device's days, adds the account's, and loses nothing", async () => {
    const local = fakeLocal({
      days: [
        { date: "2026-12-01", flow: "light" },
        { date: "2026-12-08", flow: "spotting" },
      ],
    });
    const { store, sync, states, settled } = setup(local);
    store.writeFromElsewhere(
      otherDevice("2026-12", { "08": { flow: "heavy" }, "09": { flow: "medium" } }),
    );
    await sync.start();
    await sync.choose("combine");
    await settle();

    expect(states.at(-1)).toBe("syncing");
    expect(settled()).toBe(true);
    // The device wins where both have the day, and the account's other day is added.
    expect(local.get().days.map((d) => [d.date, d.flow])).toEqual([
      ["2026-12-01", "light"],
      ["2026-12-08", "spotting"],
      ["2026-12-09", "medium"],
    ]);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.days).toEqual({
      "01": { flow: "light" },
      "08": { flow: "spotting" },
      "09": { flow: "medium" },
    });
  });

  it("uses the account's data when she chooses it, and deletes nothing from the account", async () => {
    const local = fakeLocal({ profile: asha, days: [{ date: "2026-12-01", flow: "light" }] });
    const { store, sync } = setup(local);
    store.writeFromElsewhere(otherDevice("2026-12", { "08": { flow: "heavy" } }));
    await sync.start();
    await sync.choose("account");
    await settle();

    expect(local.get().profile).toBeNull();
    expect(local.get().days.map((d) => d.date)).toEqual(["2026-12-08"]);
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.days).toEqual({
      "08": { flow: "heavy" },
    });
  });

  it("writes a change she makes after that, and does not write the account's changes back", async () => {
    const local = fakeLocal({ profile: asha });
    const { store, sync, fireTimers } = setup(local, true);
    await sync.start();
    await settle();

    local.set({ ...local.get(), days: [{ date: "2026-12-10", flow: "medium" }] });
    fireTimers();
    await settle();
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)).toMatchObject({
      rev: 1,
      days: { "10": { flow: "medium" } },
    });

    store.writeFromElsewhere(otherDevice("2026-12", { "11": { flow: "light" } }));
    await settle();
    fireTimers();
    await settle();
    expect(local.get().days.map((d) => d.date)).toEqual(["2026-12-10", "2026-12-11"]);
    // Only the other device's write and her own one are counted. Nothing was written back.
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)?.rev).toBe(2);
  });

  it("writes the removal of a day as a removal", async () => {
    const local = fakeLocal({ days: [{ date: "2026-12-10", flow: "medium" }] });
    const { store, sync, fireTimers } = setup(local);
    await sync.start();
    await settle();

    local.set({ ...local.get(), days: [] });
    fireTimers();
    await settle();
    const days = store.serverDoc(monthDoc(UID, "2026-12").path)?.days;
    expect(days).toEqual({ "10": {} });
  });

  it("does not empty the device when the account's month has not been written", async () => {
    const local = fakeLocal({ days: [{ date: "2026-12-10", flow: "medium" }] });
    const { sync, store } = setup(local, true);
    await sync.start();
    store.writeFromElsewhere([
      { path: manifestPath(UID), data: { v: 1, rev: { "2026-11": increment(1) } } },
    ]);
    await settle();
    expect(local.get().days).toHaveLength(1);
  });

  it("says it is offline when the first look at the account fails, and goes on when asked again", async () => {
    const local = fakeLocal({ profile: asha });
    const { store, sync, states } = setup(local);
    store.setOnline(false);
    await sync.start();
    expect(states).toEqual(["restoring", "offline"]);

    store.setOnline(true);
    await sync.start();
    await settle();
    expect(states).toEqual(["restoring", "offline", "restoring", "syncing"]);
    expect(store.serverDoc(profileDoc(UID).path)).toMatchObject({ displayName: "Asha" });
  });

  it("stops writing and listening when stopped", async () => {
    const local = fakeLocal();
    const { store, sync, fireTimers } = setup(local, true);
    await sync.start();
    sync.stop();
    local.set({ ...local.get(), days: [{ date: "2026-12-10", flow: "medium" }] });
    fireTimers();
    await settle();
    expect(store.serverDoc(monthDoc(UID, "2026-12").path)).toBeNull();
  });
});

/** Makes each server read take a moment, and notes how many were going on at once and which were asked for. */
function watchReads(store: ReturnType<typeof setup>["store"]) {
  const seen = { inFlight: 0, most: 0, paths: [] as string[] };
  const real = store.read.bind(store);
  store.read = async (path, source) => {
    if (source !== "server") return real(path, source);
    seen.paths.push(path);
    seen.inFlight += 1;
    seen.most = Math.max(seen.most, seen.inFlight);
    await settle();
    seen.inFlight -= 1;
    return real(path, source);
  };
  return seen;
}

describe("how the account is read", () => {
  it("reads the documents of a new device all at once, and the manifest only once", async () => {
    const local = fakeLocal();
    const { store, sync } = setup(local);
    store.writeFromElsewhere([
      ...otherDevice("2026-11", { "03": { flow: "light" } }),
      ...otherDevice("2026-12", { "08": { flow: "heavy" } }),
    ]);
    const seen = watchReads(store);
    await sync.start();
    await settle();

    // Both months were read together, so the wait was one round trip and not two.
    expect(seen.most).toBe(2);
    expect(seen.paths.filter((p) => p === manifestPath(UID))).toHaveLength(1);
    expect(local.get().days.map((d) => d.date)).toEqual(["2026-11-03", "2026-12-08"]);
  });

  it("applies nothing when one of the documents cannot be read, and says it is offline", async () => {
    const local = fakeLocal();
    const { store, sync, states } = setup(local);
    store.writeFromElsewhere([
      ...otherDevice("2026-11", { "03": { flow: "light" } }),
      ...otherDevice("2026-12", { "08": { flow: "heavy" } }),
    ]);
    const real = store.read.bind(store);
    store.read = (path, source) =>
      path === monthDoc(UID, "2026-12").path && source === "server"
        ? Promise.reject(new Error("offline"))
        : real(path, source);
    await sync.start();
    expect(states.at(-1)).toBe("offline");
    expect(local.get().days).toEqual([]);
  });
});
