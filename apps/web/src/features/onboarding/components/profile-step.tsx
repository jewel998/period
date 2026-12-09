import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { TextField } from "@period/components/base/text-field/text-field";
import { DISPLAY_NAME_MAX } from "@period/core/constants/avatars";
import type { LocalDate } from "@period/core/types/local-date";
import { isOldEnough } from "@period/core/utils/profile/profile-rules";
import { OptionGrid } from "@period/ui/components/option-grid";
import type { FormEvent } from "react";
import { useState } from "react";

import { type DateParts, DateSelects } from "../../../components/date-selects.tsx";
import { TextOption } from "../../../components/text-option.tsx";
import { dateFromParts } from "../../../utils/date-parts.ts";
import type { ProfileDraft } from "../types/profile-draft.ts";
import { birthYearOptions } from "../utils/age.ts";

type ProfileStepProps = {
  /** Today's civil date. The birthday cannot be after it. */
  today: LocalDate;
  /** Filled in when the person comes back from the next step. */
  initial: ProfileDraft | null;
  onNext: (draft: ProfileDraft) => void;
  /** The birthday is under the minimum age. The app blocks, as the age screen does. */
  onTooYoung: () => void;
};

type Tracks = "yes" | "no";

/**
 * The first step after the age screen: the name people will see, the full birthday (which only the
 * person ever sees), and whether she tracks a menstrual cycle. That last one is her own choice and is
 * never worked out from anything else. Errors show after the first try to continue, each on its field.
 */
export function ProfileStep({ today, initial, onNext, onTooYoung }: ProfileStepProps) {
  const { t } = useLingui();
  const [name, setName] = useState(initial?.displayName ?? "");
  const [parts, setParts] = useState<DateParts>(
    initial
      ? {
          day: String(Number(initial.birthday.slice(8))),
          month: String(Number(initial.birthday.slice(5, 7))),
          year: String(Number(initial.birthday.slice(0, 4))),
        }
      : { day: "", month: "", year: "" },
  );
  const [tracks, setTracks] = useState<Tracks | null>(
    initial ? (initial.tracksCycle ? "yes" : "no") : null,
  );
  const [tried, setTried] = useState(false);

  const todayYear = Number(today.slice(0, 4));
  const todayMonth = Number(today.slice(5, 7));
  const birthday = dateFromParts(parts);
  const trimmed = name.trim();

  const nameError = trimmed.length === 0 ? t`Enter the name you want people to see` : undefined;
  const birthdayError = !birthday
    ? t`Choose your full birthday`
    : birthday > today
      ? t`That date has not happened yet`
      : undefined;
  const tracksError = tracks === null ? t`Choose one` : undefined;

  const years = birthYearOptions({ year: todayYear, month: todayMonth });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (nameError || birthdayError || tracksError || !birthday || tracks === null) return;
    if (!isOldEnough(birthday, today)) {
      onTooYoung();
      return;
    }
    onNext({ displayName: trimmed, birthday, tracksCycle: tracks === "yes" });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <TextField
        label={t`Your name`}
        hint={t`Friends and the people you share with see this. Up to ${DISPLAY_NAME_MAX} characters.`}
        value={name}
        onChange={setName}
        maxLength={DISPLAY_NAME_MAX}
        autoComplete="given-name"
        isRequired
        error={tried ? nameError : undefined}
      />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium text-secondary">
          <Trans>Your birthday</Trans>
        </legend>
        <DateSelects value={parts} onChange={setParts} years={years} />
        <p className="text-sm text-tertiary">
          <Trans>Only you can see your birthday.</Trans>
        </p>
        {tried && birthdayError && (
          <p role="alert" className="text-sm font-medium text-error-primary">
            {birthdayError}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <p aria-hidden="true" className="text-sm font-medium text-secondary">
          <Trans>Do you track a menstrual cycle?</Trans>
        </p>
        <OptionGrid<Tracks>
          label={t`Do you track a menstrual cycle?`}
          value={tracks}
          onChange={setTracks}
          columns={2}
          options={[
            {
              value: "yes",
              label: t`Yes, I track a cycle`,
              preview: <TextOption>{t`Yes, I track a cycle`}</TextOption>,
            },
            {
              value: "no",
              label: t`No, I only want to track mood`,
              preview: <TextOption>{t`No, I only want to track mood`}</TextOption>,
            },
          ]}
        />
        <p className="text-sm text-tertiary">
          <Trans>This is your choice. You can change it later in Settings.</Trans>
        </p>
        {tried && tracksError && (
          <p role="alert" className="text-sm font-medium text-error-primary">
            {tracksError}
          </p>
        )}
      </div>

      <Button type="submit" size="lg">
        <Trans>Continue</Trans>
      </Button>
    </form>
  );
}
