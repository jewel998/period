import { Button } from "@period/components/base/buttons/button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ComponentProps, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { AccountSection } from "./account-section.tsx";

const meta = {
  title: "Settings/AccountSection",
  component: AccountSection,
  args: {
    availability: "ready",
    status: "signed-out",
    email: null,
    failure: null,
    online: true,
    sync: "syncing",
    pending: 0,
    syncFailed: false,
    onSignIn: fn(),
    onSignOut: fn(),
    onChoose: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AccountSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Signed out: one button, and it says plainly that signing in is optional and nothing is uploaded yet. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Signing in is optional/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign in with Google" }));
    await expect(args.onSignIn).toHaveBeenCalledTimes(1);
  },
};

type State = {
  label: string;
  props: Partial<ComponentProps<typeof AccountSection>>;
};

const STATES: State[] = [
  { label: "Signed in", props: { status: "signed-in", email: "asha@example.com" } },
  { label: "Not set up", props: { availability: "not-set-up" } },
  { label: "Offline", props: { online: false } },
  { label: "Blocked", props: { failure: "popup-blocked" } },
  { label: "Saving", props: { status: "signed-in", email: "asha@example.com", pending: 2 } },
  {
    label: "Not saved",
    props: { status: "signed-in", email: "asha@example.com", syncFailed: true },
  },
  {
    label: "Choose",
    props: { status: "signed-in", email: "asha@example.com", sync: "needs-choice" },
  },
];

/**
 * The other states, one at a time: signed in, no project set up, offline, a blocked sign-in window, saving, a change that
 * was not saved, and the choice between the device's data and the account's. They are
 * shown one at a time because each one is a landmark with the same name, and a page should not have two.
 */
export const Variants: Story = {
  render: function Render(args) {
    const [index, setIndex] = useState(0);
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {STATES.map((state, i) => (
            <Button key={state.label} size="sm" color="secondary" onPress={() => setIndex(i)}>
              {state.label}
            </Button>
          ))}
        </div>
        <AccountSection {...args} {...STATES[index]?.props} />
      </div>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Signed in" }));
    await expect(canvas.getByText("Signed in as asha@example.com.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign out" }));
    await expect(args.onSignOut).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Not set up" }));
    await expect(canvas.getByText(/not set up in this copy/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Offline" }));
    await expect(canvas.getByText(/You are offline/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Sign in with Google" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Blocked" }));
    await expect(canvas.getByText(/Allow pop-ups/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Saving" }));
    await expect(canvas.getByText(/Saving to your account/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Not saved" }));
    await expect(canvas.getByText(/could not be saved/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Choose" }));
    await userEvent.click(canvas.getByRole("button", { name: "Combine them" }));
    await expect(args.onChoose).toHaveBeenLastCalledWith("combine");
    // Replacing the device's data asks once more, and "Cancel" backs out without choosing.
    await userEvent.click(canvas.getByRole("button", { name: "Use my account's data" }));
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(args.onChoose).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Use my account's data" }));
    await userEvent.click(canvas.getByRole("button", { name: "Yes, replace this device's data" }));
    await expect(args.onChoose).toHaveBeenLastCalledWith("account");
  },
};
