import type { DocData, DocStore, DocWrite, FoundDoc, ReadSource } from "../types/doc-store.ts";
import { mergeDoc } from "../utils/merge-doc.ts";

/** A `DocStore` kept in memory, with a copy on "this device" and a copy on "the server", for tests. */
export interface MemoryDocStore extends DocStore {
  /** Another device writes to the server. This device's cache only hears about it for documents it is watching. */
  writeFromElsewhere: (writes: readonly DocWrite[]) => void;
  /** While offline, a batch reaches the cache at once but waits for the server until `setOnline(true)`. */
  setOnline: (online: boolean) => void;
  /** Makes the server refuse the next batch. */
  refuseNextCommit: () => void;
  /** How many reads came from the server, since each one is billed. */
  serverReads: () => number;
  /** What the server holds. */
  serverDoc: (path: string) => DocData | null;
}

function apply(target: Map<string, DocData>, writes: readonly DocWrite[]) {
  for (const { path, data, delete: remove } of writes) {
    if (remove) target.delete(path);
    else target.set(path, mergeDoc(target.get(path) ?? null, data));
  }
}

/** Used by tests only. Nothing in the app imports it. */
export function createMemoryDocStore(): MemoryDocStore {
  const cache = new Map<string, DocData>();
  const server = new Map<string, DocData>();
  const watchers = new Map<string, Set<(data: DocData | null) => void>>();
  const waiting: { writes: readonly DocWrite[]; done: () => void }[] = [];
  let online = true;
  let refuse = false;
  let reads = 0;

  const tell = (path: string) => {
    for (const listener of watchers.get(path) ?? []) listener(cache.get(path) ?? null);
  };

  return {
    read(path, source: ReadSource) {
      if (source === "cache") return Promise.resolve(cache.get(path) ?? null);
      if (!online) return Promise.reject(new Error("offline"));
      reads += 1;
      const data = server.get(path) ?? null;
      if (data) cache.set(path, data);
      return Promise.resolve(data);
    },
    commit(writes) {
      apply(cache, writes);
      for (const { path } of writes) tell(path);
      return new Promise<void>((resolve, reject) => {
        if (refuse) {
          refuse = false;
          // The server refuses it, so this device's copy goes back to what the server holds.
          for (const { path } of writes) {
            const kept = server.get(path);
            if (kept) cache.set(path, kept);
            else cache.delete(path);
            tell(path);
          }
          reject(new Error("permission-denied"));
          return;
        }
        if (online) {
          apply(server, writes);
          resolve();
        } else {
          waiting.push({ writes, done: resolve });
        }
      });
    },
    query(collection, field, value) {
      if (!online) return Promise.reject(new Error("offline"));
      reads += 1;
      const found: FoundDoc[] = [];
      for (const [path, data] of server) {
        const id = path.slice(collection.length + 1);
        if (path.startsWith(`${collection}/`) && !id.includes("/") && data[field] === value) {
          found.push({ id, data });
        }
      }
      return Promise.resolve(found);
    },
    watch(path, onData) {
      const set = watchers.get(path) ?? new Set();
      set.add(onData);
      watchers.set(path, set);
      onData(cache.get(path) ?? null);
      return () => set.delete(onData);
    },
    writeFromElsewhere(writes) {
      apply(server, writes);
      // A watched document is kept up to date by the server. Others are not touched until they are fetched.
      for (const { path } of writes) {
        if ((watchers.get(path)?.size ?? 0) > 0) {
          const data = server.get(path);
          if (data) cache.set(path, data);
          tell(path);
        }
      }
    },
    setOnline(next) {
      online = next;
      if (!online) return;
      for (const item of waiting.splice(0)) {
        apply(server, item.writes);
        item.done();
      }
    },
    refuseNextCommit() {
      refuse = true;
    },
    serverReads: () => reads,
    serverDoc: (path) => server.get(path) ?? null,
  };
}
