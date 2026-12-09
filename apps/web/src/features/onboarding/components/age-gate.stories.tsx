import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { AgeGate } from "./age-gate.tsx";

const meta = {
  title: "Onboarding/AgeGate",
  component: AgeGate,
  args: {
    today: { year: 2026, month: 12 },
    onPassed: fn(),
    onBlocked: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AgeGate>;

export default meta;
type Story = StoryObj<typeof meta>;

async function choose(canvasElement: HTMLElement, month: string, year: string) {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole("button", { name: /Month/ }));
  await userEvent.click(within(document.body).getByRole("option", { name: month }));
  await userEvent.click(canvas.getByRole("button", { name: /Year/ }));
  await userEvent.click(within(document.body).getByRole("option", { name: year }));
  await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
}

/**
 * Continue stays off until a month and a year are chosen. A birth year that makes the person an adult
 * passes; a younger one is blocked, and so is the month of the 16th birthday itself, so the check is
 * never too generous.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Continue" })).toBeDisabled();

    await choose(canvasElement, "June", "2012");
    await expect(args.onBlocked).toHaveBeenCalledTimes(1);
    await choose(canvasElement, "December", "2010");
    await expect(args.onBlocked).toHaveBeenCalledTimes(2);
    await expect(args.onPassed).not.toHaveBeenCalled();

    await choose(canvasElement, "January", "1990");
    await expect(args.onPassed).toHaveBeenCalledTimes(1);
  },
};

/**
 * Someone who already has an account can sign in here instead of answering, and her details come from the account.
 * When the sign-in does not happen, a sentence under the button says why. Pick a reason in "signInFailure" to see it.
 */
export const Variants: Story = {
  args: { onSignIn: fn(), signInFailure: "popup-blocked" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("blocked the sign-in window");
    await userEvent.click(canvas.getByRole("button", { name: "I already have an account" }));
    await expect(args.onSignIn).toHaveBeenCalledTimes(1);
  },
};
