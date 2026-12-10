import { createOwnerBridge } from "@period/firebase/services/owner-bridge";
import { createWriteBatcher, type WriteBatcher } from "@period/firebase/services/write-batcher";
import type { DocData, DocStore } from "@period/firebase/types/doc-store";
import {
  manifestPath,
  monthDoc,
  patternsDoc,
  profileDoc,
  settingsDoc,
  type OwnerDoc,
} from "@period/firebase/utils/owner-docs";

import type {
  ApplyMode,
  LocalSnapshot,
  OwnerLocalPort,
  OwnerSyncChoice,
  OwnerSyncState,
  RemoteChange,
} from "../types/owner-sync.ts";
import {
  EMPTY_SNAPSHOT,
  hasLocalData,
  hasLocalLogs,
  localChanges,
} from "../utils/local-changes.ts";
import {
  daysFromMonth,
  moodsFromMonth,
  patternFromDoc,
  withoutBookkeeping,
} from "../utils/owner-documents.ts";

export interface OwnerSyncPorts {
  store: DocStore;
  uid: string;
  local: OwnerLocalPort;
  /** The months the calendar can show, such as `2026-12`. Only these are kept in step with the account. */
  months: () => readonly string[];
  /** Whether this device has already settled which data wins for this account. Kept on the device. */
  wasSettled: () => boolean;
  markSettled: () => void;
  /**
   * The account this device last settled with, or `null` if it never has. Data on the device from another account is
   * not hers, and is never sent to her account.
   */
  deviceOwner: () => string | null;
  /**
   * Whether the device may hold a change the account has not confirmed: it was made while the sync was not running, or
   * the page closed before the account took it. Kept on the device. When it is set, the next start meets the account
   * before anything else, so no change made offline or signed out is left behind.
   */
  isDirty: () => boolean;
  setDirty: (dirty: boolean) => void;
  later: (run: () => void, ms: number) => () => void;
  onState: (state: OwnerSyncState) => void;
  onPending: (count: number) => void;
  onSynced: () => void;
  /** A batch the account refused. The device shows the change taken back. */
  onRejected: (error: unknown) => void;
  onError: (error: unknown) => void;
}

export interface OwnerSync {
  /** Decides how to begin. Safe to call again after `offline`, for example when the network is back. */
  start: () => Promise<void>;
  /** Her answer when the device and the account both have data. */
  choose: (choice: OwnerSyncChoice) => Promise<void>;
  /** Asks again about the months now on show, after the date moves on. */
  refresh: () => void;
  /** Sends what is held, for when a sheet closes or the page is hidden. */
  flush: () => Promise<void>;
  stop: () => void;
}

/** Only the days and moods of one month (`2026-12`) from a snapshot. */
function monthOnly(snapshot: LocalSnapshot, month: string): LocalSnapshot {
  return {
    ...EMPTY_SNAPSHOT,
    days: snapshot.days.filter((d) => d.date.startsWith(month)),
    moods: snapshot.moods.filter((m) => m.date.startsWith(month)),
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A document from the account, as the change the app is told about. */
function toChange(doc: OwnerDoc, data: DocData): RemoteChange {
  if (doc.key === "profile") return { kind: "profile", stored: withoutBookkeeping(data) };
  if (doc.key === "settings-cycle") {
    return { kind: "cycle-profile", stored: withoutBookkeeping(data) };
  }
  if (doc.key === "patterns") return { kind: "pattern", stored: patternFromDoc(data) };
  const month = doc.key;
  return {
    kind: "month",
    month,
    days: daysFromMonth(month, data),
    moods: moodsFromMonth(month, data),
  };
}

/**
 * Keeps the app's data and her account in step, in both directions, while she is signed in.
 *
 * Starting: if this device has never settled with this account, it first looks at the account. An empty account
 * gets the device's data. A device with nothing logged, only the answers from setting up, takes the account's. If
 * both have logged data, nothing happens until she chooses: combine them (the device's version wins where both have
 * the same thing and nothing is lost), or use the account's data (the device's own is replaced). Nothing is ever
 * deleted from the account by this.
 *
 * A device that has settled before starts at once, unless it may hold changes the account never confirmed (see
 * `isDirty`). Then it first combines, exactly as above, so changes made offline on two devices all end up on both.
 *
 * After that, each change on the device is written to the account, and each change another device makes arrives
 * through the manifest. A change arriving from the account is never written back.
 */
export function createOwnerSync(ports: OwnerSyncPorts): OwnerSync {
  const { store, uid, local, onState } = ports;
  let batcher: WriteBatcher | null = null;
  let stopWatching: (() => void) | null = null;
  let stopLocal: (() => void) | null = null;
  let refreshBridge: (() => void) | null = null;
  /** The device's data as last written to the account or taken from it. Changes are the difference to this. */
  let known: LocalSnapshot = EMPTY_SNAPSHOT;
  let applying = false;
  /** Batches sent and not yet taken by the account. */
  let inFlight = 0;

  const wantedDocs = (): OwnerDoc[] => [
    profileDoc(uid),
    settingsDoc(uid, "cycle"),
    patternsDoc(uid),
    ...ports.months().map((month) => monthDoc(uid, month)),
  ];

  /** Hands what came from the account to the app, without it being written back. */
  function take(doc: OwnerDoc, data: DocData | null, mode: ApplyMode) {
    // A document the account does not have says nothing, and must never empty what is on the device.
    if (!data) return;
    const change = toChange(doc, data);
    let keptNewer = false;
    applying = true;
    try {
      keptNewer = local.apply(change, mode)?.keptNewer === true;
    } finally {
      applying = false;
      known = local.snapshot();
    }
    // The account's copy of some days is older than the device's own. It is sent, so every device ends with the newer one.
    if (keptNewer && change.kind === "month" && batcher) {
      const month = monthOnly(local.snapshot(), change.month);
      for (const c of localChanges(uid, EMPTY_SNAPSHOT, month)) batcher.queue(c.doc, c.patch);
    }
  }

  function writeAllLocal(b: WriteBatcher) {
    const snapshot = local.snapshot();
    // The first upload covers every month on the device, not only the ones on show.
    for (const change of localChanges(uid, EMPTY_SNAPSHOT, snapshot))
      b.queue(change.doc, change.patch);
    known = snapshot;
  }

  function begin(): WriteBatcher {
    const b = createWriteBatcher({
      store,
      uid,
      later: ports.later,
      onPending: (count) => {
        inFlight = count;
        ports.onPending(count);
      },
      onSynced: () => {
        // Everything she changed is now on the account, so the device holds nothing the account lacks.
        if (!b.hasHeld()) ports.setDirty(false);
        ports.onSynced();
        // Anything from the account that was put off while her own changes were on the way is read now.
        refreshBridge?.();
      },
      onRejected: ports.onRejected,
    });
    batcher = b;
    known = local.snapshot();

    stopLocal = local.subscribe(() => {
      if (applying) return;
      ports.setDirty(true);
      const next = local.snapshot();
      for (const change of localChanges(uid, known, next)) b.queue(change.doc, change.patch);
      known = next;
    });

    const bridge = createOwnerBridge({
      store,
      uid,
      wanted: wantedDocs,
      // While her own changes are held or on the way, the account's copy is older than the device's, and taking it
      // would put the old version over the new. The document is put off, and read again once they are taken.
      onDoc: (doc, data) => {
        if (b.holds(doc.path) || inFlight > 0) return false;
        take(doc, data, "replace");
        return true;
      },
      onError: ports.onError,
    });
    refreshBridge = bridge.refresh;
    stopWatching = bridge.start();
    onState("syncing");
    return b;
  }

  /**
   * Reads every wanted document the account has, and applies it. The documents do not depend on each other, so they are
   * read all at once and the wait is one round trip and not one for each. They are applied in order after all have
   * arrived, and if any cannot be read nothing is applied. `readManifest` is the manifest when it has just been read.
   */
  async function pullAll(
    mode: ApplyMode,
    readManifest?: DocData | null,
  ): Promise<Record<string, unknown>> {
    const manifest =
      readManifest === undefined ? await store.read(manifestPath(uid), "server") : readManifest;
    const counters = isRecord(manifest?.rev) ? manifest.rev : {};
    const present = wantedDocs().filter((doc) => doc.key in counters);
    const found = await Promise.all(present.map((doc) => store.read(doc.path, "server")));
    present.forEach((doc, i) => take(doc, found[i] ?? null, mode));
    return counters;
  }

  /** Ends the watching and writing of an earlier start, so a second start never doubles them. */
  function teardown() {
    stopWatching?.();
    stopLocal?.();
    batcher?.stop();
    stopWatching = null;
    stopLocal = null;
    batcher = null;
    refreshBridge = null;
    inFlight = 0;
  }

  /** Takes the account's data for a device that has nothing logged, then goes on as normal. */
  async function adoptAccount(manifest: DocData | null): Promise<boolean> {
    let counters: Record<string, unknown>;
    try {
      counters = await pullAll("replace", manifest);
    } catch (error) {
      ports.onError(error);
      onState("offline");
      return false;
    }
    begin();
    ports.markSettled();
    // The account says it holds her profile, and nothing usable came out of it. She is told, instead of being sent
    // through the setup as if the account were empty.
    if ("profile" in counters && local.snapshot().profile === null) onState("unreadable");
    return true;
  }

  /** Meets the account: its data fills what the device lacks, then everything on the device is sent. */
  async function combine() {
    await pullAll("fill");
    const b = begin();
    writeAllLocal(b);
    await b.flush();
    ports.markSettled();
  }

  return {
    async start() {
      teardown();
      // A device that has settled before, but holds nothing now, is a new device as far as her data goes: its storage
      // was cleared or lost. It looks at the account again before it does anything else.
      if (ports.wasSettled() && hasLocalData(local.snapshot())) {
        if (!ports.isDirty()) {
          begin();
          return;
        }
        try {
          await combine();
        } catch (error) {
          // The account cannot be reached, so the device carries on alone. What is waiting is sent when it is back.
          ports.onError(error);
          if (!batcher) begin();
          onState("offline");
        }
        return;
      }
      onState("restoring");
      // Someone else's account was settled on this device. What is on it is theirs, so it is not read as hers and never
      // sent to her account. If it is all safely in their account, it is removed. If it may hold changes their account
      // never took, she is asked rather than losing them.
      const owner = ports.deviceOwner();
      const foreign = owner !== null && owner !== uid && hasLocalData(local.snapshot());
      if (foreign && !ports.isDirty()) local.clear();
      let manifest: DocData | null;
      try {
        manifest = await store.read(manifestPath(uid), "server");
      } catch {
        // The first look at the account needs the network. It starts again when the app calls this again.
        onState("offline");
        return;
      }
      const accountHasData = isRecord(manifest?.rev) && Object.keys(manifest.rev).length > 0;
      const snapshot = local.snapshot();

      if ((accountHasData && hasLocalLogs(snapshot)) || (foreign && ports.isDirty())) {
        onState("needs-choice");
        return;
      }
      if (accountHasData) {
        // Only the answers from setting up are on the device, so there is nothing to choose between.
        await adoptAccount(manifest);
        return;
      }
      const b = begin();
      writeAllLocal(b);
      await b.flush();
      ports.markSettled();
    },

    async choose(choice) {
      try {
        if (choice === "account") {
          local.clear();
          await pullAll("replace");
        } else {
          await pullAll("fill");
        }
      } catch (error) {
        // The account could not be read, so nothing has been changed and she can choose again.
        ports.onError(error);
        onState("offline");
        return;
      }
      const b = begin();
      if (choice === "combine") {
        writeAllLocal(b);
        await b.flush();
      }
      ports.markSettled();
    },

    refresh: () => refreshBridge?.(),
    flush: () => batcher?.flush() ?? Promise.resolve(),
    stop: teardown,
  };
}
