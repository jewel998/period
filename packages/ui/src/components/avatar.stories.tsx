import {
  AVATAR_CHARACTERS,
  HUMAN_TRAITS,
  MOOD_CATEGORIES,
  PRESET_CLASSES,
} from "@period/core/constants/avatars";
import type {
  Avatar as AvatarData,
  HumanTraits,
  MoodCategory,
  PresetClass,
} from "@period/core/types/profile";
import { defaultHumanTraits, randomHumanTraits } from "@period/core/utils/profile/human-traits";
import { createRandom } from "@period/core/utils/simulate/persona";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { Avatar } from "./avatar.tsx";

/** Everything the Playground can toggle, as flat controls. */
type PlaygroundArgs = HumanTraits & {
  kind: "human" | PresetClass;
  character: string;
  mood: MoodCategory | "none";
  size: number;
  online: boolean;
};

const meta = {
  title: "UI/Avatar",
  component: Avatar,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Avatar>;

export default meta;
type PlaygroundStory = StoryObj<PlaygroundArgs>;

/**
 * Every control works. Pick the kind of avatar, then change any trait or the mood and watch the face
 * change. "Online" adds the dot a friend would see. Open the Accessibility panel: the drawing is named
 * and the mood is spoken.
 */
export const Playground: PlaygroundStory = {
  args: {
    kind: "human",
    ...defaultHumanTraits("female"),
    character: "fox",
    mood: "happy",
    size: 160,
    online: false,
  },
  argTypes: {
    kind: {
      control: "inline-radio",
      options: ["human", ...PRESET_CLASSES],
      description: "Built face, or a preset",
    },
    mood: { control: "select", options: ["none", ...MOOD_CATEGORIES] },
    size: { control: { type: "range", min: 24, max: 240, step: 8 } },
    character: {
      control: "select",
      options: AVATAR_CHARACTERS.animal,
      description: "Presets only",
    },
    hair: { control: "select", options: HUMAN_TRAITS.hair, if: { arg: "kind", eq: "human" } },
    hairColor: {
      control: "select",
      options: HUMAN_TRAITS.hairColor,
      if: { arg: "kind", eq: "human" },
    },
    skin: { control: "select", options: HUMAN_TRAITS.skin, if: { arg: "kind", eq: "human" } },
    gender: {
      control: "inline-radio",
      options: HUMAN_TRAITS.gender,
      if: { arg: "kind", eq: "human" },
    },
    freckles: {
      control: "inline-radio",
      options: HUMAN_TRAITS.freckles,
      if: { arg: "kind", eq: "human" },
    },
    eyes: { control: "select", options: HUMAN_TRAITS.eyes, if: { arg: "kind", eq: "human" } },
    eyeColor: {
      control: "select",
      options: HUMAN_TRAITS.eyeColor,
      if: { arg: "kind", eq: "human" },
    },
    brows: {
      control: "inline-radio",
      options: HUMAN_TRAITS.brows,
      if: { arg: "kind", eq: "human" },
    },
    facialHair: {
      control: "select",
      options: HUMAN_TRAITS.facialHair,
      if: { arg: "kind", eq: "human" },
    },
  },
  render: ({ kind, character, mood, size, online, ...traits }) => {
    const avatar: AvatarData =
      kind === "human" ? { class: "human", traits } : ({ class: kind, character } as AvatarData);
    return (
      <Avatar
        avatar={avatar}
        mood={mood === "none" ? null : mood}
        size={size}
        online={online}
        label="Preview"
      />
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: "Preview, Happy" })).toBeVisible();
  },
};

const built = (patch: Partial<HumanTraits> = {}): AvatarData => ({
  class: "human",
  traits: { ...defaultHumanTraits("female"), ...patch },
});

/** All five moods, several sizes, the online dot, the preset characters and 24 random built faces. */
export const Variants: StoryObj = {
  render: () => {
    const random = createRandom(2026);
    const heading = "mb-2 text-sm font-semibold text-secondary";
    return (
      <div className="flex max-w-3xl flex-col gap-6 p-4">
        <section aria-label="Moods">
          <h3 className={heading}>Moods</h3>
          <ul className="flex gap-3">
            {MOOD_CATEGORIES.map((mood) => (
              <li key={mood} className="flex flex-col items-center gap-1">
                <Avatar
                  avatar={built({ hair: "curly", hairColor: "auburn", skin: "tone-4" })}
                  mood={mood}
                  size={72}
                />
                <span className="text-xs text-tertiary">{mood}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Sizes and online dot">
          <h3 className={heading}>Sizes, and the online dot</h3>
          <div className="flex items-end gap-4">
            {[24, 32, 44, 64, 96, 128].map((size) => (
              <Avatar
                key={size}
                avatar={built({ hair: "buns", skin: "tone-7" })}
                mood="calm"
                size={size}
              />
            ))}
            <Avatar
              avatar={built({ hair: "short", gender: "male" })}
              mood="energetic"
              size={96}
              online
            />
          </div>
        </section>
        <section aria-label="Presets">
          <h3 className={heading}>Presets</h3>
          {PRESET_CLASSES.map((cls) => (
            <ul key={cls} className="mb-2 flex gap-3">
              {AVATAR_CHARACTERS[cls].map((character) => (
                <li key={character}>
                  <Avatar avatar={{ class: cls, character } as AvatarData} mood="happy" size={56} />
                </li>
              ))}
            </ul>
          ))}
        </section>
        <section aria-label="Random faces">
          <h3 className={heading}>24 random built faces</h3>
          <ul className="grid grid-cols-6 gap-3 sm:grid-cols-8">
            {Array.from({ length: 24 }, (_, i) => (
              <li key={i}>
                <Avatar
                  avatar={{ class: "human", traits: randomHumanTraits(random) }}
                  mood={MOOD_CATEGORIES[i % MOOD_CATEGORIES.length] as MoodCategory}
                  size={72}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  },
};
