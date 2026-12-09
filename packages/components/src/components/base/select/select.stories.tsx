import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { Select } from "./select.tsx";

const OPTIONS = ["January", "February", "March", "April", "May", "June"].map((label) => ({
    id: label.toLowerCase(),
    label,
}));

/** The select with real state, so choosing a row changes what the field shows. */
function Controlled(props: ComponentProps<typeof Select<string>>) {
    const [value, setValue] = useState<string | null>(null);
    return <Select {...props} value={value} onChange={setValue} />;
}

const meta = {
    title: "Components/Select",
    component: Select,
    args: { label: "Month", placeholder: "Select", options: OPTIONS, value: null, onChange: () => {} },
    decorators: [
        (Story) => (
            <div className="mx-auto min-h-80 w-72 p-6">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Open the list and pick a row with the pointer or the keyboard. Set `value` or `isDisabled` in the controls. */
export const Default: Story = {
    render: (args) => <Controlled {...args} />,
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const field = () => canvas.getByRole("button", { name: /Month/ });
        await userEvent.click(field());
        const list = within(document.body).getByRole("listbox");
        await expect(within(list).getAllByRole("option")).toHaveLength(6);
        await userEvent.click(within(list).getByRole("option", { name: "April" }));
        await expect(field()).toHaveTextContent("April");
        field().focus();
        await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
        await expect(field()).not.toHaveTextContent("April");
    },
};

/** Empty, chosen, disabled and a long list that scrolls. */
export const Variants: Story = {
    render: () => (
        <div className="flex w-72 flex-col gap-4">
            <Select label="Empty" placeholder="Select" options={OPTIONS} value={null} onChange={() => {}} />
            <Select label="Chosen" placeholder="Select" options={OPTIONS} value="march" onChange={() => {}} />
            <Select label="Disabled" placeholder="Select" options={OPTIONS} value={null} onChange={() => {}} isDisabled />
            <Select
                label="Many rows"
                placeholder="Select a year"
                options={Array.from({ length: 80 }, (_, i) => ({ id: String(2026 - i), label: String(2026 - i) }))}
                value={null}
                onChange={() => {}}
            />
        </div>
    ),
};
