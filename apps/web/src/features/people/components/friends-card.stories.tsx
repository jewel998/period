import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { FriendsCard } from "./friends-card.tsx";

const NOW = Date.UTC(2026, 11, 9, 10, 0, 0);

const meta = {
  title: "People/FriendsCard",
  component: FriendsCard,
  args: {
    nowMs: NOW,
    friends: [
      {
        id: "ben",
        identity: { displayName: "Ben", avatar: { class: "animal", character: "fox" } },
        presence: { lastSeenMs: NOW - 60_000, mood: "happy", moodAtMs: NOW - 60_000 },
      },
      {
        id: "cai",
        identity: { displayName: "Cai", avatar: { class: "animal", character: "owl" } },
        presence: null,
      },
    ],
    seeMood: true,
    appearOffline: false,
    onAdd: fn(),
    onRemove: fn(),
    onSeeMood: fn(),
    onAppearOffline: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof FriendsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Friends in a row, the two switches, and a way to remove each one. An online friend shows their mood. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Ben, online, Happy")).toBeVisible();
    await expect(canvas.getByLabelText("Cai, offline")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Cai" }));
    await expect(args.onRemove).toHaveBeenCalledWith("cai");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Appear offline" }));
    await expect(args.onAppearOffline).toHaveBeenCalledWith(true);
  },
};

export const Variants: Story = {
  render: (args) => (
    <FriendsCard {...args} friends={[]} seeMood={false} appearOffline waiting={2} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/No friends yet/)).toBeVisible();
    await expect(
      canvas.getByText("2 friends will show here when they open the app."),
    ).toBeVisible();
    await expect(
      canvas.getByRole("checkbox", { name: "Friends can see my mood" }),
    ).not.toBeChecked();
  },
};
