import { needsFetch } from "@period/core/utils/sync/revisions";

import type { DocData, DocStore } from "../types/doc-store.ts";
import { manifestPath, type OwnerDoc } from "../utils/owner-docs.ts";

export interface OwnerBridgePorts {
  store: DocStore;
  uid: string;
  /** The documents the screen on show needs. Asked again at each manifest change, so it can follow the person around the app. */
  wanted: () => readonly OwnerDoc[];
  /**
   * A document's current content, or `null` if it does not exist. Called only when there is something new to say.
   * Returning `false` means "not now": the document is offered again at the next manifest change or `refresh`.
   */
  onDoc: (doc: OwnerDoc, data: DocData | null) => boolean | void;
  /** Something could not be read. The copy on this device was handed over instead, if there was one. */
  onError: (error: unknown) => void;
}

export interface OwnerBridge {
  /** Starts listening to the manifest. Returns a function that stops. */
  start: () => () => void;
  /** Asks again about the documents now wanted, without waiting for the manifest to change. Use it after `wanted` changes. */
  refresh: () => void;
}

function revOf(data: DocData | null): number | null {
  const rev = data?.rev;
  return typeof rev === "number" ? rev : null;
}

function manifestRevs(data: DocData | null): Readonly<Record<string, number>> {
  const rev = data?.rev;
  if (typeof rev !== "object" || rev === null || Array.isArray(rev)) return {};
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(rev)) {
    if (typeof value === "number") result[key] = value;
  }
  return result;
}

/**
 * Turns the one manifest listener into updates for the documents the screen needs. For each wanted document it
 * compares the counter in the manifest with the `rev` inside the copy on this device. Equal means the copy is
 * current and is read for free. Different means another device changed it, and it is fetched from the server once.
 * A document the manifest does not list has never been written, so it is not fetched (that would be a billed read
 * of nothing). Each document is reported once for each change of its counter, not once for each manifest change.
 */
export function createOwnerBridge(ports: OwnerBridgePorts): OwnerBridge {
  const { store, uid, wanted, onDoc, onError } = ports;
  /** The counter last reported for each document, so a change to a different document is not reported again. */
  const reported = new Map<string, number | "absent">();
  let latest: Readonly<Record<string, number>> | null = null;
  let generation = 0;

  async function load(doc: OwnerDoc, serverRev: number | undefined): Promise<DocData | null> {
    const cached = await store.read(doc.path, "cache");
    if (serverRev === undefined) return cached;
    if (!needsFetch(revOf(cached), serverRev)) return cached;
    try {
      return await store.read(doc.path, "server");
    } catch (error) {
      onError(error);
      return cached;
    }
  }

  async function sync(revs: Readonly<Record<string, number>>, round: number) {
    // The documents do not depend on each other, so those that changed are loaded all at once, and each is handed on as
    // soon as its own read is done. A slow one does not hold the others back.
    const changed = wanted().filter(
      (doc) => reported.get(doc.path) !== (revs[doc.key] ?? "absent"),
    );
    await Promise.all(
      changed.map(async (doc) => {
        const serverRev = revs[doc.key];
        const data = await load(doc, serverRev);
        // A newer manifest arrived while this one was being read, so this answer is out of date.
        if (round !== generation) return;
        if (onDoc(doc, data) === false) return;
        reported.set(doc.path, serverRev ?? "absent");
      }),
    );
  }

  function handle(revs: Readonly<Record<string, number>>) {
    latest = revs;
    generation += 1;
    sync(revs, generation).catch(onError);
  }

  return {
    start() {
      return store.watch(manifestPath(uid), (data) => handle(manifestRevs(data)), onError);
    },
    refresh() {
      if (latest) handle(latest);
    },
  };
}
