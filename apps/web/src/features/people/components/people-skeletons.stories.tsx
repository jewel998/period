import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { PeopleSkeleton } from "./people-skeletons.tsx";

const meta = {
  title: "People/PeopleSkeleton",
  component: PeopleSkeleton,
  args: { part: "shares" },
  argTypes: { part: { control: "select", options: ["shares", "friends", "shared-with-me"] } },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof PeopleSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A shimmering stand-in the size of a card, marked busy, with "Loading" for a screen reader. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Loading")).toBeInTheDocument();
    await expect(canvasElement.querySelector("[aria-busy=true]")).not.toBeNull();
  },
};

/** The same for the friends card and for someone else's card. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <PeopleSkeleton part="friends" />
      <PeopleSkeleton part="shared-with-me" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText("Loading")).toHaveLength(2);
  },
};
