import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { FriendRequestsCard } from "./friend-requests-card.tsx";

const meta = {
  title: "People/FriendRequestsCard",
  component: FriendRequestsCard,
  args: {
    incoming: [
      {
        id: "r1",
        name: "Ben",
        avatar: { class: "animal", character: "fox" },
        email: "ben@example.com",
      },
    ],
    outgoing: [{ id: "r2", email: "cai@example.com" }],
    onAccept: fn(),
    onDecline: fn(),
    onBlock: fn(),
    onCancel: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof FriendRequestsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Who asked, with their address, and three answers. A request she sent can be taken back. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("ben@example.com")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Accept Ben" }));
    await expect(args.onAccept).toHaveBeenCalledWith("r1");
    await userEvent.click(canvas.getByRole("button", { name: "Block Ben" }));
    await expect(args.onBlock).toHaveBeenCalledWith("r1");
    await userEvent.click(
      canvas.getByRole("button", { name: "Take back the request to cai@example.com" }),
    );
    await expect(args.onCancel).toHaveBeenCalledWith("r2");
  },
};
