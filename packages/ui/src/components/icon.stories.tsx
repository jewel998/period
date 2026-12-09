import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ICON_PATHS, type IconName } from "../constants/icon-paths.ts";
import { Icon } from "./icon.tsx";

const names = Object.keys(ICON_PATHS) as IconName[];

const meta = {
  title: "UI/Icon",
  component: Icon,
  parameters: { layout: "centered" },
  argTypes: { name: { control: "select", options: names } },
  args: { name: "people" },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick any name. The size follows `className`, so try `size-8` or `size-12`. An icon never has its own name. */
export const Default: Story = {
  args: { className: "size-12 text-brand-primary" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
};

/** Every icon we have. They are placeholders until the set is chosen, and swapping it means editing one file. */
export const Variants: Story = {
  render: () => (
    <ul className="grid max-w-xl grid-cols-5 gap-3 p-4 sm:grid-cols-7">
      {names.map((name) => (
        <li key={name} className="flex flex-col items-center gap-1 text-secondary">
          <Icon name={name} className="size-7" />
          <span className="text-xs text-tertiary">{name}</span>
        </li>
      ))}
    </ul>
  ),
};
