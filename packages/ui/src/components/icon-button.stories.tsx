import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { ICON_PATHS, type IconName } from "../constants/icon-paths.ts";
import { IconButton } from "./icon-button.tsx";

const meta = {
  title: "UI/IconButton",
  component: IconButton,
  parameters: { layout: "centered" },
  argTypes: {
    icon: { control: "select", options: Object.keys(ICON_PATHS) as IconName[] },
    variant: { control: "inline-radio", options: ["plain", "solid"] },
  },
  args: { icon: "plus", label: "Add a friend", variant: "plain", onPress: fn() },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press it with a click or the keyboard. Every icon button is at least 44 by 44 pixels. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Add a friend" });
    const rect = button.getBoundingClientRect();
    await expect(rect.width).toBeGreaterThanOrEqual(44);
    await expect(rect.height).toBeGreaterThanOrEqual(44);
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(2);
  },
};

/** Plain, solid and disabled, with a few of the icons. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <IconButton icon="x" label="It has not come yet" />
        <IconButton icon="edit" label="It started another day" />
        <IconButton icon="plus" label="Add a friend" />
      </div>
      <div className="flex gap-2">
        <IconButton icon="check" label="Yes, it started on 3 December" variant="solid" />
        <IconButton icon="send" label="Send the invite" variant="solid" />
      </div>
      <div className="flex gap-2">
        <IconButton icon="plus" label="Add a friend, unavailable" isDisabled />
        <IconButton icon="check" label="Confirm, unavailable" variant="solid" isDisabled />
      </div>
    </div>
  ),
};
