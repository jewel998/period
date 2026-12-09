import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import type { Presence } from "@period/core/types/friends";
import type { Avatar as AvatarData, MoodCategory } from "@period/core/types/profile";
import { buildPresence, viewFriend } from "@period/core/utils/friends/friend-presence";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Avatar } from "./avatar.tsx";

const NOW = 1_800_000_000_000;

type Args = {
  /** The mood she logged today, or none. */
  loggedMood: MoodCategory | "none";
  /** Her switch "Friends can see my mood". */
  shareMood: boolean;
  /** Her switch "Appear offline". */
  appearOffline: boolean;
  /** Minutes since her app last sent a heartbeat. */
  minutesSinceHeartbeat: number;
  /** Whether she tracks a cycle, which only changes the face she rests on. */
  tracksCycle: boolean;
};

const meta = {
  title: "UI/Who sees which avatar",
  parameters: { layout: "centered" },
} satisfies Meta;
export default meta;

const avatar: AvatarData = {
  class: "human",
  traits: {
    ...defaultHumanTraits("female"),
    hair: "long",
    hairColor: "dark-brown",
    skin: "tone-6",
    freckles: "light",
  },
};

/**
 * One person, four viewers. Change her mood, her two switches and how long ago her app was last open,
 * and see what each person is shown. Partners and guardians never see a mood. A friend sees the
 * logged mood only while she is online. Offline, everyone sees the calm face.
 */
export const Board: StoryObj<Args> = {
  args: {
    loggedMood: "low",
    shareMood: true,
    appearOffline: false,
    minutesSinceHeartbeat: 1,
    tracksCycle: true,
  },
  argTypes: {
    loggedMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    minutesSinceHeartbeat: { control: { type: "range", min: 0, max: 30, step: 1 } },
  },
  render: ({ loggedMood, shareMood, appearOffline, minutesSinceHeartbeat, tracksCycle }) => {
    const logged = loggedMood === "none" ? null : loggedMood;
    const written = buildPresence({
      nowMs: NOW - minutesSinceHeartbeat * 60_000,
      appearOffline,
      shareMood,
      loggedMoodToday: logged,
    });
    const presence: Presence = written;
    const identity = { displayName: "Asha", avatar };
    const friend = viewFriend(identity, presence, NOW);
    const resting: MoodCategory = tracksCycle ? "calm" : "happy";
    const rows: { who: string; why: string; mood: MoodCategory | null }[] = [
      {
        who: "Asha herself",
        why: "Her own screen: today's mood, else her resting face",
        mood: logged ?? resting,
      },
      {
        who: "A partner or guardian",
        why: "Mood is not a sharing scope: always the calm face",
        mood: null,
      },
      {
        who: "A friend",
        why: friend.online
          ? "Online: today's logged mood if she shares it"
          : "Offline: the calm face, no dot, no mood",
        mood: friend.mood,
      },
    ];
    return (
      <ul className="flex w-[22rem] flex-col gap-3 p-4">
        {rows.map((row) => (
          <li
            key={row.who}
            className="flex items-center gap-3 rounded-xl bg-primary p-3 ring-1 ring-primary ring-inset"
          >
            <Avatar
              avatar={avatar}
              mood={row.mood}
              size={56}
              online={row.who === "A friend" && friend.online}
              label={row.who}
              speakMood={false}
            />
            <div>
              <p className="text-md font-semibold text-primary">{row.who}</p>
              <p className="text-sm text-tertiary">{row.why}</p>
            </div>
          </li>
        ))}
      </ul>
    );
  },
};
