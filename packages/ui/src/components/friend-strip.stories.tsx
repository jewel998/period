import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import { ONLINE_WINDOW_SECONDS } from "@period/core/constants/friends";
import type { HumanTraits, MoodCategory, PublicIdentity } from "@period/core/types/profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";

import { FriendStrip, type StripFriend } from "./friend-strip.tsx";

const NOW = 1_800_000_000_000;
const mood = (m: MoodCategory | "none") => (m === "none" ? null : m);
const identity = (
  displayName: string,
  traits: Parameters<typeof defaultHumanTraits>[0],
  patch: Partial<HumanTraits> = {},
): PublicIdentity => ({
  displayName,
  avatar: { class: "human", traits: { ...defaultHumanTraits(traits), ...patch } },
});

const meta = {
  title: "UI/FriendStrip",
  component: FriendStrip,
  parameters: { layout: "centered" },
  args: { nowMs: NOW, friends: [] },
} satisfies Meta<typeof FriendStrip>;

export default meta;

type BoardArgs = {
  devOnline: boolean;
  devMood: MoodCategory | "none";
  miraOnline: boolean;
  miraMood: MoodCategory | "none";
  /** How long ago Sam last sent a heartbeat. The strip treats anything past the window as offline. */
  samMinutesAgo: number;
  /** The mood Sam shared. It shows while it is fresh, a day, whether or not he is online. */
  samCachedMood: MoodCategory | "none";
  showAdd: boolean;
};

/**
 * Toggle online and offline, change moods, and slide how long ago a friend was last seen. Past the 5 minute window the
 * friend loses the online dot, and keeps the mood they shared. A mood is shown for a day after it was written. That is
 * the rule the app relies on.
 */
export const PresenceBoard: StoryObj<BoardArgs> = {
  args: {
    devOnline: true,
    devMood: "energetic",
    miraOnline: true,
    miraMood: "none",
    samMinutesAgo: 12,
    samCachedMood: "low",
    showAdd: true,
  },
  argTypes: {
    devMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    miraMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    samCachedMood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    samMinutesAgo: {
      control: { type: "range", min: 0, max: 30, step: 1 },
      description: `Online while under ${ONLINE_WINDOW_SECONDS / 60} minutes`,
    },
  },
  render: ({ devOnline, devMood, miraOnline, miraMood, samMinutesAgo, samCachedMood, showAdd }) => {
    const friends: StripFriend[] = [
      {
        id: "dev",
        identity: identity("Dev", "male", { hair: "short", skin: "tone-3" }),
        presence: {
          lastSeenMs: devOnline ? NOW - 20_000 : 0,
          mood: mood(devMood),
          moodAtMs: mood(devMood) ? NOW - 20_000 : null,
        },
      },
      {
        id: "mira",
        identity: identity("Mira", "female", { hair: "buns", hairColor: "black", skin: "tone-6" }),
        presence: {
          lastSeenMs: miraOnline ? NOW - 40_000 : 0,
          mood: mood(miraMood),
          moodAtMs: mood(miraMood) ? NOW - 40_000 : null,
        },
      },
      {
        id: "sam",
        identity: identity("Sam", "non-binary", {
          hair: "curly",
          hairColor: "auburn",
          freckles: "heavy",
        }),
        presence: {
          lastSeenMs: NOW - samMinutesAgo * 60_000,
          mood: mood(samCachedMood),
          moodAtMs: mood(samCachedMood) ? NOW - samMinutesAgo * 60_000 : null,
        },
      },
    ];
    return (
      <div className="w-80 p-4">
        <FriendStrip friends={friends} nowMs={NOW} onAdd={showAdd ? fn() : undefined} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Dev, online, Energetic" })).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Mira, online" })).toBeVisible();
    // Sam last sent a heartbeat 12 minutes ago, so he is offline: no dot, and the mood he shared is still shown.
    await expect(canvas.getByRole("img", { name: "Sam, offline, Low" })).toBeVisible();
    await expect(canvasElement.querySelectorAll("[data-online]")).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: "Add a friend" })).toBeVisible();
  },
};

const friend = (
  id: string,
  name: string,
  gender: Parameters<typeof defaultHumanTraits>[0],
  lastSeenMs: number,
  m: MoodCategory | null,
  patch: Partial<HumanTraits> = {},
): StripFriend => ({
  id,
  identity: identity(name, gender, patch),
  presence: { lastSeenMs, mood: m, moodAtMs: m ? lastSeenMs : null },
});

/** No friends yet, offline friends (the mood they shared stays for a day, then goes), and online friends in moods. */
export const Variants: StoryObj<typeof meta> = {
  render: () => {
    return (
      <div className="flex w-80 flex-col gap-6 p-4">
        <FriendStrip friends={[]} nowMs={NOW} onAdd={fn()} />
        <FriendStrip
          nowMs={NOW}
          friends={[
            friend("a", "Sam", "non-binary", NOW - 3_600_000, "irritable", { hair: "curly" }),
            friend("b", "Ana", "female", NOW - 86_400_000, "happy", {
              hair: "buns",
              skin: "tone-6",
            }),
          ]}
        />
        <FriendStrip
          nowMs={NOW}
          onAdd={fn()}
          friends={[
            friend("c", "Dev", "male", NOW - 20_000, "energetic", { hair: "short" }),
            friend("d", "Mira", "female", NOW - 40_000, null, { hair: "buns", skin: "tone-6" }),
            friend("e", "Lee", "male", NOW - 60_000, "low", { hair: "locs", skin: "tone-9" }),
          ]}
        />
      </div>
    );
  },
};
