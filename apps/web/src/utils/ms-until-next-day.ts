const DAY_MS = 86_400_000;

/**
 * Milliseconds from `now` until the next midnight in `zone`. It reads the clock time in the zone, so it
 * is right for any zone, including ones with half-hour offsets. On a daylight-saving change the answer
 * is an hour out, which is why the caller reads the date again when the timer fires.
 */
export function msUntilNextDay(zone: string, now: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const sinceMidnight = ((get("hour") * 60 + get("minute")) * 60 + get("second")) * 1000;
  return DAY_MS - sinceMidnight - now.getUTCMilliseconds();
}
