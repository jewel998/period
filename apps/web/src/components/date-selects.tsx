import { useLingui } from "@lingui/react/macro";
import { Select } from "@period/components/base/select/select";

import { daysInMonth } from "../utils/date-parts.ts";
import { monthNames } from "../utils/month-names.ts";

export type DateParts = { day: string; month: string; year: string };

type DateSelectsProps = {
  value: DateParts;
  onChange: (value: DateParts) => void;
  /** The years offered, in the order shown. */
  years: readonly number[];
};

/**
 * Day, month and year as three lists side by side, or the year on its own line on a narrow phone, so a month
 * name is never cut short. The days offered follow the month and year, so a day
 * that does not exist cannot be picked, and a chosen day that no longer exists is cleared.
 */
export function DateSelects({ value, onChange, years }: DateSelectsProps) {
  const { t, i18n } = useLingui();
  const days = daysInMonth(Number(value.year) || 2000, Number(value.month) || 1);
  const day = Number(value.day) > days ? "" : value.day;
  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-2 min-[400px]:grid-cols-[5rem_minmax(0,1fr)_6rem]">
      <Select
        label={t`Day`}
        placeholder={t`Day`}
        options={Array.from({ length: days }, (_, i) => ({
          id: String(i + 1),
          label: String(i + 1),
        }))}
        value={day || null}
        onChange={(next) => onChange({ ...value, day: next })}
      />
      <Select
        label={t`Month`}
        placeholder={t`Month`}
        options={monthNames(i18n.locale).map((label, i) => ({ id: String(i + 1), label }))}
        value={value.month || null}
        onChange={(next) => onChange({ ...value, month: next })}
      />
      <div className="col-span-2 min-[400px]:col-span-1">
        <Select
          label={t`Year`}
          placeholder={t`Year`}
          options={years.map((y) => ({ id: String(y), label: String(y) }))}
          value={value.year || null}
          onChange={(next) => onChange({ ...value, year: next })}
        />
      </div>
    </div>
  );
}
