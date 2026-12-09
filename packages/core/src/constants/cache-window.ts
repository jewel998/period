/**
 * Raw day data (months) is cached on the device only for this many days either side of today. What
 * is older lives in the small `patterns` documents, so prediction still works offline.
 */
export const CACHE_WINDOW_DAYS = 60;
