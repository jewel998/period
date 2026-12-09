import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { TextField } from "@period/components/base/text-field/text-field";
import { DISPLAY_NAME_MAX } from "@period/core/constants/avatars";
import type { Avatar, UserProfile } from "@period/core/types/profile";
import { restingMood } from "@period/core/utils/profile/profile-rules";
import { Avatar as AvatarView } from "@period/ui/components/avatar";
import { Surface } from "@period/ui/components/surface";
import type { FormEvent } from "react";
import { useState } from "react";

import { AvatarPicker } from "../../../components/avatar-picker.tsx";

type ProfileSectionProps = {
  profile: UserProfile;
  onChange: (profile: UserProfile) => void;
};

/**
 * Who she is in the app: the name people see, the avatar, and whether she tracks a cycle. The birthday is
 * not shown or editable, because it is only checked once. Turning cycle tracking on sends her to cycle
 * setup, which the app shows at once, and turning it off hides the calendar and insights but keeps her
 * logs on the device.
 */
export function ProfileSection({ profile, onChange }: ProfileSectionProps) {
  const { t } = useLingui();
  const [name, setName] = useState(profile.displayName);
  const [tried, setTried] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const trimmed = name.trim();
  const nameError = trimmed.length === 0 ? t`Enter the name you want people to see` : undefined;

  function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (nameError) return;
    onChange({ ...profile, displayName: trimmed });
  }

  const changed = trimmed !== profile.displayName;
  const choose = (avatar: Avatar) => {
    onChange({ ...profile, avatar });
    setPickerOpen(false);
  };

  return (
    <Surface aria-labelledby="settings-profile" className="flex flex-col gap-4">
      <h2 id="settings-profile" className="font-display text-display-xs text-primary">
        <Trans>You</Trans>
      </h2>

      <div className="flex items-center gap-4">
        <AvatarView
          avatar={profile.avatar}
          mood={restingMood(profile)}
          size={72}
          label={profile.displayName}
          speakMood={false}
        />
        <Button type="button" color="secondary" onPress={() => setPickerOpen(true)}>
          <Trans>Change avatar</Trans>
        </Button>
      </div>

      <form onSubmit={saveName} noValidate className="flex flex-col gap-3">
        <TextField
          label={t`Name`}
          hint={t`The name people you share with will see.`}
          value={name}
          onChange={setName}
          maxLength={DISPLAY_NAME_MAX}
          autoComplete="nickname"
          error={tried ? nameError : undefined}
        />
        <Button type="submit" color="secondary" isDisabled={!changed}>
          <Trans>Save name</Trans>
        </Button>
      </form>

      <Checkbox
        isSelected={profile.tracksCycle}
        onChange={(tracksCycle) => onChange({ ...profile, tracksCycle })}
      >
        <Trans>I track a menstrual cycle</Trans>
      </Checkbox>

      <BottomSheet
        isOpen={pickerOpen}
        onOpenChange={setPickerOpen}
        title={t`Change avatar`}
        closeLabel={t`Close`}
      >
        <AvatarPicker initial={profile.avatar} tracksCycle={profile.tracksCycle} onDone={choose} />
      </BottomSheet>
    </Surface>
  );
}
