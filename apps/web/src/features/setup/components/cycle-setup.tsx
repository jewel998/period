import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { SETUP_LIMITS } from "@period/core/constants/cycle-limits";
import type { CycleProfile, LengthRange, Regularity } from "@period/core/types/cycle-profile";
import type { LocalDate } from "@period/core/types/local-date";
import { checkCycleProfile } from "@period/core/utils/cycle/check-cycle-profile";
import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { diffDays } from "@period/core/utils/date/local-date";
import { OptionGrid } from "@period/ui/components/option-grid";
import { RangeStepper } from "@period/ui/components/range-stepper";
import { Stepper } from "@period/ui/components/stepper";
import { useRef, useState } from "react";

import { type DateParts, DateSelects } from "../../../components/date-selects.tsx";
import { PageHeading } from "../../../components/page-heading.tsx";
import { TextOption } from "../../../components/text-option.tsx";
import { dateFromParts } from "../../../utils/date-parts.ts";

type CycleSetupProps = {
  today: LocalDate;
  /** `firstStart` is the day the last period began, or `null` if she did not say. */
  onSave: (profile: CycleProfile, firstStart: LocalDate | null) => void;
};

/** What she chooses for how regular her cycle is. "unknown" keeps the population figures. */
type Choice = "regular" | "varies" | "unknown";

const EMPTY_DATE: DateParts = { day: "", month: "", year: "" };

/**
 * Cycle setup, for someone who tracks a cycle, in three short steps: how regular it is, the three numbers for
 * the days between periods and for the days of bleeding, and when the last period began. "I don't know" skips
 * the numbers and keeps the population figures, and the app learns from what she logs. The date is optional.
 */
export function CycleSetup({ today, onSave }: CycleSetupProps) {
  const { t } = useLingui();
  const defaults = defaultProfile();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [cycle, setCycle] = useState<LengthRange>(defaults.cycle);
  const [period, setPeriod] = useState<LengthRange>(defaults.period);
  const [parts, setParts] = useState<DateParts>(EMPTY_DATE);
  const heading = useRef<HTMLHeadingElement>(null);

  const todayYear = Number(today.slice(0, 4));
  const years = [todayYear, todayYear - 1];
  const anyPart = Boolean(parts.day || parts.month || parts.year);
  const start = dateFromParts(parts);
  const dateError = !anyPart
    ? undefined
    : !start
      ? t`Choose the full date, or clear it if you do not remember`
      : start > today
        ? t`That date has not happened yet`
        : diffDays(today, start) > 365
          ? t`Choose a date in the past year, or clear it`
          : undefined;

  function save() {
    if (choice === null || dateError) return;
    const profile: CycleProfile =
      choice === "unknown"
        ? { ...defaults, regularity: "unknown" }
        : { ...defaults, cycle, period, regularity: choice satisfies Regularity };
    if (checkCycleProfile(profile).length > 0) return;
    onSave(profile, anyPart ? start : null);
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <PageHeading ref={heading}>
          <Trans>Your cycle</Trans>
        </PageHeading>
        <p className="text-md text-tertiary">
          <Trans>
            Tell us about your cycle in your own words. The app learns from what you log, so these
            only need to be a rough guide.
          </Trans>
        </p>
      </header>

      <Stepper
        label={t`Cycle setup`}
        finishLabel={t`Save`}
        isFinishDisabled={choice === null || dateError !== undefined}
        onFinish={save}
        steps={[
          {
            id: "regularity",
            title: t`How regular is your cycle?`,
            canContinue: choice !== null,
            content: (
              <OptionGrid<Choice>
                label={t`How regular is your cycle?`}
                value={choice}
                onChange={setChoice}
                columns={3}
                options={[
                  {
                    value: "regular",
                    label: t`Fairly regular`,
                    preview: <TextOption>{t`Fairly regular`}</TextOption>,
                  },
                  {
                    value: "varies",
                    label: t`It varies a lot`,
                    preview: <TextOption>{t`It varies a lot`}</TextOption>,
                  },
                  {
                    value: "unknown",
                    label: t`I don't know`,
                    preview: <TextOption>{t`I don't know`}</TextOption>,
                  },
                ]}
              />
            ),
          },
          {
            id: "numbers",
            title: t`Your numbers`,
            content:
              choice === "unknown" ? (
                <p className="text-md text-tertiary">
                  <Trans>
                    No problem. We will start from typical figures and learn from what you log. You
                    can enter your own numbers later in Settings.
                  </Trans>
                </p>
              ) : (
                <>
                  <RangeStepper
                    label={t`Days between the starts of periods`}
                    value={cycle}
                    onChange={setCycle}
                    min={SETUP_LIMITS.cycle.min}
                    max={SETUP_LIMITS.cycle.max}
                  />
                  <RangeStepper
                    label={t`Days of bleeding`}
                    value={period}
                    onChange={setPeriod}
                    min={SETUP_LIMITS.period.min}
                    max={SETUP_LIMITS.period.max}
                  />
                </>
              ),
          },
          {
            id: "last",
            title: t`When did your last period start?`,
            content: (
              <fieldset className="flex flex-col gap-1.5">
                <legend className="sr-only">
                  <Trans>When did your last period start?</Trans>
                </legend>
                <DateSelects value={parts} onChange={setParts} years={years} />
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-tertiary">
                    <Trans>Leave it empty if you do not remember.</Trans>
                  </p>
                  {anyPart && (
                    <Button
                      type="button"
                      size="sm"
                      color="tertiary"
                      onPress={() => setParts(EMPTY_DATE)}
                    >
                      <Trans>Clear</Trans>
                    </Button>
                  )}
                </div>
                {dateError && (
                  <p role="alert" className="text-sm font-medium text-error-primary">
                    {dateError}
                  </p>
                )}
              </fieldset>
            ),
          },
        ]}
      />
    </div>
  );
}
