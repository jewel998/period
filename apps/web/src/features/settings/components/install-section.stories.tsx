import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { InstallSection } from "./install-section.tsx";

const meta = {
  title: "Settings/InstallSection",
  component: InstallSection,
  args: { how: "prompt", onInstall: fn() },
  argTypes: {
    how: {
      control: "select",
      options: [
        "prompt",
        "ios-safari",
        "ios-other",
        "mac-safari",
        "android",
        "desktop-chromium",
        "unsupported",
        "none",
      ],
    },
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof InstallSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Where the browser offers an install, there is one button. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Install" }));
    await expect(args.onInstall).toHaveBeenCalledTimes(1);
  },
};

const CHOICES = [
  ["ios-safari", "iPhone Safari"],
  ["ios-other", "iPhone Chrome"],
  ["mac-safari", "Mac Safari"],
  ["android", "Android"],
  ["desktop-chromium", "Computer Chrome"],
  ["unsupported", "Firefox"],
  ["none", "Installed"],
] as const;

/**
 * Where there is no install button the steps are written for that browser and device: Safari on an iPhone, another
 * browser on an iPhone, Safari on a Mac, an Android browser, and Chrome or Edge on a computer. A browser that cannot
 * install says so, and nothing shows once the app is installed. The buttons above the card only switch what is shown.
 */
export const Variants: Story = {
  render: function Render(args) {
    const [how, setHow] = useState<(typeof CHOICES)[number][0]>("ios-safari");
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {CHOICES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="rounded-lg border border-primary px-2 py-1 text-sm text-primary"
              onClick={() => setHow(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <InstallSection how={how} onInstall={args.onInstall} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const show = (label: string) => userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(canvas.getByText("Tap the Share button in Safari.")).toBeVisible();
    await show("iPhone Chrome");
    await expect(canvas.getByText("Tap the Share button in your browser.")).toBeVisible();
    await show("Mac Safari");
    await expect(canvas.getByText(/Choose Add to Dock/)).toBeVisible();
    await show("Android");
    await expect(canvas.getByText(/Choose Install app, or Add to Home screen/)).toBeVisible();
    await show("Computer Chrome");
    await expect(canvas.getByText(/Click the install icon/)).toBeVisible();
    await show("Firefox");
    await expect(canvas.getByText(/This browser cannot install the app/)).toBeVisible();
    await show("Installed");
    await expect(canvas.queryByRole("heading", { name: "Install the app" })).toBeNull();
    // Steps, never a button: only a browser that offers an install gets one.
    await expect(canvas.queryByRole("button", { name: "Install" })).toBeNull();
  },
};
