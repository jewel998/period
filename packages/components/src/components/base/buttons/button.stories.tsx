import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button.tsx";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Log today", size: "lg" },
  decorators: [
    (Story) => (
      <div className="flex min-h-40 items-center justify-center p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Every colour and size we can use, and the disabled state. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(["primary", "secondary", "tertiary", "link-color", "link-gray", "primary-destructive"] as const).map(
        (color) => (
          <div key={color} className="flex flex-wrap items-center gap-3">
            <span className="w-40 text-sm text-tertiary">{color}</span>
            {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
              <Button key={size} color={color} size={size}>
                {size}
              </Button>
            ))}
            <Button color={color} size="md" isDisabled>
              disabled
            </Button>
          </div>
        ),
      )}
    </div>
  ),
};
