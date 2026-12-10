import { HEARTBEAT_SECONDS } from "@period/core/constants/friends";
import { buildPresence } from "@period/core/utils/friends/friend-presence";
import { categorizeMood } from "@period/core/utils/mood/categorize-mood";
import { avatarToDoc } from "@period/data/utils/owner-documents";
import { useEffect, useRef } from "react";

import { useProfile } from "../../../hooks/use-profile.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useMoodStore } from "../../../stores/mood-store.ts";
import { usePrefsStore } from "../../../stores/prefs-store.ts";
import { useFriendService } from "./use-friend-service.ts";

/**
 * Tells her friends she is here. While the app is open and visible it writes a heartbeat every two minutes, and when
 * the mood she logged today changes. It writes "offline" when the app goes to the background, as far as the browser
 * lets it, and a closed or crashed app simply stops, so after five minutes she looks offline. It also keeps her name
 * and avatar on her card. Only the mood she logged is passed on, never a predicted one: `buildPresence` takes nothing
 * else.
 */
export function usePresenceHeartbeat(): void {
  const service = useFriendService();
  const { profile } = useProfile();
  const today = useClockStore((s) => s.today);
  const moodToday = useMoodStore((s) => s.logs.find((l) => l.date === today));
  const shareMood = usePrefsStore((s) => s.friendsSeeMood);
  const appearOffline = usePrefsStore((s) => s.appearOffline);
  const loggedMood = moodToday ? categorizeMood(moodToday) : null;
  const savedCard = useRef("");
  /** Whether her friend list has been read from the server on this visit. Later beats use this device's copy. */
  const listKnown = useRef(false);

  // Her name and avatar, once and again whenever they change.
  useEffect(() => {
    if (!service || !profile) return;
    const card = { displayName: profile.displayName, avatar: avatarToDoc(profile.avatar) };
    const key = JSON.stringify(card);
    if (savedCard.current === key) return;
    savedCard.current = key;
    void service.saveCard(card).then((ok) => {
      if (!ok) savedCard.current = "";
    });
  }, [service, profile]);

  useEffect(() => {
    if (!service) return;
    let stopped = false;

    const beat = (visible: boolean) => {
      // In the background she is no longer here, so the online dot goes, but the mood she shared stays for her friends.
      const presence = buildPresence({
        nowMs: Date.now(),
        appearOffline: appearOffline || !visible,
        shareMood,
        loggedMoodToday: loggedMood,
      });
      void service.beat(presence);
    };
    const visible = () => document.visibilityState === "visible";

    // The first beat waits for her friend list to be on this device, because the list says who may read it.
    if (listKnown.current) {
      if (visible()) beat(true);
    } else {
      // Her list is read, and a friend who said yes to her request is added now, so the two of them see each other
      // without her having to open People first. The two do not depend on each other, so they are read together.
      void Promise.all([
        service.friendUids("server").catch(() => []),
        service.settleSent().catch(() => false),
      ]).then(() => {
        listKnown.current = true;
        if (!stopped && visible()) beat(true);
      });
    }

    const timer = setInterval(() => {
      if (visible()) beat(true);
    }, HEARTBEAT_SECONDS * 1000);
    const onVisibility = () => beat(visible());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [service, appearOffline, shareMood, loggedMood]);
}
