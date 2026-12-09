import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { Restoring } from "./restoring.tsx";

const meta = {
  title: "Onboarding/Restoring",
  component: Restoring,
  args: { onSkip: fn(), offerAfterMs: 12_000 },
  decorators: [
    (Story) => (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof Restoring>;

export default meta;
type Story = StoryObj<typeof meta>;

/** It says what it is doing. After a long wait it offers a way to set up without the account. */
export const Default: Story = {
  args: { offerAfterMs: 50 },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Checking your account/)).toBeVisible();
    await userEvent.click(await canvas.findByRole("button", { name: "Set up without waiting" }));
    await expect(args.onSkip).toHaveBeenCalledTimes(1);
  },
};

/** When the account cannot be used, she is told why and can try again or set up without it. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Restoring {...args} problem="offline" onRetry={fn()} />
      <Restoring {...args} problem="unreadable" onRetry={fn()} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("We could not reach your account")).toBeVisible();
    await expect(canvas.getByText("We could not read your details")).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: "Try again" })).toHaveLength(2);
  },
};
