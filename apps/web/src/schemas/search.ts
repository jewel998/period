import * as v from "valibot";

/**
 * The search parameters every tab accepts: the day being looked at and the sheet that is open. They are
 * in the address so the back button closes a sheet. Anything that does not fit is dropped, not thrown.
 */
export const searchSchema = v.object({
  date: v.fallback(v.optional(v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/))), undefined),
  sheet: v.fallback(v.optional(v.picklist(["log", "day", "mood"])), undefined),
});

export type AppSearch = v.InferOutput<typeof searchSchema>;
