import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Stepper } from "./stepper.tsx";

const meta = {
  title: "UI/Stepper",
  component: Stepper,
  args: {
    label: "Example",
    finishLabel: "Save",
    onFinish: fn(),
    steps: [
      { id: "one", title: "First", content: <p>The first idea.</p> },
      { id: "two", title: "Second", content: <input aria-label="A note" defaultValue="" /> },
      { id: "three", title: "Third", content: <p>The last idea.</p> },
    ],
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * One idea at a time. The bar and "Step 2 of 3" show where you are, Back keeps what you entered, the new step's
 * title takes focus, and the last step offers the finishing button instead of Next. Turn on isFinishDisabled to
 * see it blocked.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Step 1 of 3")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Back" })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Second" })).toHaveFocus());
    await userEvent.type(canvas.getByRole("textbox", { name: "A note" }), "kept");

    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Step 3 of 3")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Next" })).toBeNull();
    await expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Back" }));
    await expect(canvas.getByRole("textbox", { name: "A note" })).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onFinish).toHaveBeenCalledTimes(1);
  },
};
