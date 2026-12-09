/** A change to one field that depends on what is already stored there, so a device cannot overwrite another's. */
export type FieldOp =
  /** Adds to a number. Two devices adding at once both count, which a plain write cannot do. */
  | { readonly fieldOp: "increment"; readonly by: number }
  /** Takes the field away. */
  | { readonly fieldOp: "remove" };

export type DocValue = string | number | boolean | null | readonly DocValue[] | DocData | FieldOp;

/** What one stored document holds: named fields, and maps inside maps. */
export interface DocData {
  readonly [field: string]: DocValue;
}

/** A change to one document. It is a merge unless `delete` is set: fields not named here stay as they are. */
export interface DocWrite {
  /** For example `users/abc/months/2026-12`. */
  path: string;
  data: DocData;
  /** Removes the whole document instead. `data` is then ignored. */
  delete?: boolean;
}

/** One document found by a query: its id (the last part of its path) and its fields. */
export interface FoundDoc {
  id: string;
  data: DocData;
}

/** Where a read comes from. `cache` is free and works offline. `server` is one billed read. */
export type ReadSource = "cache" | "server";

/**
 * What the app asks of stored documents. The Firestore SDK sits behind it, so the repositories and their tests
 * never touch the SDK, and a test can use a plain in-memory copy.
 */
export interface DocStore {
  read: (path: string, source: ReadSource) => Promise<DocData | null>;
  /**
   * Writes all the changes as one batch. They show up in this device's cache at once. The returned promise settles
   * later, when the server has taken the batch or refused it, so a caller must not wait on it to carry on.
   */
  commit: (writes: readonly DocWrite[]) => Promise<void>;
  /** The documents of a collection whose `field` equals `value`, from the server. One billed read for each. */
  query: (collection: string, field: string, value: string) => Promise<FoundDoc[]>;
  /** Calls `onData` now, from the cache if it has the document, and again whenever it changes. Returns a stop function. */
  watch: (
    path: string,
    onData: (data: DocData | null) => void,
    onError: (error: unknown) => void,
  ) => () => void;
}
