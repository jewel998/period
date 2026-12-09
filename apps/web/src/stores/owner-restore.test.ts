import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { createOwnerSync } from "@period/data/services/owner-sync";
import { createMemoryDocStore } from "@period/firebase/services/memory-doc-store";
import { describe, expect, it } from "vitest";

import { createCycleStore } from "./create-cycle-store.ts";
import { createMoodStore } from "./create-mood-store.ts";
import { createOwnerLocalPort } from "./create-owner-local-port.ts";
import { createProfileStore } from "./create-profile-store.ts";
import { createPatternStore } from "./pattern-store.ts";

const TODAY = "2026-12-09";
const UID = "abc";
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

/** One device: its own stores and the port the sync reads them through. */
function device() {
  const stores = {
    profile: createProfileStore(memoryStorage(), TODAY),
    cycle: createCycleStore(memoryStorage(), Date.now),
    moods: createMoodStore(memoryStorage(), Date.now),
    pattern: createPatternStore(),
  };
  const port = createOwnerLocalPort({
    ...stores,
    today: () => TODAY,
    savePattern: (pattern) => stores.pattern.setState({ pattern }),
    clearPattern: () => stores.pattern.setState({ pattern: null }),
  });
  return { stores, port };
}

function syncFor(
  store: ReturnType<typeof createMemoryDocStore>,
  d: ReturnType<typeof device>,
  options: { settled?: boolean } = {},
) {
  let settled = options.settled ?? false;
  const states: string[] = [];
  const sync = createOwnerSync({
    store,
    uid: UID,
    local: d.port,
    months: () => ["2026-11", "2026-12"],
    wasSettled: () => settled,
    markSettled: () => {
      settled = true;
    },
    deviceOwner: () => null,
    isDirty: () => false,
    setDirty: () => undefined,
    later: () => () => undefined,
    onState: (s) => states.push(s),
    onPending: () => undefined,
    onSynced: () => undefined,
    onRejected: () => undefined,
    onError: () => undefined,
  });
  return { sync, states };
}

describe("signing in on a new device with the real stores", () => {
  const human = {
    class: "human" as const,
    traits: defaultHumanTraits("female"),
  };
  const asha = {
    displayName: "Asha",
    avatar: human,
    birthday: "1998-04-02",
    tracksCycle: true,
  };

  async function accountWithAsha() {
    const store = createMemoryDocStore();
    const first = device();
    first.stores.profile.getState().save(asha);
    first.stores.cycle.getState().setProfile(defaultProfile());
    first.stores.cycle.getState().logDay({ date: "2026-12-03", flow: "heavy" });
    const { sync } = syncFor(store, first);
    await sync.start();
    await sync.flush();
    await settle();
    sync.stop();
    return store;
  }

  it("brings her profile, cycle settings and days to a device that has nothing", async () => {
    const store = await accountWithAsha();
    const second = device();
    const { sync, states } = syncFor(store, second);
    await sync.start();
    await settle();

    expect(states).toEqual(["restoring", "syncing"]);
    expect(second.stores.profile.getState().profile).toEqual(asha);
    expect(second.stores.cycle.getState().profile).not.toBeNull();
    expect(second.stores.cycle.getState().days.map((d) => d.date)).toEqual(["2026-12-03"]);
  });

  it("does the same on a device that has settled with her before but lost what it held", async () => {
    const store = await accountWithAsha();
    const second = device();
    const { sync } = syncFor(store, second, { settled: true });
    await sync.start();
    await settle();

    expect(second.stores.profile.getState().profile).toEqual(asha);
  });
});
