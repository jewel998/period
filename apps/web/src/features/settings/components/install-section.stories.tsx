import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { InstallSection } from "./install-section.tsx";

const meta = {
  title: "Settings/InstallSection",
  component: InstallSection,
  args: { how: "prompt", onInstall: fn() },
  argTypes: { how: { control: "inline-radio", options: ["prompt", "ios", "none"] } },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof InstallSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Where the browser can install the app, there is one button. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Install" }));
    await expect(args.onInstall).toHaveBeenCalledTimes(1);
  },
};

/** iPhone has no install button, so the steps are written out. Nothing shows once the app is installed. */
export const Variants: Story = {
  args: { how: "ios" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Tap the Share button in Safari.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Install" })).toBeNull();
  },
};
