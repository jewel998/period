import * as v from "valibot";
import { describe, expect, it } from "vitest";

import { searchSchema } from "./search.ts";

describe("the search parameters", () => {
  it("accepts a date and the log sheet, or nothing", () => {
    expect(v.parse(searchSchema, { date: "2026-12-09", sheet: "log" })).toEqual({
      date: "2026-12-09",
      sheet: "log",
    });
    expect(v.parse(searchSchema, {})).toEqual({});
  });

  it("accepts the mood sheet, which the Home Screen shortcut opens", () => {
    expect(v.parse(searchSchema, { sheet: "mood" })).toEqual({ sheet: "mood" });
  });

  it("drops a value that does not fit, instead of throwing", () => {
    const parsed = v.parse(searchSchema, { date: "next tuesday", sheet: "evil" });
    expect(parsed.date).toBeUndefined();
    expect(parsed.sheet).toBeUndefined();
  });
});
