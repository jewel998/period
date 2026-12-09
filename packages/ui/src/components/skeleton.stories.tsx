import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Skeleton } from "./skeleton.tsx";
import { Surface } from "./surface.tsx";

const meta = {
  title: "UI/Skeleton",
  component: Skeleton,
  args: { className: "h-6 w-2/3" },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Surface aria-label="Loading example" aria-busy="true" className="flex flex-col gap-3">
          <Story />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-11 w-full" />
        </Surface>
      </main>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A placeholder block that shimmers. It is hidden from a screen reader, and the busy area around it is named. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const blocks = canvasElement.querySelectorAll(".skeleton");
    await expect(blocks).toHaveLength(3);
    for (const block of blocks) await expect(block).toHaveAttribute("aria-hidden", "true");
  },
};
