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

/** While the action runs the button shows a spinner, is disabled, and keeps its size. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });
    // The web font starts loading once the button is drawn, and the text is a little wider when it arrives. The width is
    // measured after that, or the two measures would differ for a reason that has nothing to do with the button.
    await document.fonts.ready;
    const before = button.getBoundingClientRect().width;
    await userEvent.click(button);
    // A second press while it runs does nothing, even one made by the page itself.
    button.click();
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(button).toHaveAttribute("data-loading");
    // A loading button is disabled too.
    await expect(button).toBeDisabled();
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
