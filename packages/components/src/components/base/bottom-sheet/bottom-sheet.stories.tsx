import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Select } from "../select/select.tsx";
import { BottomSheet } from "./bottom-sheet.tsx";

function Demo() {
    const [open, setOpen] = useState(false);
    const [month, setMonth] = useState<string | null>(null);
    return (
        <div className="p-6">
            <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-lg px-4 ring-1 ring-primary">
                Open the sheet
            </button>
            <BottomSheet isOpen={open} onOpenChange={setOpen} title="Log today" closeLabel="Close">
                <p className="text-md text-secondary">What goes in the sheet.</p>
                <Select
                    label="Month"
                    placeholder="Select"
                    options={[
                        { id: "1", label: "January" },
                        { id: "2", label: "February" },
                    ]}
                    value={month}
                    onChange={setMonth}
                />
            </BottomSheet>
        </div>
    );
}

const meta = {
    title: "Components/BottomSheet",
    component: BottomSheet,
    args: { isOpen: false, onOpenChange: () => {}, title: "Log today", closeLabel: "Close", children: null },
    parameters: { layout: "fullscreen" },
    render: () => <Demo />,
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Open it, read its title, choose from a list inside it (the sheet must stay open), then close it with the
 * button, and focus returns to what opened it. It can also be dragged down to close.
 */
export const Default: Story = {
    play: async ({ canvasElement }) => {
        const opener = within(canvasElement).getByRole("button", { name: "Open the sheet" });
        await userEvent.click(opener);
        const dialog = await within(document.body).findByRole("dialog", { name: "Log today" });
        await expect(dialog).toBeVisible();

        await userEvent.click(within(dialog).getByRole("button", { name: /Month/ }));
        await userEvent.click(await within(document.body).findByRole("option", { name: "February" }));
        await expect(within(dialog).getByRole("button", { name: /Month/ })).toHaveTextContent("February");
        await expect(dialog).toBeVisible();

        await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));
        await waitFor(() => expect(opener).toHaveFocus());
    },
};
