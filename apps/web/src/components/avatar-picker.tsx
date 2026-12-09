import type { MessageDescriptor } from "@lingui/core";
import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { AVATAR_CHARACTERS } from "@period/core/constants/avatars";
import type {
  Avatar,
  HumanTraits,
  MoodCategory,
  PresetCharacter,
} from "@period/core/types/profile";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { restingMood } from "@period/core/utils/profile/profile-rules";
import { Avatar as AvatarView } from "@period/ui/components/avatar";
import { AvatarBuilder } from "@period/ui/components/avatar-builder";
import { MoodPicker } from "@period/ui/components/mood-picker";
import { OptionGrid } from "@period/ui/components/option-grid";
import { PRESET_NAMES } from "@period/ui/constants/trait-messages";
import { useState } from "react";

type AvatarPickerProps = {
  initial: Avatar | null;
  /** Sets the face shown while choosing: calm for someone who tracks a cycle, happy for someone who does not. */
  tracksCycle: boolean;
  /** Shows a Back button when given. Onboarding has one, Settings does not. */
  onBack?: () => void;
  onDone: (avatar: Avatar) => void;
};

type Kind = "human" | "animal";

/**
 * Draw your own face, or pick an animal. Either way the face is shown in every mood so the person sees
 * how it will look. Used for the second step of onboarding and for changing the avatar in Settings.
 * Nothing here leaves the device.
 */
export function AvatarPicker({ initial, tracksCycle, onBack, onDone }: AvatarPickerProps) {
  const { t, i18n } = useLingui();
  const _ = (descriptor: MessageDescriptor) => i18n._(descriptor);
  const [kind, setKind] = useState<Kind>(initial?.class === "animal" ? "animal" : "human");
  const [traits, setTraits] = useState<HumanTraits>(
    initial?.class === "human" ? initial.traits : defaultHumanTraits("non-binary"),
  );
  const [character, setCharacter] = useState<PresetCharacter>(
    initial?.class === "animal" ? initial.character : "fox",
  );
  const [mood, setMood] = useState<MoodCategory>(restingMood({ tracksCycle }));

  const avatar: Avatar =
    kind === "human" ? { class: "human", traits } : { class: "animal", character };

  return (
    <div className="flex flex-col gap-5">
      <OptionGrid<Kind>
        label={t`Kind of avatar`}
        value={kind}
        onChange={setKind}
        columns={2}
        options={[
          {
            value: "human",
            label: t`Build a face`,
            preview: (
              <span className="flex flex-col items-center gap-1 py-1 text-sm">
                <AvatarView
                  avatar={{ class: "human", traits }}
                  mood="calm"
                  size={44}
                  focus="head"
                />
                {t`Build a face`}
              </span>
            ),
          },
          {
            value: "animal",
            label: t`Pick an animal`,
            preview: (
              <span className="flex flex-col items-center gap-1 py-1 text-sm">
                <AvatarView avatar={{ class: "animal", character }} mood="calm" size={44} />
                {t`Pick an animal`}
              </span>
            ),
          },
        ]}
      />

      {kind === "human" ? (
        <AvatarBuilder traits={traits} onChange={setTraits} mood={mood} onMoodChange={setMood} />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex justify-center">
            <AvatarView avatar={avatar} mood={mood} size={144} />
          </div>
          <MoodPicker avatar={avatar} value={mood} onChange={setMood} label={t`Preview mood`} />
          <OptionGrid<PresetCharacter>
            label={t`Animal`}
            value={character}
            onChange={setCharacter}
            columns={3}
            options={AVATAR_CHARACTERS.animal.map((value) => ({
              value,
              label: _(PRESET_NAMES[value]),
              preview: (
                <AvatarView avatar={{ class: "animal", character: value }} mood="calm" size={64} />
              ),
            }))}
          />
        </div>
      )}

      <div className="flex gap-3">
        {onBack && (
          <Button type="button" size="lg" color="secondary" onPress={onBack}>
            <Trans>Back</Trans>
          </Button>
        )}
        <Button type="button" size="lg" className="flex-1" onPress={() => onDone(avatar)}>
          <Trans>Done</Trans>
        </Button>
      </div>
    </div>
  );
}
