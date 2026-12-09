import type { StartRecord } from "@period/core/types/cycle-pattern";
import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { predictNext } from "@period/core/utils/cycle/predict-next";
import { describe, expect, it } from "vitest";

import { buildCalendarFile } from "./build-calendar-file.ts";

const starts: StartRecord[] = [
  { date: "2026-09-10", periodDays: 5 },
  { date: "2026-10-08", periodDays: 5 },
  { date: "2026-11-05", periodDays: 5 },
];
const forecast = (list: StartRecord[], today: string) =>
  predictNext({ starts: list, notes: {}, profile: defaultProfile(), today });
const names = { period: "Period", fertile: "Fertile days" };
const now = new Date("2026-12-09T10:15:00Z");

const ids = (text: string) => [...text.matchAll(/UID:(\S+)/g)].map((m) => m[1]);

describe("buildCalendarFile", () => {
  const file = buildCalendarFile({ forecast: forecast(starts, "2026-11-12"), names, now }) ?? "";

  it("is a calendar file with CRLF line ends", () => {
    expect(file.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(file.replaceAll("\r\n", "")).not.toContain("\n");
  });

  it("has one date-only period event for each of the next periods", () => {
    const events = file
      .split("BEGIN:VEVENT")
      .slice(1)
      .filter((e) => e.includes("SUMMARY:Period"));
    expect(events).toHaveLength(3);
    expect(events[0]).toMatch(/DTSTART;VALUE=DATE:\d{8}/);
    // A period of the usual length ends the day after its last day.
    const first = events[0] ?? "";
    const from = /DTSTART;VALUE=DATE:(\d{8})/.exec(first)?.[1] ?? "";
    const to = /DTEND;VALUE=DATE:(\d{8})/.exec(first)?.[1] ?? "";
    expect(Number(to) - Number(from)).toBeGreaterThanOrEqual(5);
  });

  it("has stable ids, so a newer file updates the events", () => {
    const again = buildCalendarFile({
      forecast: forecast(starts, "2026-11-12"),
      names,
      now: new Date(),
    });
    expect(ids(again ?? "")).toEqual(ids(file));
    expect(new Set(ids(file)).size).toBe(ids(file).length);
  });

  it("uses the names it is given, so a discreet look can use plain ones", () => {
    const plain = buildCalendarFile({
      forecast: forecast(starts, "2026-11-12"),
      names: { period: "Reminder", fertile: "Reminder" },
      now,
    });
    expect(plain).toContain("SUMMARY:Reminder");
    expect(plain).not.toContain("SUMMARY:Period");
  });

  it("has nothing to give when there is nothing to forecast", () => {
    expect(buildCalendarFile({ forecast: forecast([], "2026-11-12"), names, now })).toBeNull();
  });

  it("escapes commas and semicolons in the names", () => {
    const text = buildCalendarFile({
      forecast: forecast(starts, "2026-11-12"),
      names: { period: "a, b; c", fertile: "x" },
      now,
    });
    expect(text).toContain("SUMMARY:a\\, b\\; c");
  });
});
