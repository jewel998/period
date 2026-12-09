import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { ScreenSkeleton } from "./screen-skeleton.tsx";

const meta = {
  title: "App/ScreenSkeleton",
  component: ScreenSkeleton,
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof ScreenSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Shown while a screen's code loads. A screen reader hears "Loading", and the shapes are only a picture. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Loading")).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll(".skeleton")).toHaveLength(4);
  },
};
