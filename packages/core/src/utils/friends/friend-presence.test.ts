import { describe, expect, it } from "vitest";

import { HEARTBEAT_SECONDS, ONLINE_WINDOW_SECONDS } from "../../constants/friends.ts";
import type { PublicIdentity } from "../../types/profile.ts";
import { avatarArtId } from "../profile/profile-rules.ts";
import { buildPresence, isOnline, viewFriend } from "./friend-presence.ts";

const NOW = 1_800_000_000_000;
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
    expect(isOnline({ lastSeenMs: NOW - edge + 1, mood: null }, NOW)).toBe(true);
    expect(isOnline({ lastSeenMs: NOW - edge, mood: null }, NOW)).toBe(false);
  });

  it("treats no presence, and appearing offline, as offline", () => {
    expect(isOnline(null, NOW)).toBe(false);
    expect(isOnline({ lastSeenMs: 0, mood: "happy" }, NOW)).toBe(false);
  });

  it("tolerates a friend's clock being a little ahead", () => {
    expect(isOnline({ lastSeenMs: NOW + 30_000, mood: null }, NOW)).toBe(true);
  });
});

describe("what a friend sees", () => {
  it("shows the mood while online", () => {
    const view = viewFriend(friend, { lastSeenMs: NOW - 10_000, mood: "low" }, NOW);
    expect(view.online).toBe(true);
    expect(avatarArtId(view.identity.avatar, view.mood)).toBe("animal/fox/low");
  });

  it("shows the calm avatar with no mood once offline, even if a mood is cached", () => {
    const stale = { lastSeenMs: NOW - 3_600_000, mood: "irritable" as const };
    const view = viewFriend(friend, stale, NOW);
    expect(view.online).toBe(false);
    expect(view.mood).toBeNull();
    expect(avatarArtId(view.identity.avatar, view.mood)).toBe("animal/fox/calm");
  });

  it("shows calm and online when she is online but has logged no mood", () => {
    const view = viewFriend(friend, { lastSeenMs: NOW, mood: null }, NOW);
    expect(view.online).toBe(true);
    expect(avatarArtId(view.identity.avatar, view.mood)).toBe("animal/fox/calm");
  });

  it("never shows the birthday or anything but name, avatar, online and mood", () => {
    const view = viewFriend(friend, { lastSeenMs: NOW, mood: "happy" }, NOW);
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

  it("writes the time and today's logged mood", () => {
    expect(buildPresence(base)).toEqual({ lastSeenMs: NOW, mood: "calm" });
  });

  it("writes no mood when sharing is off or nothing is logged", () => {
    expect(buildPresence({ ...base, shareMood: false }).mood).toBeNull();
    expect(buildPresence({ ...base, loggedMoodToday: null }).mood).toBeNull();
  });

  it("appearing offline writes nothing that shows her as here", () => {
    expect(buildPresence({ ...base, appearOffline: true })).toEqual({ lastSeenMs: 0, mood: null });
  });
});
