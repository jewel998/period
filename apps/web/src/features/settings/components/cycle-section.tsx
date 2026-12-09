import { Trans, useLingui } from "@lingui/react/macro";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { NumberStepper } from "@period/components/base/number-stepper/number-stepper";
import {
  DEFAULT_LUTEAL_DAYS,
  LUTEAL_RANGE,
  SETUP_LIMITS,
} from "@period/core/constants/cycle-limits";
import type {
  CycleMode,
  CycleProfile,
  LearningMode,
  Regularity,
} from "@period/core/types/cycle-profile";
import { checkCycleProfile } from "@period/core/utils/cycle/check-cycle-profile";
import { OptionGrid } from "@period/ui/components/option-grid";
import { RangeStepper } from "@period/ui/components/range-stepper";
import { Stepper } from "@period/ui/components/stepper";
import type { ReactNode } from "react";
import { useState } from "react";

import { TextOption } from "../../../components/text-option.tsx";

type CycleSectionProps = {
  profile: CycleProfile;
  onSave: (profile: CycleProfile) => void;
};

/** Each list of choices is written once, in the order they are shown. */
const REGULARITIES: readonly Regularity[] = ["regular", "varies", "very-irregular", "unknown"];
const MODES: readonly CycleMode[] = [
  "normal",
  "pregnant",
  "hormonal-contraception",
  "perimenopause",
];
const LEARNING: readonly LearningMode[] = ["auto", "profile-only"];

/** A choice with its question written above it. The group itself is named for a screen reader. */
function Question({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p aria-hidden="true" className="text-sm font-medium text-secondary">
        {label}
      </p>
      {children}
    </div>
  );
}

/**
 * Your cycle, as the app understands it, in four short steps: how regular it is, your numbers, how the
 * app should treat it right now and learn, and two fine-tuning details. The numbers are only a rough guide
 * that the app blends with what she logs, and "I don't know" keeps the typical figures. Nothing is saved
 * until the last step's Save, and a profile that fails the rules is never stored.
 */
export function CycleSection({ profile, onSave }: CycleSectionProps) {
  const { t } = useLingui();
  const [draft, setDraft] = useState<CycleProfile>(profile);
  const [saved, setSaved] = useState(false);
  const set = (patch: Partial<CycleProfile>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setSaved(false);
  };

  const regularityNames: Record<Regularity, string> = {
    regular: t`Fairly regular`,
    varies: t`It varies a lot`,
    "very-irregular": t`Very irregular`,
    unknown: t`I don't know`,
  };
  const modeNames: Record<CycleMode, string> = {
    normal: t`Typical`,
    pregnant: t`Pregnant`,
    "hormonal-contraception": t`Hormonal contraception`,
    perimenopause: t`Perimenopause`,
  };
  const learningNames: Record<LearningMode, string> = {
    auto: t`Learn from what I log`,
    "profile-only": t`Use only my numbers`,
  };
  const problems = checkCycleProfile(draft);

  return (
    <Stepper
      className="surface"
      label={t`Your cycle`}
      finishLabel={t`Save`}
      isFinishDisabled={problems.length > 0}
      status={saved ? t`Saved. Your forecast has been updated.` : undefined}
      onFinish={() => {
        if (problems.length > 0) return;
        onSave(draft);
        setSaved(true);
      }}
      steps={[
        {
          id: "regularity",
          title: t`How regular is your cycle?`,
          content: (
            <OptionGrid<Regularity>
              label={t`How regular is your cycle?`}
              value={draft.regularity}
              onChange={(regularity) => set({ regularity })}
              columns={2}
              options={REGULARITIES.map((value) => ({
                value,
                label: regularityNames[value],
                preview: <TextOption>{regularityNames[value]}</TextOption>,
              }))}
            />
          ),
        },
        {
          id: "numbers",
          title: t`Your numbers`,
          content:
            draft.regularity === "unknown" ? (
              <p className="text-md text-tertiary">
                <Trans>
                  You said you do not know, so the app starts from typical figures and learns from
                  what you log. Go back to enter your own.
                </Trans>
              </p>
            ) : (
              <>
                <RangeStepper
                  label={t`Days between the starts of periods`}
                  value={draft.cycle}
                  onChange={(cycle) => set({ cycle })}
                  min={SETUP_LIMITS.cycle.min}
                  max={SETUP_LIMITS.cycle.max}
                />
                <RangeStepper
                  label={t`Days of bleeding`}
                  value={draft.period}
                  onChange={(period) => set({ period })}
                  min={SETUP_LIMITS.period.min}
                  max={SETUP_LIMITS.period.max}
                />
              </>
            ),
        },
        {
          id: "mode",
          title: t`Right now`,
          content: (
            <>
              <Question label={t`Which of these fits you now?`}>
                <OptionGrid<CycleMode>
                  label={t`Which of these fits you now?`}
                  value={draft.mode}
                  onChange={(mode) => set({ mode })}
                  columns={2}
                  options={MODES.map((value) => ({
                    value,
                    label: modeNames[value],
                    preview: <TextOption>{modeNames[value]}</TextOption>,
                  }))}
                />
              </Question>
              <Question label={t`How should the app learn?`}>
                <OptionGrid<LearningMode>
                  label={t`How should the app learn?`}
                  value={draft.learning}
                  onChange={(learning) => set({ learning })}
                  columns={2}
                  options={LEARNING.map((value) => ({
                    value,
                    label: learningNames[value],
                    preview: <TextOption>{learningNames[value]}</TextOption>,
                  }))}
                />
              </Question>
            </>
          ),
        },
        {
          id: "details",
          title: t`Fine tuning`,
          content: (
            <>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm font-medium text-secondary">
                  <Trans>Days from ovulation to the next period</Trans>
                </legend>
                <Checkbox
                  isSelected={draft.lutealDays === null}
                  onChange={(typical) => set({ lutealDays: typical ? null : DEFAULT_LUTEAL_DAYS })}
                >
                  <Trans>Use the typical number</Trans>
                </Checkbox>
                {draft.lutealDays !== null && (
                  <NumberStepper
                    label={t`Days`}
                    value={draft.lutealDays}
                    min={LUTEAL_RANGE.min}
                    max={LUTEAL_RANGE.max}
                    unit="day"
                    onChange={(lutealDays) => set({ lutealDays })}
                  />
                )}
              </fieldset>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-sm font-medium text-secondary">
                  <Trans>Days without bleeding that still count as the same period</Trans>
                </legend>
                <NumberStepper
                  label={t`Days`}
                  value={draft.bleedGapTolerance}
                  min={SETUP_LIMITS.bleedGapTolerance.min}
                  max={SETUP_LIMITS.bleedGapTolerance.max}
                  unit="day"
                  onChange={(bleedGapTolerance) => set({ bleedGapTolerance })}
                />
              </fieldset>
            </>
          ),
        },
      ]}
    />
  );
}
