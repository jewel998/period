import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { MoodColourNote } from "./mood-colour-note.tsx";

const meta = {
  title: "Today/MoodColourNote",
  component: MoodColourNote,
  args: { resting: false, onNotToday: fn(), onUseMood: fn() },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof MoodColourNote>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One tap puts her own colours back for today, and once they are back, one tap returns the mood colours. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Not today" }));
    await expect(args.onNotToday).toHaveBeenCalledTimes(1);
  },
};

export const Variants: Story = {
  args: { resting: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your own colours are on until tomorrow.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use mood colours" }));
    await expect(args.onUseMood).toHaveBeenCalledTimes(1);
  },
};
