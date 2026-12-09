import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import type { MoodCategory } from "@period/core/types/profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { MoodPicker } from "./mood-picker.tsx";

function Controlled(props: ComponentProps<typeof MoodPicker>) {
  const [mood, setMood] = useState<MoodCategory | null>("happy");
  return <MoodPicker {...props} value={mood} onChange={setMood} />;
}

const meta = {
  title: "UI/MoodPicker",
  component: MoodPicker,
  args: {
    avatar: { class: "human", traits: defaultHumanTraits("male") },
    value: "calm",
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-80 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MoodPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick one mood a day, with a tap or the arrow keys. Set `value` to null to see nothing chosen. */
export const Default: Story = {
  render: (args) => <Controlled {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Happy" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Low" }));
    await expect(canvas.getByRole("radio", { name: "Low" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Happy" })).not.toBeChecked();
    canvas.getByRole("radio", { name: "Low" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "Energetic" })).toBeChecked();
  },
};

/** Nothing chosen yet, and each of the five moods chosen, on two different faces. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <MoodPicker {...args} value={null} label="Nothing chosen" />
      {MOOD_CATEGORIES.map((mood) => (
        <MoodPicker key={mood} {...args} value={mood} label={`Chosen: ${mood}`} />
      ))}
      <MoodPicker
        {...args}
        avatar={{ class: "human", traits: defaultHumanTraits("female") }}
        value="calm"
        label="A different face"
      />
    </div>
  ),
};
