import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { InviteLinkCard } from "./invite-link-card.tsx";

const meta = {
  title: "People/InviteLinkCard",
  component: InviteLinkCard,
  args: {
    link: "https://jewel998.github.io/period/join#0123456789abcdef0123456789abcdef",
    email: "ben@example.com",
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof InviteLinkCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The link to hand over, who it opens for and for how long, and a way to copy it. Nothing is sent anywhere. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/only opens for ben@example.com/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Copy the link" })).toBeVisible();
  },
};
