import type {
  BROW_KINDS,
  EXTRA_KINDS,
  EYE_KINDS,
  MOUTH_KINDS,
} from "../constants/expression-parts.ts";

export type EyeKind = (typeof EYE_KINDS)[number];
export type BrowKind = (typeof BROW_KINDS)[number];
export type MouthKind = (typeof MOUTH_KINDS)[number];
export type ExtraKind = (typeof EXTRA_KINDS)[number];

/** What a face shows: the eyes, brows and mouth, how strong the blush is, and small marks around it. */
export interface Expression {
  eyes: EyeKind;
  brows: BrowKind;
  mouth: MouthKind;
  /** Blush opacity, 0 to 1. */
  blush: number;
  extras: readonly ExtraKind[];
}
