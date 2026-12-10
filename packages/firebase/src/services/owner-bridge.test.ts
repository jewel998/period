import { describe, expect, it, vi } from "vitest";

import type { DocData } from "../types/doc-store.ts";
import { increment } from "../utils/field-op.ts";
import { manifestPath, monthDoc, profileDoc, settingsDoc } from "../utils/owner-docs.ts";
import { createMemoryDocStore } from "./memory-doc-store.ts";
import { createOwnerBridge } from "./owner-bridge.ts";

const UID = "abc";
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup(wantedDocs = [monthDoc(UID, "2026-12"), profileDoc(UID)]) {
  const store = createMemoryDocStore();
  const onDoc = vi.fn<(path: string, data: DocData | null) => boolean | void>();
  const onError = vi.fn<(error: unknown) => void>();
  const bridge = createOwnerBridge({
    store,
    uid: UID,
    wanted: () => wantedDocs,
    onDoc: (doc, data) => onDoc(doc.path, data),
    onError,
  });
  return { store, bridge, onDoc, onError };
}

/** What another device writes: a document, and the manifest counter for it, in one batch. */
function otherDeviceWrites(path: string, key: string, data: DocData) {
  return [
    { path, data: { v: 1, rev: increment(1), ...data } },
    { path: manifestPath(UID), data: { v: 1, rev: { [key]: increment(1) } } },
  ];
}

describe("the owner bridge", () => {
  it("does not read a document the manifest has never listed", async () => {
    const { store, bridge, onDoc } = setup();
    bridge.start();
    await settle();
    expect(store.serverReads()).toBe(0);
    expect(onDoc).toHaveBeenCalledWith(monthDoc(UID, "2026-12").path, null);
    expect(onDoc).toHaveBeenCalledWith(profileDoc(UID).path, null);
  });

  it("fetches a document once when another device changed it", async () => {
    const { store, bridge, onDoc } = setup();
    const month = monthDoc(UID, "2026-12");
    bridge.start();
    await settle();
    onDoc.mockClear();

    store.writeFromElsewhere(
      otherDeviceWrites(month.path, month.key, { days: { "08": { flow: "heavy" } } }),
    );
    await settle();

    expect(store.serverReads()).toBe(1);
    expect(onDoc).toHaveBeenCalledTimes(1);
    expect(onDoc).toHaveBeenCalledWith(month.path, {
      v: 1,
      rev: 1,
      days: { "08": { flow: "heavy" } },
    });
  });

  it('offers a document again later when the first answer was "not now"', async () => {
    const { store, bridge, onDoc } = setup();
    const month = monthDoc(UID, "2026-12");
    bridge.start();
    await settle();
    onDoc.mockClear();
    onDoc.mockReturnValueOnce(false);

    store.writeFromElsewhere(
      otherDeviceWrites(month.path, month.key, { days: { "08": { flow: "heavy" } } }),
    );
    await settle();
    expect(onDoc).toHaveBeenCalledTimes(1);

    bridge.refresh();
    await settle();
    expect(onDoc).toHaveBeenCalledTimes(2);
    expect(onDoc).toHaveBeenLastCalledWith(month.path, expect.objectContaining({ rev: 1 }));
  });

  it("reads from the device, for free, when its own copy is already current", async () => {
    const { store, bridge, onDoc } = setup();
    const month = monthDoc(UID, "2026-12");
    // This device wrote the month earlier, so its cache and the manifest agree.
    await store.commit(
      otherDeviceWrites(month.path, month.key, { days: { "08": { flow: "light" } } }),
    );
    bridge.start();
    await settle();

    expect(store.serverReads()).toBe(0);
    expect(onDoc).toHaveBeenCalledWith(month.path, {
      v: 1,
      rev: 1,
      days: { "08": { flow: "light" } },
    });
  });

  it("does not report a document again when only a different document changed", async () => {
    const { store, bridge, onDoc } = setup();
    const month = monthDoc(UID, "2026-12");
    const profile = profileDoc(UID);
    bridge.start();
    await settle();
    store.writeFromElsewhere(otherDeviceWrites(month.path, month.key, { days: {} }));
    await settle();
    onDoc.mockClear();

    store.writeFromElsewhere(otherDeviceWrites(profile.path, profile.key, { displayName: "Asha" }));
    await settle();

    expect(onDoc).toHaveBeenCalledTimes(1);
    expect(onDoc.mock.calls[0]?.[0]).toBe(profile.path);
  });

  it("ignores documents the screen does not want", async () => {
    const { store, bridge, onDoc } = setup([profileDoc(UID)]);
    const other = settingsDoc(UID, "cycle");
    bridge.start();
    await settle();
    onDoc.mockClear();
    store.writeFromElsewhere(otherDeviceWrites(other.path, other.key, { cycle: 28 }));
    await settle();
    expect(onDoc).not.toHaveBeenCalled();
    expect(store.serverReads()).toBe(0);
  });

  it("hands over its own copy and says so when the server cannot be reached", async () => {
    const { store, bridge, onDoc, onError } = setup([profileDoc(UID)]);
    const profile = profileDoc(UID);
    bridge.start();
    await settle();
    onDoc.mockClear();
    store.setOnline(false);
    store.writeFromElsewhere(otherDeviceWrites(profile.path, profile.key, { displayName: "Asha" }));
    await settle();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onDoc).toHaveBeenCalledWith(profile.path, null);
  });

  it("asks again for new documents after the wanted list changes", async () => {
    const wantedDocs = [monthDoc(UID, "2026-12")];
    const store = createMemoryDocStore();
    const onDoc = vi.fn<(path: string, data: DocData | null) => boolean | void>();
    const bridge = createOwnerBridge({
      store,
      uid: UID,
      wanted: () => wantedDocs,
      onDoc: (doc, data) => onDoc(doc.path, data),
      onError: vi.fn<(error: unknown) => void>(),
    });
    bridge.start();
    await settle();
    onDoc.mockClear();

    wantedDocs.push(monthDoc(UID, "2026-11"));
    bridge.refresh();
    await settle();
    expect(onDoc).toHaveBeenCalledTimes(1);
    expect(onDoc).toHaveBeenCalledWith(monthDoc(UID, "2026-11").path, null);
  });

  it("stops listening when stopped", async () => {
    const { store, bridge, onDoc } = setup();
    const month = monthDoc(UID, "2026-12");
    const stop = bridge.start();
    await settle();
    stop();
    onDoc.mockClear();
    store.writeFromElsewhere(otherDeviceWrites(month.path, month.key, { days: {} }));
    await settle();
    expect(onDoc).not.toHaveBeenCalled();
  });
});

describe("the owner bridge, reading several documents", () => {
  it("loads the documents another device changed all at once, and hands each on when it is ready", async () => {
    const { store, bridge, onDoc } = setup();
    const month = monthDoc(UID, "2026-12");
    const profile = profileDoc(UID);
    bridge.start();
    await settle();
    onDoc.mockClear();

    const real = store.read.bind(store);
    let inFlight = 0;
    let most = 0;
    store.read = async (path, source) => {
      if (source !== "server") return real(path, source);
      inFlight += 1;
      most = Math.max(most, inFlight);
      await settle();
      inFlight -= 1;
      return real(path, source);
    };

    // One batch changes both documents and the manifest once, so the bridge reads them in a single round.
    store.writeFromElsewhere([
      { path: month.path, data: { v: 1, rev: increment(1), days: { "08": { flow: "heavy" } } } },
      { path: profile.path, data: { v: 1, rev: increment(1), displayName: "Asha" } },
      {
        path: manifestPath(UID),
        data: { v: 1, rev: { [month.key]: increment(1), [profile.key]: increment(1) } },
      },
    ]);
    await settle();
    await settle();

    expect(most).toBe(2);
    expect(onDoc).toHaveBeenCalledWith(month.path, expect.objectContaining({ rev: 1 }));
    expect(onDoc).toHaveBeenCalledWith(
      profile.path,
      expect.objectContaining({ displayName: "Asha" }),
    );
  });
});
