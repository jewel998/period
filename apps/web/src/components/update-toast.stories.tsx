import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { UpdateToast } from "./update-toast.tsx";

const meta = {
  title: "App/UpdateToast",
  component: UpdateToast,
  args: { needRefresh: true, offlineReady: false, onUpdate: fn(), onDismiss: fn() },
  decorators: [
    (Story) => (
      <div className="pt-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UpdateToast>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A waiting version asks first: "Update now" reloads, "Later" keeps the page as it is. Turn on "offlineReady" to
 * see the one-time note that the app now works without a connection, and turn both off to see nothing at all.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("A new version is ready");
    await userEvent.click(canvas.getByRole("button", { name: "Later" }));
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
    await expect(args.onUpdate).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Update now" }));
    await expect(args.onUpdate).toHaveBeenCalledTimes(1);
  },
};

/** The one-time note after the first visit, and nothing when there is nothing to say. */
export const Variants: Story = {
  args: { needRefresh: false, offlineReady: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("works without a connection");
    await expect(canvas.queryByRole("button", { name: "Update now" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "OK" })).toBeVisible();
  },
};
