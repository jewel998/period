import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { DataSection } from "./data-section.tsx";

const meta = {
  title: "Settings/DataSection",
  component: DataSection,
  args: {
    signedIn: false,
    onExport: fn(),
    onExportCsv: fn(),
    onCalendarFile: fn(),
    onDelete: fn(),
    today: "2026-12-10",
    loggedDays: [{ date: "2026-12-02", flow: "heavy" }],
    loggedMoods: [],
    onImport: fn(() => ({ days: 2, moods: 0 })),
  },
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
    await userEvent.click(canvas.getByRole("button", { name: "Download as a spreadsheet" }));
    await expect(args.onExportCsv).toHaveBeenCalledTimes(1);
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

/**
 * Importing: choose a file, see what was found and how much is new, then add it. A day that is already logged stays as
 * it is, so the one on the 2nd is not counted.
 */
export const Variants: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Import from a file or another app" }),
    );
    const sheet = within(document.body);
    const dialog = await sheet.findByRole("dialog", { name: "Import your days" });
    const input = dialog.querySelector("input[type=file]");
    if (!(input instanceof HTMLInputElement)) throw new Error("no file input");

    await userEvent.upload(input, new File(["hello"], "notes.txt", { type: "text/plain" }));
    await expect(await sheet.findByRole("alert")).toHaveTextContent("No period days were found");

    const file = new File(
      ["date,flow\n2026-12-01,light\n2026-12-02,heavy\n2026-12-03,medium\n"],
      "days.csv",
      { type: "text/csv" },
    );
    await userEvent.upload(input, file);
    await expect(await sheet.findByText(/New days: 2/)).toBeVisible();
    await userEvent.click(sheet.getByRole("button", { name: "Add to my calendar" }));
    await expect(args.onImport).toHaveBeenCalledWith(
      [
        { date: "2026-12-01", flow: "light" },
        { date: "2026-12-03", flow: "medium" },
      ],
      [],
    );
    await expect(await sheet.findByRole("status")).toHaveTextContent("2 days were added");
  },
};
