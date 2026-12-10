import type { Scope } from "@period/core/types/access";
import type { SignInFailure } from "@period/firebase/types/auth";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ShareCard } from "./share-card.tsx";

const meta = {
  title: "People/ShareCard",
  component: ShareCard,
  args: {
    name: "Ben",
    status: "active",
    scopes: ["period-window", "phase"],
    onScopes: fn(async (_scopes: Scope[]): Promise<string | null> => null),
    signedInRecently: fn((): boolean => true),
    onConfirm: fn(async (): Promise<SignInFailure | null> => null),
    onPause: fn(),
    onResume: fn(),
    onStop: fn(),
  },
  argTypes: { status: { control: "select", options: ["pending", "active", "paused"] } },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
  render: function Render(args) {
    const [scopes, setScopes] = useState<readonly Scope[]>(args.scopes);
    return (
      <ShareCard
        {...args}
        scopes={scopes}
        onScopes={(next) => {
          setScopes(next);
          return args.onScopes(next);
        }}
      />
    );
  },
} satisfies Meta<typeof ShareCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * What Ben can see, as switches. Turning off the period window turns off the phase with it, because the phase needs
 * it, and turning the phase on turns the period window on. Pause and stop are one press each.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "When my period is likely" }));
    await expect(args.onScopes).toHaveBeenLastCalledWith([]);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Where I am in my cycle" }));
    await expect(args.onScopes).toHaveBeenLastCalledWith(["period-window", "phase"]);
    await userEvent.click(canvas.getByRole("button", { name: "Pause" }));
    await expect(args.onPause).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Stop sharing" }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
  },
};

/**
 * Her fertile days ask for a recent sign-in. When there is none, ticking the box opens the confirmation first, and the box
 * is ticked once she has confirmed. If she does not, it stays off and a sentence says why. A change the account refuses
 * is also told to her, and the box goes back.
 */
export const Confirming: Story = {
  args: { signedInRecently: fn((): boolean => false) },
  render: function Render(args) {
    const [scopes, setScopes] = useState<readonly Scope[]>(args.scopes);
    return (
      <ShareCard
        {...args}
        scopes={scopes}
        onScopes={async (next) => {
          setScopes(next);
          return args.onScopes(next);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const fertile = canvas.getByRole("checkbox", { name: "My fertile days" });
    await userEvent.click(fertile);
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(fertile).toBeChecked());
    await expect(args.onScopes).toHaveBeenLastCalledWith([
      "period-window",
      "phase",
      "fertility-window",
    ]);
  },
};

/** A sign-in that does not happen leaves the box off and says why, and a refusal from the account is shown too. */
export const Refused: Story = {
  args: {
    signedInRecently: fn((): boolean => false),
    onConfirm: fn(async (): Promise<SignInFailure | null> => "popup-blocked"),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const fertile = canvas.getByRole("checkbox", { name: "My fertile days" });
    await userEvent.click(fertile);
    await expect(await canvas.findByRole("status")).toHaveTextContent("blocked the sign-in window");
    await expect(fertile).not.toBeChecked();
    await expect(args.onScopes).not.toHaveBeenCalled();
  },
};

/** An invite nobody has used can be cancelled, and a paused share can be resumed. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <ShareCard {...args} name="Asha's mother" status="pending" scopes={[]} />
      <ShareCard {...args} name="Ben" status="paused" />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Waiting for them to accept")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel the invite" }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Resume" }));
    await expect(args.onResume).toHaveBeenCalledTimes(1);
  },
};
