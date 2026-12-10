import { describe, expect, it } from "vitest";

import {
  HEARTBEAT_SECONDS,
  MOOD_VISIBLE_HOURS,
  ONLINE_WINDOW_SECONDS,
} from "../../constants/friends.ts";
import type { PublicIdentity } from "../../types/profile.ts";
import { avatarArtId } from "../profile/profile-rules.ts";
import { buildPresence, freshMood, isOnline, viewFriend } from "./friend-presence.ts";

const NOW = 1_800_000_000_000;
const HOUR = 3_600_000;
const friend: PublicIdentity = {
  displayName: "Dev",
  avatar: { class: "animal", character: "fox" },
};

describe("online window", () => {
  it("allows two missed heartbeats before a friend looks offline", () => {
    expect(ONLINE_WINDOW_SECONDS).toBeGreaterThanOrEqual(2 * HEARTBEAT_SECONDS);
  });

  it("is online just inside the window and offline at it", () => {
    const edge = ONLINE_WINDOW_SECONDS * 1000;
    expect(isOnline({ lastSeenMs: NOW - edge + 1, mood: null, moodAtMs: null }, NOW)).toBe(true);
    expect(isOnline({ lastSeenMs: NOW - edge, mood: null, moodAtMs: null }, NOW)).toBe(false);
  });

  it("treats no presence, and appearing offline, as offline", () => {
    expect(isOnline(null, NOW)).toBe(false);
    expect(isOnline({ lastSeenMs: 0, mood: "happy", moodAtMs: NOW }, NOW)).toBe(false);
  });

  it("tolerates a friend's clock being a little ahead", () => {
    expect(isOnline({ lastSeenMs: NOW + 30_000, mood: null, moodAtMs: null }, NOW)).toBe(true);
  });
});

describe("what a friend sees", () => {
  it("shows the mood while online", () => {
    const view = viewFriend(
      friend,
      { lastSeenMs: NOW - 10_000, mood: "low", moodAtMs: NOW - 10_000 },
      NOW,
    );
    expect(view.online).toBe(true);
    expect(avatarArtId(view.identity.avatar, view.mood)).toBe("animal/fox/low");
  });

  it("shows the mood she shared when she is not online, as long as it is fresh", () => {
    const away = { lastSeenMs: 0, mood: "irritable" as const, moodAtMs: NOW - 5 * HOUR };
    const view = viewFriend(friend, away, NOW);
    expect(view.online).toBe(false);
    expect(view.mood).toBe("irritable");
    expect(avatarArtId(view.identity.avatar, view.mood)).toBe("animal/fox/irritable");

    const longAgo = {
      lastSeenMs: NOW - 3 * HOUR,
      mood: "happy" as const,
      moodAtMs: NOW - 3 * HOUR,
    };
    expect(viewFriend(friend, longAgo, NOW)).toMatchObject({ online: false, mood: "happy" });
  });

  it("stops showing a mood once it is a day old, online or not", () => {
    const edge = MOOD_VISIBLE_HOURS * HOUR;
    expect(freshMood({ lastSeenMs: 0, mood: "calm", moodAtMs: NOW - edge + 1 }, NOW)).toBe("calm");
    expect(freshMood({ lastSeenMs: 0, mood: "calm", moodAtMs: NOW - edge }, NOW)).toBeNull();
    const view = viewFriend(
      friend,
      { lastSeenMs: NOW, mood: "calm", moodAtMs: NOW - edge - 1 },
      NOW,
    );
    expect(view.online).toBe(true);
    expect(view.mood).toBeNull();
  });

  it("shows calm when there is no presence, no mood, or a mood with no time", () => {
    expect(viewFriend(friend, null, NOW).mood).toBeNull();
    expect(
      viewFriend(friend, { lastSeenMs: NOW, mood: null, moodAtMs: null }, NOW).mood,
    ).toBeNull();
    expect(
      viewFriend(friend, { lastSeenMs: NOW, mood: "happy", moodAtMs: null }, NOW).mood,
    ).toBeNull();
    const calm = viewFriend(friend, { lastSeenMs: NOW, mood: null, moodAtMs: null }, NOW);
    expect(avatarArtId(calm.identity.avatar, calm.mood)).toBe("animal/fox/calm");
  });

  it("never shows the birthday or anything but name, avatar, online and mood", () => {
    const view = viewFriend(friend, { lastSeenMs: NOW, mood: "happy", moodAtMs: NOW }, NOW);
    expect(Object.keys(view).toSorted()).toEqual(["identity", "mood", "online"]);
  });
});

describe("what she writes about herself", () => {
  const base = {
    nowMs: NOW,
    appearOffline: false,
    shareMood: true,
    loggedMoodToday: "calm" as const,
  };

  it("writes the time, today's logged mood and when it was written", () => {
    expect(buildPresence(base)).toEqual({ lastSeenMs: NOW, mood: "calm", moodAtMs: NOW });
  });

  it("writes no mood when sharing is off or nothing is logged", () => {
    expect(buildPresence({ ...base, shareMood: false })).toMatchObject({
      mood: null,
      moodAtMs: null,
    });
    expect(buildPresence({ ...base, loggedMoodToday: null })).toMatchObject({
      mood: null,
      moodAtMs: null,
    });
  });

  it("appearing offline, or leaving the app, takes away the online dot and keeps the mood she shared", () => {
    expect(buildPresence({ ...base, appearOffline: true })).toEqual({
      lastSeenMs: 0,
      mood: "calm",
      moodAtMs: NOW,
    });
  });

  it("appearing offline with the mood switched off shares nothing at all", () => {
    expect(buildPresence({ ...base, appearOffline: true, shareMood: false })).toEqual({
      lastSeenMs: 0,
      mood: null,
      moodAtMs: null,
    });
  });
});
