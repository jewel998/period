import type { Meta, StoryObj } from "@storybook/react-vite";

import { AgeBlocked } from "./age-blocked.tsx";

const meta = {
  title: "Onboarding/AgeBlocked",
  component: AgeBlocked,
  decorators: [
    (Story) => (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AgeBlocked>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
