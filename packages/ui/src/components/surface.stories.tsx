import type { Meta, StoryObj } from "@storybook/react-vite";

import { Surface } from "./surface.tsx";

const meta = {
  title: "UI/Surface",
  component: Surface,
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-md p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A flat container with a hairline border. The inner element's radius follows the outer one. */
export const Default: Story = {
  args: {
    "aria-label": "Example",
    children: (
      <div className="surface-inner bg-secondary p-4 text-md text-secondary">
        Inner corner follows the outer one.
      </div>
    ),
  },
};
