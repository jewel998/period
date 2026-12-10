import { describe, expect, it } from "vitest";

import { buildCsv } from "./build-csv.ts";
import { readImport } from "./read-import.ts";

describe("the spreadsheet download", () => {
  it("has one row for each date, in order, with flow, start and mood", () => {
    const csv = buildCsv(
      [
        { date: "2026-11-03", flow: "light" },
        { date: "2026-11-02", flow: "heavy", startOverride: "start" },
      ],
      [{ date: "2026-11-04", score: 4 }],
    );
    expect(csv).toBe(
      "date,flow,start,mood\n2026-11-02,heavy,start,\n2026-11-03,light,,\n2026-11-04,,,4\n",
    );
  });

  it("reads back as the same flow days and moods", () => {
    const csv = buildCsv(
      [
        { date: "2026-11-02", flow: "heavy" },
        { date: "2026-11-03", flow: "spotting" },
      ],
      [{ date: "2026-11-03", score: 2 }],
    );
    const back = readImport(csv, "2026-12-10");
    expect(back).toMatchObject({
      ok: true,
      days: [
        { date: "2026-11-02", flow: "heavy" },
        { date: "2026-11-03", flow: "spotting" },
      ],
      moods: [{ date: "2026-11-03", score: 2 }],
    });
  });
});
