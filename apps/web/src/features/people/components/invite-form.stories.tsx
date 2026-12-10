import type { SignInFailure } from "@period/firebase/types/auth";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { InviteForm } from "./invite-form.tsx";

const meta = {
  title: "People/InviteForm",
  component: InviteForm,
  args: {
    onCreate: fn(async () => null),
    signedInRecently: fn((): boolean => true),
    onConfirm: fn(async (): Promise<SignInFailure | null> => null),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof InviteForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Inviting someone: their Google address, what she calls them, how they are related and what they can see. The
 * fertile days are never ticked to begin with, and ticking the phase ticks the period window it needs. An address that
 * is not one is refused before anything is made.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: "My fertile days" })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "When my period is likely" })).toBeChecked();

    await userEvent.click(canvas.getByRole("button", { name: "Make an invite link" }));
    await expect(
      await canvas.findByText("Type the full address of their Google account."),
    ).toBeVisible();
    await expect(args.onCreate).not.toHaveBeenCalled();

    await userEvent.type(canvas.getByLabelText("Their Google email address"), "ben@example.com");
    await userEvent.type(canvas.getByLabelText("What you call them"), "Ben");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Where I am in my cycle" }));
    await userEvent.click(canvas.getByRole("button", { name: "Make an invite link" }));
    await waitFor(() =>
      expect(args.onCreate).toHaveBeenCalledWith({
        email: "ben@example.com",
        role: "partner",
        scopes: ["support-signal", "period-window", "phase"],
        label: "Ben",
      }),
    );
  },
};

/**
 * Her fertile days ask for a recent sign-in. With none, ticking the box opens the confirmation, and it is ticked once she
 * has confirmed. If the window is blocked, the box stays off and a sentence says so.
 */
export const Variants: Story = {
  args: { signedInRecently: fn((): boolean => false) },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const fertile = canvas.getByRole("checkbox", { name: "My fertile days" });
    await userEvent.click(fertile);
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(fertile).toBeChecked());
    await expect(canvas.getByRole("checkbox", { name: "When my period is likely" })).toBeChecked();
  },
};
