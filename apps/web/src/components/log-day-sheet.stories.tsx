import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { LogDaySheet } from "./log-day-sheet.tsx";

const meta = {
  title: "App/LogDaySheet",
  component: LogDaySheet,
  parameters: { layout: "fullscreen" },
  args: { isOpen: false, onOpenChange: fn(), today: "2026-12-09", onSave: fn(), onClear: fn() },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof LogDaySheet>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(args: React.ComponentProps<typeof LogDaySheet>) {
  const [open, setOpen] = useState(false);
  return (
    <div className="p-6">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-11 rounded-lg px-4 ring-1 ring-primary"
      >
        Log a day
      </button>
      <LogDaySheet {...args} isOpen={open} onOpenChange={setOpen} />
    </div>
  );
}

async function pick(field: RegExp, option: string) {
  const dialog = await within(document.body).findByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: field }));
  await userEvent.click(await within(document.body).findByRole("option", { name: option }));
}

/**
 * Opens with today and a medium flow. A day in the future is refused. Saving a heavy day that was the first
 * of a period hands back the entry with how many days before it the period started, and "No bleeding" clears a day. The sheet closes after saving.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Log a day" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Log a day" });

    await pick(/Day/, "20");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await expect(within(dialog).getByText("That date has not happened yet")).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();

    await pick(/Day/, "8");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Heavy" }));
    await userEvent.click(
      within(dialog).getByRole("checkbox", { name: "This was the first day of a period" }),
    );
    await pick(/When did this period start/, "3 days before");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith(
      { date: "2026-12-08", flow: "heavy", startOverride: "start" },
      3,
    );
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());

    await userEvent.click(within(canvasElement).getByRole("button", { name: "Log a day" }));
    const again = await within(document.body).findByRole("dialog", { name: "Log a day" });
    await userEvent.click(within(again).getByRole("radio", { name: "No bleeding" }));
    await userEvent.click(within(again).getByRole("button", { name: "Save" }));
    await expect(args.onClear).toHaveBeenCalledWith("2026-12-09");
  },
};
