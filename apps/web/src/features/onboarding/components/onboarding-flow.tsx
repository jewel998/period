import { Trans } from "@lingui/react/macro";
import type { LocalDate } from "@period/core/types/local-date";
import type { Avatar, UserProfile } from "@period/core/types/profile";
import { useRef, useState } from "react";

import { AvatarPicker } from "../../../components/avatar-picker.tsx";
import { PageHeading } from "../../../components/page-heading.tsx";
import type { ProfileDraft } from "../types/profile-draft.ts";
import { ProfileStep } from "./profile-step.tsx";

type OnboardingFlowProps = {
  today: LocalDate;
  /** Called once with the finished profile. */
  onFinish: (profile: UserProfile) => void;
  /** The birthday is under the minimum age, so the app blocks as the age screen does. */
  onTooYoung: () => void;
};

type Step = "profile" | "avatar";

/**
 * The two steps after the age screen: about you, then your avatar. The first step keeps its answers
 * when the person comes back from the second. Focus moves to the heading at each step change.
 */
export function OnboardingFlow({ today, onFinish, onTooYoung }: OnboardingFlowProps) {
  const [step, setStep] = useState<Step>("profile");
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [avatar, setAvatar] = useState<Avatar | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  /** Changes step and puts focus on the heading, which is the same element on both steps. */
  const goTo = (next: Step) => {
    setStep(next);
    heading.current?.focus();
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <p className="label-caps text-tertiary">
          {step === "profile" ? <Trans>Step 1 of 2</Trans> : <Trans>Step 2 of 2</Trans>}
        </p>
        <PageHeading ref={heading}>
          {step === "profile" ? <Trans>About you</Trans> : <Trans>Choose your avatar</Trans>}
        </PageHeading>
      </header>

      {step === "profile" || !draft ? (
        <ProfileStep
          today={today}
          initial={draft}
          onTooYoung={onTooYoung}
          onNext={(next) => {
            setDraft(next);
            goTo("avatar");
          }}
        />
      ) : (
        <AvatarPicker
          initial={avatar}
          tracksCycle={draft.tracksCycle}
          onBack={() => goTo("profile")}
          onDone={(chosen) => {
            setAvatar(chosen);
            onFinish({ ...draft, avatar: chosen });
          }}
        />
      )}
    </div>
  );
}
