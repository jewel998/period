import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { SupportSignalCard } from "./support-signal-card.tsx";

const meta = {
  title: "People/SupportSignalCard",
  component: SupportSignalCard,
  args: {
    count: 2,
    sent: false,
    onSend: fn(() => Promise.resolve(true)),
    onWithdraw: fn(() => Promise.resolve(true)),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof SupportSignalCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One tap tells the people who have it on. No reason goes with it. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Tell 2 people" }));
    await expect(args.onSend).toHaveBeenCalledOnce();
  },
};

/** After it is sent it can be taken back. A failure is said in words. */
export const Variants: Story = {
  args: { sent: true, onWithdraw: fn(() => Promise.resolve(false)) },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Take it back" }));
    await expect(args.onWithdraw).toHaveBeenCalledOnce();
    await expect(await canvas.findByRole("alert")).toBeVisible();
  },
};
