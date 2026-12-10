import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { SharedWithMeCard } from "./shared-with-me-card.tsx";

const meta = {
  title: "People/SharedWithMeCard",
  component: SharedWithMeCard,
  args: {
    name: "Asha",
    avatar: { class: "animal", character: "fox" },
    lines: ["Their next period is likely Dec 28 – Jan 1.", "Their period is a few days away."],
    onOpenCalendar: fn(),
    onLeave: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof SharedWithMeCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Someone's name and avatar, what they chose to show in words, and a way to stop seeing it. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Their period is a few days away.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "See their calendar for Asha" }));
    await expect(args.onOpenCalendar).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Stop seeing Asha's cycle" }));
    await expect(args.onLeave).toHaveBeenCalledTimes(1);
  },
};

/** With nothing shared it says so, there is no calendar to open, and an avatar that could not be read is left out. */
export const Variants: Story = {
  args: { lines: [], avatar: null, onOpenCalendar: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Nothing to show right now.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /calendar/ })).toBeNull();
  },
};
