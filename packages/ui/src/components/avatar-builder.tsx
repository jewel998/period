import type { MessageDescriptor } from "@lingui/core";
import { useLingui } from "@lingui/react/macro";
import { EYE_HEX, HAIR_HEX, SKIN_HEX } from "@period/avatars/constants/human-palette";
import type { AvatarFocus } from "@period/avatars/types/avatar-focus";
import { cx } from "@period/components/utils/cx";
import { HAIR_GROUPS, HUMAN_TRAITS } from "@period/core/constants/avatars";
import type { HumanTraits, MoodCategory } from "@period/core/types/profile";
import {
  applyLook,
  hairGroupOf,
  randomHumanTraits,
  traitOptions,
} from "@period/core/utils/profile/human-traits";
import { useState } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";

import type { IconName } from "../constants/icon-paths.ts";
import {
  BROW_NAMES,
  EYE_COLOR_NAMES,
  EYE_NAMES,
  FACIAL_HAIR_COLOR_NAMES,
  FACIAL_HAIR_NAMES,
  FRECKLE_NAMES,
  GENDER_NAMES,
  HAIR_COLOR_NAMES,
  HAIR_GROUP_NAMES,
  HAIR_NAMES,
  SKIN_NAMES,
} from "../constants/trait-messages.ts";
import { Avatar } from "./avatar.tsx";
import { IconButton } from "./icon-button.tsx";
import { IconToggleGroup, type IconToggleOption } from "./icon-toggle-group.tsx";
import { Icon } from "./icon.tsx";
import { MoodPicker } from "./mood-picker.tsx";
import { type Option, OptionGrid } from "./option-grid.tsx";
import { SwatchPicker } from "./swatch-picker.tsx";

type AvatarBuilderProps = {
  traits: HumanTraits;
  onChange: (traits: HumanTraits) => void;
  /** The mood shown in the large preview. */
  mood: MoodCategory;
  onMoodChange: (mood: MoodCategory) => void;
};

type HairGroup = keyof typeof HAIR_GROUPS;
const HAIR_GROUP_KEYS = Object.keys(HAIR_GROUPS) as HairGroup[];
/** The style drawn on each length button, so the button shows what that length looks like. */
const HAIR_GROUP_SAMPLES: Record<HairGroup, HumanTraits["hair"]> = {
  "very-short": "buzz",
  short: "short",
  medium: "bob",
  long: "long",
  "tied-up": "buns",
};

type TabId = "hair" | "face" | "eyes" | "look";
const TAB_ICONS: Record<TabId, IconName> = {
  hair: "hair",
  face: "face",
  eyes: "eye",
  look: "person",
};

function withTrait<K extends keyof HumanTraits>(
  traits: HumanTraits,
  key: K,
  value: HumanTraits[K],
): HumanTraits {
  return { ...traits, [key]: value };
}

type PreviewStyle = {
  /** The part of the face the preview is cropped to. */
  focus: AvatarFocus;
  /** Pixels. */
  size: number;
  /** Draw the head bare, so hair never hides the feature the option changes. */
  bare?: boolean;
  /** Hide the hair on the head but keep facial hair. */
  bareHead?: boolean;
};

/**
 * The face builder. Ten choices over four icon tabs, a large preview you can set to any mood, and
 * a dice button that picks a random face. Controlled: apart from which hair length is open, it holds no state, so the parent
 * decides what "Done" means.
 */
export function AvatarBuilder({ traits, onChange, mood, onMoodChange }: AvatarBuilderProps) {
  const { t, i18n } = useLingui();
  const _ = (descriptor: MessageDescriptor) => i18n._(descriptor);

  // The length group being browsed. It follows the chosen hairstyle, and a tap on a group shows that group's styles
  // until the hairstyle changes by any other route, such as the dice.
  const [browsed, setBrowsed] = useState<{ group: HairGroup; forHair: HumanTraits["hair"] } | null>(
    null,
  );
  const hairGroup = browsed?.forHair === traits.hair ? browsed.group : hairGroupOf(traits.hair);
  const groupOptions: IconToggleOption<HairGroup>[] = HAIR_GROUP_KEYS.map((group) => ({
    value: group,
    label: _(HAIR_GROUP_NAMES[group]),
    preview: (
      <Avatar
        avatar={{ class: "human", traits: withTrait(traits, "hair", HAIR_GROUP_SAMPLES[group]) }}
        mood="calm"
        size={40}
        focus="head"
      />
    ),
  }));

  const set = <K extends keyof HumanTraits>(key: K, value: HumanTraits[K]) =>
    onChange(withTrait(traits, key, value));

  /**
   * Every option drawn on the current face and cropped to the part it changes, so each shows exactly
   * what choosing it would do, and two options never look alike at thumbnail size.
   */
  function previews<K extends keyof HumanTraits>(
    key: K,
    names: Record<HumanTraits[K], MessageDescriptor>,
    style: PreviewStyle,
    values: readonly HumanTraits[K][] = traitOptions(key),
  ): Option<HumanTraits[K]>[] {
    return values.map((v) => {
      const shown = withTrait(traits, key, v);
      return {
        value: v,
        label: _(names[v]),
        preview: (
          <Avatar
            avatar={{
              class: "human",
              traits: style.bare
                ? { ...shown, hair: "bald", facialHair: "none" }
                : style.bareHead
                  ? { ...shown, hair: "bald" }
                  : shown,
            }}
            mood="calm"
            size={style.size}
            focus={style.focus}
          />
        ),
      };
    });
  }

  const lookOptions: Option<HumanTraits["gender"]>[] = HUMAN_TRAITS.gender.map((gender) => ({
    value: gender,
    label: _(GENDER_NAMES[gender]),
    preview: (
      <Avatar
        avatar={{ class: "human", traits: applyLook(traits, gender) }}
        mood="calm"
        size={64}
        focus="head"
      />
    ),
  }));

  const hairSwatches = HUMAN_TRAITS.hairColor.map((value) => ({
    value,
    label: _(HAIR_COLOR_NAMES[value]),
    color: HAIR_HEX[value],
  }));
  const skinSwatches = HUMAN_TRAITS.skin.map((value) => ({
    value,
    label: _(SKIN_NAMES[value]),
    color: SKIN_HEX[value],
  }));
  const facialHairSwatches = HUMAN_TRAITS.facialHairColor.map((value) => ({
    value,
    label: _(FACIAL_HAIR_COLOR_NAMES[value]),
    color: HAIR_HEX[value === "match" ? traits.hairColor : value],
  }));
  const eyeSwatches = HUMAN_TRAITS.eyeColor.map((value) => ({
    value,
    label: _(EYE_COLOR_NAMES[value]),
    color: EYE_HEX[value],
  }));

  const tabNames: Record<TabId, string> = {
    hair: t`Hair`,
    face: t`Face`,
    eyes: t`Eyes`,
    look: t`Look`,
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="w-11" aria-hidden="true" />
        <Avatar avatar={{ class: "human", traits }} mood={mood} size={144} />
        <IconButton
          icon="dice"
          label={t`Surprise me`}
          onPress={() => onChange(randomHumanTraits(Math.random))}
        />
      </div>

      <MoodPicker
        avatar={{ class: "human", traits }}
        value={mood}
        onChange={onMoodChange}
        label={t`Preview mood`}
      />

      <Tabs className="flex flex-col gap-3">
        <TabList
          aria-label={t`Avatar choices`}
          className="grid grid-cols-4 rounded-xl bg-secondary p-0.5"
        >
          {(Object.keys(TAB_ICONS) as TabId[]).map((id) => (
            <Tab
              key={id}
              id={id}
              aria-label={tabNames[id]}
              className={({ isSelected, isFocusVisible }) =>
                cx(
                  "relative grid min-h-11 cursor-pointer place-items-center rounded-[10px] text-tertiary outline-brand transition duration-100 ease-linear",
                  isSelected && "bg-brand-solid text-white",
                  isFocusVisible && "z-10 outline-2 outline-offset-2",
                )
              }
            >
              <Icon name={TAB_ICONS[id]} />
            </Tab>
          ))}
        </TabList>

        <TabPanel id="hair" className="flex flex-col gap-3 outline-none">
          <IconToggleGroup
            label={t`Hair length`}
            value={hairGroup}
            options={groupOptions}
            onChange={(group) => setBrowsed({ group, forHair: traits.hair })}
            divided
          />
          <OptionGrid
            label={t`Hair style`}
            value={traits.hair}
            options={previews(
              "hair",
              HAIR_NAMES,
              { focus: "head", size: 56 },
              HAIR_GROUPS[hairGroup],
            )}
            onChange={(v) => set("hair", v)}
            columns={4}
          />
          <SwatchPicker
            label={t`Hair colour`}
            value={traits.hairColor}
            swatches={hairSwatches}
            onChange={(v) => set("hairColor", v)}
          />
        </TabPanel>

        <TabPanel id="face" className="flex flex-col gap-3 outline-none">
          <SwatchPicker
            label={t`Skin tone`}
            value={traits.skin}
            swatches={skinSwatches}
            onChange={(v) => set("skin", v)}
          />
          <OptionGrid
            label={t`Freckles`}
            value={traits.freckles}
            options={previews("freckles", FRECKLE_NAMES, { focus: "cheeks", size: 76, bare: true })}
            onChange={(v) => set("freckles", v)}
            columns={3}
          />
          <OptionGrid
            label={t`Facial hair`}
            value={traits.facialHair}
            options={previews("facialHair", FACIAL_HAIR_NAMES, {
              focus: "lower-face",
              size: 50,
              bareHead: true,
            })}
            onChange={(v) => set("facialHair", v)}
            columns={5}
          />
          {traits.facialHair !== "none" && (
            <SwatchPicker
              label={t`Facial hair colour`}
              value={traits.facialHairColor}
              swatches={facialHairSwatches}
              onChange={(v) => set("facialHairColor", v)}
            />
          )}
        </TabPanel>

        <TabPanel id="eyes" className="flex flex-col gap-3 outline-none">
          <OptionGrid
            label={t`Eye shape`}
            value={traits.eyes}
            options={previews("eyes", EYE_NAMES, { focus: "eyes", size: 54, bare: true })}
            onChange={(v) => set("eyes", v)}
            columns={4}
          />
          <SwatchPicker
            label={t`Eye colour`}
            value={traits.eyeColor}
            swatches={eyeSwatches}
            onChange={(v) => set("eyeColor", v)}
          />
          <OptionGrid
            label={t`Brows`}
            value={traits.brows}
            options={previews("brows", BROW_NAMES, { focus: "brows", size: 64, bare: true })}
            onChange={(v) => set("brows", v)}
            columns={4}
          />
        </TabPanel>

        <TabPanel id="look" className="flex flex-col gap-2 outline-none">
          <OptionGrid
            label={t`Look`}
            value={traits.gender}
            options={lookOptions}
            onChange={(v) => onChange(applyLook(traits, v))}
            columns={3}
          />
          <p className="text-sm text-tertiary">{t`A look only sets a starting hairstyle. Every choice stays yours to change.`}</p>
        </TabPanel>
      </Tabs>
    </div>
  );
}
