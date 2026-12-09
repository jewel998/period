/** Revision counters by key, for example `{ "2026-12": 17, settings: 3 }`. */
export type Revisions = Readonly<Record<string, number>>;

/**
 * Whether a cached document must be fetched again. `cached` is the `rev` stored inside the cached
 * document, `server` is the number in the manifest. Equal means the cache is current, so no billed
 * read is needed. A missing cache or a missing server number means fetch.
 */
export function needsFetch(cached: number | null | undefined, server: number | undefined): boolean {
  if (server === undefined) return true;
  if (cached === null || cached === undefined) return true;
  return cached !== server;
}

/** The keys whose cached copy is out of date, in a stable order. */
export function staleKeys(cached: Revisions, server: Revisions): string[] {
  return Object.keys(server)
    .toSorted()
    .filter((key) => needsFetch(cached[key], server[key]));
}
