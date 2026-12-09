import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { AsyncButton } from "@period/components/base/buttons/async-button";

const meta = {
  title: "Components/AsyncButton",
  component: AsyncButton,
  args: {
    children: "Save",
    onPress: fn(() => new Promise((resolve) => setTimeout(resolve, 300))),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AsyncButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** While the action runs the button shows a spinner and ignores presses, and it keeps its size. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });
    const before = button.getBoundingClientRect().width;
    await userEvent.click(button);
    // A second press while it runs is ignored. The button no longer takes the pointer, so the page's own click is used.
    button.click();
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(button).toHaveAttribute("data-loading");
    await expect(button.getBoundingClientRect().width).toBe(before);
    await waitFor(() => expect(button).not.toHaveAttribute("data-loading"));
  },
};

/** An action that is not a promise runs at once, with no spinner. */
export const Variants: Story = {
  args: { onPress: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Save" });
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(button).not.toHaveAttribute("data-loading");
  },
};
