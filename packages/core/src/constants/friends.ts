/** How often an open, visible app refreshes its "I am here" time. */
export const HEARTBEAT_SECONDS = 120;
/** A friend counts as online while their last heartbeat is newer than this. Allows two missed beats. */
export const ONLINE_WINDOW_SECONDS = 300;
/**
 * A shared mood is shown for this long after she last wrote it, online or not. It is the mood she logged today, so a
 * day later it is no longer hers to show, and a friend never sees an old one.
 */
export const MOOD_VISIBLE_HOURS = 24;
/** Friends per person. A cost and privacy limit, not a technical one. */
export const MAX_FRIENDS = 20;
/** Friend requests waiting for an answer, per sender. */
export const MAX_PENDING_FRIEND_REQUESTS = 10;
/** How often a visible Friends strip re-reads presence. Friends are read on demand, not by listener. */
export const FRIEND_REFRESH_SECONDS = 60;
