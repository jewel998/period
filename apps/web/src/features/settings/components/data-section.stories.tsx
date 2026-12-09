import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { DataSection } from "./data-section.tsx";

const meta = {
  title: "Settings/DataSection",
  component: DataSection,
  args: { signedIn: false, onExport: fn(), onCalendarFile: fn(), onDelete: fn() },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof DataSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Download is one press. Delete asks first, and "Keep my data" leaves everything alone. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Download my data" }));
    await expect(args.onExport).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Add to my calendar" }));
    await expect(args.onCalendarFile).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole("button", { name: "Delete my data" }));
    const sheet = within(document.body);
    await waitFor(() =>
      expect(sheet.getByRole("dialog", { name: "Delete everything?" })).toBeVisible(),
    );
    await expect(args.onDelete).not.toHaveBeenCalled();
    await userEvent.click(sheet.getByRole("button", { name: "Keep my data" }));
    await waitFor(() => expect(sheet.queryByRole("dialog")).toBeNull());
    await expect(args.onDelete).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Delete my data" }));
    await userEvent.click(await sheet.findByRole("button", { name: "Yes, delete everything" }));
    await expect(args.onDelete).toHaveBeenCalledTimes(1);
  },
};
