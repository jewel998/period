import type { HumanTraits, MoodCategory } from "@period/core/types/profile";
import {
  countHumanCombinations,
  defaultHumanTraits,
} from "@period/core/utils/profile/human-traits";
import { encodeHumanTraits } from "@period/core/utils/profile/human-traits";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { AvatarBuilder } from "./avatar-builder.tsx";

const meta = {
  title: "UI/AvatarBuilder",
  component: AvatarBuilder,
  args: {
    traits: defaultHumanTraits("female"),
    mood: "calm",
    onChange: () => {},
    onMoodChange: () => {},
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof AvatarBuilder>;

export default meta;
type Story = StoryObj<typeof meta>;

type DemoProps = { initial: HumanTraits; showState?: boolean };

/** The builder with real state, so every control works. Below it, the values a parent would save. */
function Demo({ initial, showState = true }: DemoProps) {
  const [traits, setTraits] = useState(initial);
  const [mood, setMood] = useState<MoodCategory>("happy");
  return (
    <div className="w-full max-w-sm p-4">
      <AvatarBuilder traits={traits} onChange={setTraits} mood={mood} onMoodChange={setMood} />
      {showState && (
        <dl
          className="mt-4 rounded-xl bg-secondary p-3 text-xs text-tertiary"
          aria-label="Saved values"
        >
          <dt className="font-semibold">Code</dt>
          <dd data-testid="code" className="font-mono">
            {encodeHumanTraits(traits)}
          </dd>
          <dt className="mt-1 font-semibold">Traits</dt>
          <dd data-testid="traits" className="font-mono break-all">
            {JSON.stringify(traits)}
          </dd>
          <dt className="mt-1 font-semibold">Combinations</dt>
          <dd>{countHumanCombinations().toLocaleString("en")}</dd>
        </dl>
      )}
    </div>
  );
}

/**
 * Use it: open a tab (icons, left to right: hair, face, eyes, look), pick, or roll the
 * dice. The test walks every tab, checks that the eight eye shapes are drawn differently, that a look keeps
 * what is personal, and that the keyboard and mood picker work.
 */
export const Interactive: Story = {
  render: () => (
    <Demo
      initial={{
        ...defaultHumanTraits("female"),
        skin: "tone-8",
        hairColor: "purple",
        freckles: "heavy",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const traits = () => canvas.getByTestId("traits").textContent ?? "";

    await userEvent.click(canvas.getByRole("tab", { name: "Hair" }));
    // The styles are grouped by length. The group of the current style (long) is open, so open medium to find curly.
    const styles = () => canvas.getByRole("radiogroup", { name: "Hair style" });
    await expect(
      within(styles()).getByRole("radio", { name: "Curtain fringe" }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Medium" }));
    await expect(within(styles()).queryByRole("radio", { name: "Curtain fringe" })).toBeNull();
    await userEvent.click(within(styles()).getByRole("radio", { name: "Curly" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Blue" }));
    await userEvent.click(canvas.getByRole("tab", { name: "Face" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Skin tone 9" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Full beard" }));
    // Facial hair starts as "same as hair" and can take a colour of its own.
    const beardColour = canvas.getByRole("radiogroup", { name: "Facial hair colour" });
    await expect(within(beardColour).getByRole("radio", { name: "Same as hair" })).toBeChecked();
    await userEvent.click(within(beardColour).getByRole("radio", { name: "Grey" }));

    await userEvent.click(canvas.getByRole("tab", { name: "Eyes" }));
    const group = canvas.getByRole("radiogroup", { name: "Eye shape" });
    const drawings = [...group.querySelectorAll("svg:not([aria-hidden])")].map(
      (svg) => svg.innerHTML,
    );
    await expect(drawings).toHaveLength(8);
    await expect(new Set(drawings).size).toBe(8);
    await userEvent.click(canvas.getByRole("radio", { name: "Monolid eyes" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Green eyes" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Thick brows" }));

    for (const part of [
      '"hair":"curly"',
      '"hairColor":"blue"',
      '"skin":"tone-9"',
      '"eyes":"monolid"',
      '"eyeColor":"green"',
      '"brows":"thick"',
      '"facialHair":"beard"',
      '"facialHairColor":"grey"',
      '"freckles":"heavy"',
    ]) {
      await expect(traits()).toContain(part);
    }

    // A look only sets the hairstyle: skin, colour, freckles and eyes stay.
    await userEvent.click(canvas.getByRole("tab", { name: "Look" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Masculine" }));
    for (const part of [
      '"gender":"male"',
      '"skin":"tone-9"',
      '"hairColor":"blue"',
      `"hair":"${defaultHumanTraits("male").hair}"`,
    ]) {
      await expect(traits()).toContain(part);
    }

    // The dice change the face. A random pick can rarely equal the current face, so roll until it differs.
    const before = canvas.getByTestId("code").textContent;
    for (let i = 0; i < 5 && canvas.getByTestId("code").textContent === before; i += 1) {
      await userEvent.click(canvas.getByRole("button", { name: "Surprise me" }));
    }
    await expect(canvas.getByTestId("code").textContent).not.toBe(before);

    await userEvent.click(canvas.getByRole("radio", { name: "Irritable" }));
    await expect(canvas.getByRole("radio", { name: "Irritable" })).toBeChecked();

    // Arrow keys move between tabs.
    canvas.getByRole("tab", { name: "Hair" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Face" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

/**
 * The narrowest phone we design for is 320 pixels wide. This draws the builder in a 320 pixel box with
 * 16 pixels of padding, then checks that no element sticks out past the box on either side. It measures
 * the layout itself, so it does not depend on the browser window being narrow.
 */
export const SmallPhone: Story = {
  render: () => (
    <div data-testid="phone" style={{ width: 320 }} className="bg-secondary">
      <Demo initial={defaultHumanTraits("non-binary")} showState={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId("phone").getBoundingClientRect();
    const outside = [...canvasElement.querySelectorAll<HTMLElement>("[data-testid=phone] *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > box.right + 0.5 || r.left < box.left - 0.5);
      })
      .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60));
    await expect(outside).toEqual([]);
  },
};
