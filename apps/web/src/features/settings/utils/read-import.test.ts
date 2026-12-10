import { describe, expect, it } from "vitest";

import { MAX_IMPORT_BYTES, readImport, splitRows } from "./read-import.ts";

const TODAY = "2026-12-10";

function read(text: string) {
  const result = readImport(text, TODAY);
  if (!result.ok) throw new Error(`not read: ${result.reason}`);
  return result;
}

describe("reading this app's own download", () => {
  it("takes the days and moods back as they were", () => {
    const file = JSON.stringify({
      app: "period",
      version: 1,
      days: [
        { date: "2026-11-02", flow: "heavy", updatedAt: 5 },
        { date: "2026-11-03", flow: "light", startOverride: "not-start" },
        { date: "not a date", flow: "heavy" },
      ],
      moods: [{ date: "2026-11-02", score: 2 }],
    });
    const result = read(file);
    expect(result.source).toBe("backup");
    expect(result.days.map((d) => [d.date, d.flow])).toEqual([
      ["2026-11-02", "heavy"],
      ["2026-11-03", "light"],
    ]);
    expect(result.moods).toEqual([{ date: "2026-11-02", score: 2 }]);
  });
});

describe("reading another app's JSON file", () => {
  it("finds the period entries in a list of measurements and ignores the rest", () => {
    const file = JSON.stringify([
      { type: "period", date: "2026-10-01", value: { option: "heavy" } },
      { type: "period", date: "2026-10-02", value: { option: "medium" } },
      { type: "period", date: "2026-10-03", value: { option: "spotting" } },
      { type: "pain", date: "2026-10-02", value: { option: "cramps" } },
      { type: "mood", date: "2026-10-04", value: { option: "happy" } },
    ]);
    const result = read(file);
    expect(result.source).toBe("other");
    expect(result.days).toEqual([
      { date: "2026-10-01", flow: "heavy" },
      { date: "2026-10-02", flow: "medium" },
      { date: "2026-10-03", flow: "spotting" },
    ]);
  });

  it("finds entries under a data key and days given as time stamps", () => {
    const result = read(
      JSON.stringify({ data: [{ type: "period", day: "2026-09-12T08:30:00Z", flow: "light" }] }),
    );
    expect(result.days).toEqual([{ date: "2026-09-12", flow: "light" }]);
  });

  it("turns a start and an end under a periods key into every day between them", () => {
    const result = read(JSON.stringify({ periods: [{ start: "2026-08-03", end: "2026-08-07" }] }));
    expect(result.days.map((d) => d.date)).toEqual([
      "2026-08-03",
      "2026-08-04",
      "2026-08-05",
      "2026-08-06",
      "2026-08-07",
    ]);
    expect(new Set(result.days.map((d) => d.flow))).toEqual(new Set(["medium"]));
  });

  it("does not read a span longer than a period as one, and does not read other entries' dates", () => {
    const result = read(
      JSON.stringify({
        periods: [
          { start: "2026-01-01", end: "2026-03-01" },
          { start: "2026-05-01", end: "2026-05-02" },
        ],
        weight: [{ date: "2026-05-01", value: 60 }],
      }),
    );
    expect(result.days.map((d) => d.date)).toEqual(["2026-05-01", "2026-05-02"]);
  });

  it("does not take the word flow in a name for a light flow", () => {
    const result = read(JSON.stringify([{ type: "period flow", date: "2026-10-01" }]));
    expect(result.days).toEqual([{ date: "2026-10-01", flow: "medium" }]);
  });

  it("says it did not recognise a file with no period in it", () => {
    expect(readImport(JSON.stringify([{ type: "pain", date: "2026-10-02" }]), TODAY)).toEqual({
      ok: false,
      reason: "unrecognised",
    });
    expect(readImport("{ not json", TODAY)).toEqual({ ok: false, reason: "unrecognised" });
  });
});

describe("reading a spreadsheet", () => {
  it("reads a date and flow column, with quotes and a byte order mark", () => {
    const result = read(
      '\uFEFFDate,"Flow",Mood\n2026-11-02,Heavy,3\n2026-11-03,,4\n2026-11-04,"light",\n',
    );
    expect(result.days).toEqual([
      { date: "2026-11-02", flow: "heavy" },
      { date: "2026-11-04", flow: "light" },
    ]);
    expect(result.moods).toEqual([
      { date: "2026-11-02", score: 3 },
      { date: "2026-11-03", score: 4 },
    ]);
  });

  it("reads semicolons and slashes, and a list of dates alone as days of bleeding", () => {
    const result = read("date;note\n2026/11/02;a\n2026/11/03;b\n");
    expect(result.days).toEqual([
      { date: "2026-11-02", flow: "medium" },
      { date: "2026-11-03", flow: "medium" },
    ]);
  });

  it("reads start and end columns as ranges", () => {
    const result = read("period start,period end\n2026-10-01,2026-10-03\n");
    expect(result.days.map((d) => d.date)).toEqual(["2026-10-01", "2026-10-02", "2026-10-03"]);
  });

  it("splits quoted cells that hold the delimiter", () => {
    expect(splitRows('a,b\n"x,1","he said ""hi"""\n')).toEqual([
      ["a", "b"],
      ["x,1", 'he said "hi"'],
    ]);
  });
});

describe("what is refused or left out", () => {
  it("leaves out the future and the distant past, and counts them", () => {
    const result = read("date,flow\n2026-12-11,heavy\n1980-01-01,heavy\n2026-12-10,light\n");
    expect(result.days).toEqual([{ date: "2026-12-10", flow: "light" }]);
    expect(result.leftOut).toBe(2);
  });

  it("refuses an empty file, a file that is too big, and plain text", () => {
    expect(readImport("  \n ", TODAY)).toEqual({ ok: false, reason: "empty" });
    expect(readImport("x".repeat(MAX_IMPORT_BYTES + 1), TODAY)).toEqual({
      ok: false,
      reason: "too-big",
    });
    expect(readImport("hello there", TODAY)).toEqual({ ok: false, reason: "unrecognised" });
  });
});
