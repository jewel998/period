import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { TextField } from "./text-field.tsx";

/** The field with real state, so typing changes what it shows. */
function Controlled(props: ComponentProps<typeof TextField>) {
    const [value, setValue] = useState(props.value);
    return <TextField {...props} value={value} onChange={setValue} />;
}

const meta = {
    title: "Components/TextField",
    component: TextField,
    args: { label: "Your name", value: "", onChange: () => {}, maxLength: 40 },
    decorators: [
        (Story) => (
            <div className="mx-auto w-72 p-6">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Type in it. A hint sits under the field, and an error replaces the ring with a red one and is read out. */
export const Default: Story = {
    args: { hint: "Up to 40 characters." },
    render: (args) => <Controlled {...args} />,
    play: async ({ canvasElement }) => {
        const field = within(canvasElement).getByRole("textbox", { name: "Your name" });
        await userEvent.type(field, "Asha");
        await expect(field).toHaveValue("Asha");
        await expect(field).toHaveAccessibleDescription("Up to 40 characters.");
    },
};

/** Empty, with a hint, invalid with an error, and disabled. */
export const Variants: Story = {
    render: () => (
        <div className="flex flex-col gap-4">
            <TextField label="Empty" value="" onChange={() => {}} />
            <TextField label="With a hint" hint="Shown to friends." value="Asha" onChange={() => {}} />
            <TextField label="With an error" error="Enter a name" value="" onChange={() => {}} />
            <TextField label="Disabled" value="Asha" onChange={() => {}} isDisabled />
            <TextField label="An address" type="email" value="" onChange={() => {}} />
        </div>
    ),
    play: async ({ canvasElement }) => {
        // An address field has the email keyboard, and the browser neither capitalises nor corrects what is typed.
        const field = within(canvasElement).getByRole("textbox", { name: "An address" });
        await expect(field).toHaveAttribute("type", "email");
        await expect(field).toHaveAttribute("inputmode", "email");
        await expect(field).toHaveAttribute("autocapitalize", "none");
        await expect(field).toHaveAttribute("spellcheck", "false");
    },
};
