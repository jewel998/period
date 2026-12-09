import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { DaySheet } from "./day-sheet.tsx";

const meta = {
  title: "Calendar/DaySheet",
  component: DaySheet,
  parameters: { layout: "fullscreen" },
  args: {
    isOpen: false,
    onOpenChange: fn(),
    date: "2026-12-03",
    today: "2026-12-09",
    state: "none",
    entry: undefined,
    assumedStart: null,
    startsHere: false,
    onLog: fn(),
    onRemove: fn(),
    onConfirmStart: fn(),
    onNotStarted: fn(),
  },
  argTypes: {
    state: {
      control: "select",
      options: [
        "none",
        "logged-period",
        "assumed-period",
        "likely-period",
        "possible-period",
        "less-likely-period",
        "fertile-likely",
        "fertile-possible",
      ],
    },
    date: { control: "text" },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof DaySheet>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(args: React.ComponentProps<typeof DaySheet>) {
  const [open, setOpen] = useState(false);
  return (
    <main className="p-4">
      <button type="button" className="rounded-lg border p-3" onClick={() => setOpen(true)}>
        Open the day
      </button>
      <DaySheet {...args} isOpen={open} onOpenChange={setOpen} />
    </main>
  );
}

const open = async (canvasElement: HTMLElement) => {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Open the day" }));
  return within(document.body);
};

/**
 * A day with a logged period can be changed or removed. Try the controls: an assumed day asks whether the
 * period started, with three plain answers and no log or remove buttons, and a day that has not happened yet
 * can be read but not logged. Removing closes the sheet.
 */
export const Default: Story = {
  args: {
    state: "logged-period",
    entry: { date: "2026-12-03", flow: "medium", startOverride: "start" },
    startsHere: true,
  },
  play: async ({ canvasElement, args }) => {
    const sheet = await open(canvasElement);
    await waitFor(() =>
      expect(sheet.getByRole("dialog", { name: "Thursday, December 3" })).toBeVisible(),
    );
    await expect(sheet.getByText("Period, logged")).toBeVisible();
    await expect(sheet.getByText(/Medium flow · first day of a period/)).toBeVisible();
    await userEvent.click(sheet.getByRole("button", { name: "Change this day" }));
    await expect(args.onLog).toHaveBeenCalledTimes(1);
    await userEvent.click(sheet.getByRole("button", { name: "Remove this log" }));
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
  },
};

/** The other kinds of day: the question for an assumed period, and a day that has not happened yet. */
export const Variants: Story = {
  render: (args) => <VariantsDemo {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open the assumed day" }));
    const sheet = within(document.body);
    await waitFor(() =>
      expect(sheet.getByText("Did your period start on Thursday, December 3?")).toBeVisible(),
    );
    await expect(sheet.queryByRole("button", { name: "Log this day" })).toBeNull();
    await userEvent.click(sheet.getByRole("button", { name: "Not yet" }));
    await expect(args.onNotStarted).toHaveBeenCalledWith("2026-12-03");

    await waitFor(() => expect(sheet.queryByRole("dialog")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Open the future day" }));
    await waitFor(() => expect(sheet.getByText("Period, likely")).toBeVisible());
    await expect(sheet.getByText(/has not happened yet/)).toBeVisible();
    await expect(sheet.queryByRole("button", { name: "Log this day" })).toBeNull();
  },
};

function VariantsDemo(args: React.ComponentProps<typeof DaySheet>) {
  const [which, setWhich] = useState<"assumed" | "future" | null>(null);
  const shown =
    which === "assumed"
      ? { state: "assumed-period" as const, assumedStart: "2026-12-03", date: "2026-12-04" }
      : { state: "likely-period" as const, assumedStart: null, date: "2026-12-27" };
  return (
    <main className="flex gap-2 p-4">
      <button type="button" className="rounded-lg border p-3" onClick={() => setWhich("assumed")}>
        Open the assumed day
      </button>
      <button type="button" className="rounded-lg border p-3" onClick={() => setWhich("future")}>
        Open the future day
      </button>
      <DaySheet
        {...args}
        {...shown}
        isOpen={which !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setWhich(null);
        }}
      />
    </main>
  );
}
