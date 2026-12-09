import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { Select } from "@period/components/base/select/select";
import type { SignInFailure } from "@period/firebase/types/auth";
import type { FormEvent } from "react";
import { useId, useState } from "react";

import { SignInProblem } from "../../../components/sign-in-problem.tsx";
import { APP_NAME } from "../../../constants/brand.ts";
import { monthNames } from "../../../utils/month-names.ts";
import { MIN_AGE } from "../constants/age.ts";
import type { YearMonth } from "../types/year-month.ts";
import { birthYearOptions, isAtLeastAge } from "../utils/age.ts";

type AgeGateProps = {
  today: YearMonth;
  onPassed: () => void;
  onBlocked: () => void;
  /**
   * Signs in with Google, for someone who already has an account and so has nothing to answer here: her account holds
   * her details. Left out when this copy of the app has no account to sign in to.
   */
  onSignIn?: () => void;
  /** The sign-in window is open. */
  signingIn?: boolean;
  /** Why the last sign-in did not happen, shown under its button. */
  signInFailure?: SignInFailure | null;
};

/**
 * A neutral age screen: it asks for a birth month and year without saying which age is allowed.
 * The month and year are lists that open under the field, so they look the same on every device.
 */
export function AgeGate({
  today,
  onPassed,
  onBlocked,
  onSignIn,
  signingIn = false,
  signInFailure = null,
}: AgeGateProps) {
  const { t, i18n } = useLingui();
  const titleId = useId();
  const hintId = useId();
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  const months = monthNames(i18n.locale);
  const years = birthYearOptions(today);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const born = { year: Number(year), month: Number(month) };
    if (isAtLeastAge(born, today, MIN_AGE)) onPassed();
    else onBlocked();
  }

  return (
    <form
      aria-labelledby={titleId}
      aria-describedby={hintId}
      onSubmit={submit}
      className="flex flex-col gap-5 surface"
    >
      <p className="label-caps text-tertiary">{APP_NAME}</p>
      <h1 id={titleId} className="font-display text-display-md text-primary">
        <Trans>When were you born?</Trans>
      </h1>
      <p id={hintId} className="text-md text-tertiary">
        <Trans>We ask once, to make sure the app is right for you.</Trans>
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label={t`Month`}
          placeholder={t`Select`}
          options={months.map((name, i) => ({ id: String(i + 1), label: name }))}
          value={month || null}
          onChange={setMonth}
          isRequired
        />
        <Select
          label={t`Year`}
          placeholder={t`Select`}
          options={years.map((y) => ({ id: String(y), label: String(y) }))}
          value={year || null}
          onChange={setYear}
          isRequired
        />
      </div>

      <Button type="submit" size="lg" isDisabled={month === "" || year === ""}>
        <Trans>Continue</Trans>
      </Button>
      {onSignIn && (
        <Button type="button" size="lg" color="tertiary" isLoading={signingIn} onPress={onSignIn}>
          <Trans>I already have an account</Trans>
        </Button>
      )}
      {onSignIn && <SignInProblem failure={signInFailure} />}
    </form>
  );
}
