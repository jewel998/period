import { Button } from "@period/components/base/buttons/button";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Avatar } from "./avatar.tsx";
import { FriendStrip } from "./friend-strip.tsx";
import { IconButton } from "./icon-button.tsx";
import { MoodPicker } from "./mood-picker.tsx";
import { Surface } from "./surface.tsx";

const CORNERS = [
  "corner-top-left-shape",
  "corner-top-right-shape",
  "corner-bottom-right-shape",
  "corner-bottom-left-shape",
] as const;
const RADII = [
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-right-radius",
  "border-bottom-left-radius",
] as const;

/** `squircle` is the keyword for a superellipse of order 2, and that is how the browser reports it. */
const SQUIRCLE = "superellipse(2)";

const meta = { title: "UI/Squircle corners", parameters: { layout: "centered" } } satisfies Meta;
export default meta;

const traits = defaultHumanTraits("female");

/**
 * Rounded things from our own components and from Untitled UI, side by side. The test then looks at every
 * box in the canvas that has any radius and fails if one of its corners is not a squircle. It fails if the
 * base rule in brand.css goes missing, and it also catches a component that overrides it. `rounded-full`
 * counts too: the avatar and the dots follow the same rule.
 */
export const Squircle: StoryObj = {
  render: () => (
    <div className="flex w-96 flex-col gap-4 p-4">
      <Surface aria-label="A surface">
        <div className="surface-inner bg-secondary p-3 text-sm text-secondary">
          A surface and its inner corner
        </div>
      </Surface>
      <div className="flex items-center gap-3">
        <Button>An Untitled UI button</Button>
        <IconButton icon="plus" label="Add" />
        <IconButton icon="check" label="Confirm" variant="solid" />
      </div>
      <div className="flex items-center gap-3">
        <Avatar avatar={{ class: "human", traits }} mood="happy" size={72} online />
        <div className="size-14 rounded-2xl bg-brand-solid" aria-hidden="true" />
        <div className="h-8 w-20 rounded-full bg-tertiary" aria-hidden="true" />
        <div
          data-testid="full"
          className="size-14 rounded-full bg-brand-solid"
          aria-hidden="true"
        />
      </div>
      <MoodPicker avatar={{ class: "human", traits }} value="calm" onChange={() => {}} />
      <FriendStrip
        nowMs={1_800_000_000_000}
        friends={[
          {
            id: "a",
            identity: { displayName: "Dev", avatar: { class: "human", traits } },
            presence: null,
          },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const wrong: string[] = [];
    let rounded = 0;
    for (const el of canvasElement.querySelectorAll<HTMLElement>("*")) {
      const style = getComputedStyle(el);
      const hasRadius = RADII.some((name) => Number.parseFloat(style.getPropertyValue(name)) > 0);
      if (!hasRadius) continue;
      rounded += 1;
      for (const corner of CORNERS) {
        if (style.getPropertyValue(corner) !== SQUIRCLE) {
          wrong.push(
            `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} ${corner}=${style.getPropertyValue(corner)}`,
          );
        }
      }
    }
    await expect(rounded).toBeGreaterThan(10);
    const full = canvasElement.querySelector<HTMLElement>("[data-testid=full]")!;
    await expect(getComputedStyle(full).getPropertyValue("corner-top-left-shape")).toBe(SQUIRCLE);
    await expect(wrong).toEqual([]);
  },
};
