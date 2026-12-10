import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { FileButton } from "@period/components/base/buttons/file-button";

const meta = {
  title: "Components/FileButton",
  component: FileButton,
  args: {
    children: "Choose a file",
    accept: [".csv", ".json"],
    onSelect: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof FileButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** It is a button, and the file she picks comes back to `onSelect`. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Choose a file" })).toBeVisible();
    const input = canvasElement.querySelector("input[type=file]");
    if (!(input instanceof HTMLInputElement)) throw new Error("no file input");
    await expect(input).toHaveAttribute("accept", ".csv,.json");
    const file = new File(["date\n2026-12-01\n"], "days.csv", { type: "text/csv" });
    await userEvent.upload(input, file);
    await expect(args.onSelect).toHaveBeenCalledWith(file);
  },
};
