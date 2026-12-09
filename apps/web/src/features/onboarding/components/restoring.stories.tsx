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
  parameters: { docs: { description: { story: "The way out appears after 12 seconds." } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Checking your account/)).toBeVisible();
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

/** The way out, which appears after a long wait. */
export const Variants: Story = {
  args: { offerAfterMs: 50 },
  play: async ({ canvasElement, args }) => {
    const button = await within(canvasElement).findByRole("button", {
      name: "Set up without waiting",
    });
    await userEvent.click(button);
    await expect(args.onSkip).toHaveBeenCalledTimes(1);
  },
};
