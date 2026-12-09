import type { CyclePattern } from "@period/core/types/cycle-pattern";
import type { LocalDate } from "@period/core/types/local-date";

/** Where the learned history lives. The Firebase package implements this over Firestore. */
export interface PatternsPort {
  load(): Promise<CyclePattern | null>;
  save(pattern: CyclePattern): Promise<void>;
}

/** Today's civil date in the person's zone. Tests pass a fixed one. */
export interface ClockPort {
  today(): LocalDate;
}
