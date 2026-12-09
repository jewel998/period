import { describe, expect, it, vi } from "vitest";

import { increment } from "../utils/field-op.ts";
import { manifestPath, monthDoc, profileDoc } from "../utils/owner-docs.ts";
import { createMemoryDocStore } from "./memory-doc-store.ts";
import { createWriteBatcher } from "./write-batcher.ts";

const UID = "abc";

function setup() {
  const store = createMemoryDocStore();
  let timer: (() => void) | null = null;
  const onPending = vi.fn<(count: number) => void>();
  const onSynced = vi.fn<() => void>();
  const onRejected = vi.fn<(error: unknown) => void>();
  const batcher = createWriteBatcher({
    store,
    uid: UID,
    later: (run) => {
      timer = run;
      return () => {
        timer = null;
      };
    },
    onPending,
    onSynced,
    onRejected,
  });
  return {
    store,
    batcher,
    onPending,
    onSynced,
    onRejected,
    fireTimer: () => timer?.(),
    timerSet: () => timer !== null,
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("the write batcher", () => {
  it("writes a burst of changes to one day as one write, after the quiet moment", async () => {
    const { store, batcher, fireTimer } = setup();
    const month = monthDoc(UID, "2026-12");
    batcher.queue(month, { days: { "08": { flow: "light" } } });
    batcher.queue(month, { days: { "08": { flow: "heavy" }, "09": { flow: "medium" } } });
    expect(store.serverDoc(month.path)).toBeNull();

    fireTimer();
    await settle();

    expect(store.serverDoc(month.path)).toEqual({
      v: 1,
      rev: 1,
      days: { "08": { flow: "heavy" }, "09": { flow: "medium" } },
    });
  });

  it("raises the document's counter and the manifest's together, in the same batch", async () => {
    const { store, batcher } = setup();
    const month = monthDoc(UID, "2026-12");
    const profile = profileDoc(UID);
    batcher.queue(month, { days: { "08": { flow: "light" } } });
    batcher.queue(profile, { displayName: "Asha" });
    await batcher.flush();
    batcher.queue(month, { days: { "08": { flow: "heavy" } } });
    await batcher.flush();
    await settle();

    expect(store.serverDoc(month.path)?.rev).toBe(2);
    expect(store.serverDoc(profile.path)?.rev).toBe(1);
    expect(store.serverDoc(manifestPath(UID))).toEqual({
      v: 1,
      rev: { "2026-12": 2, profile: 1 },
    });
  });

  it("removes a field when asked", async () => {
    const { store, batcher } = setup();
    const month = monthDoc(UID, "2026-12");
    batcher.queue(month, { days: { "08": { flow: "light", note: "tired" } } });
    await batcher.flush();
    batcher.queue(month, { days: { "08": { note: { fieldOp: "remove" } } } });
    await batcher.flush();
    await settle();
    expect(store.serverDoc(month.path)?.days).toEqual({ "08": { flow: "light" } });
  });

  it("writes nothing when nothing is held", async () => {
    const { store, batcher, onPending } = setup();
    await batcher.flush();
    expect(onPending).not.toHaveBeenCalled();
    expect(store.serverDoc(manifestPath(UID))).toBeNull();
  });

  it("counts writes the server has not taken yet, and says when all are taken", async () => {
    const { store, batcher, onPending, onSynced } = setup();
    store.setOnline(false);
    batcher.queue(profileDoc(UID), { displayName: "Asha" });
    await batcher.flush();
    expect(onPending).toHaveBeenLastCalledWith(1);
    expect(onSynced).not.toHaveBeenCalled();

    store.setOnline(true);
    await settle();
    expect(onPending).toHaveBeenLastCalledWith(0);
    expect(onSynced).toHaveBeenCalledTimes(1);
  });

  it("reports a refused batch and does not call it synced", async () => {
    const { store, batcher, onRejected, onSynced, onPending } = setup();
    store.refuseNextCommit();
    batcher.queue(profileDoc(UID), { displayName: "Asha" });
    await batcher.flush();
    await settle();
    expect(onRejected).toHaveBeenCalledTimes(1);
    expect(onSynced).not.toHaveBeenCalled();
    expect(onPending).toHaveBeenLastCalledWith(0);
    expect(store.serverDoc(profileDoc(UID).path)).toBeNull();
  });

  it("does not leave a timer behind after a flush or a stop", async () => {
    const { batcher, timerSet } = setup();
    batcher.queue(profileDoc(UID), { displayName: "Asha" });
    expect(timerSet()).toBe(true);
    await batcher.flush();
    expect(timerSet()).toBe(false);
    batcher.queue(profileDoc(UID), { displayName: "Bea" });
    batcher.stop();
    expect(timerSet()).toBe(false);
  });

  it("keeps the person's own counters out of the patch it was given", async () => {
    const { store, batcher } = setup();
    const patch = { displayName: "Asha" };
    batcher.queue(profileDoc(UID), patch);
    await batcher.flush();
    await settle();
    expect(patch).toEqual({ displayName: "Asha" });
    expect(store.serverDoc(profileDoc(UID).path)).toEqual({ v: 1, rev: 1, displayName: "Asha" });
    expect(increment(1)).toEqual({ fieldOp: "increment", by: 1 });
  });
});
