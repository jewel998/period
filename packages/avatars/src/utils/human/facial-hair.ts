import type { HumanTraits } from "@period/core/types/profile";

import type { SvgNode } from "../../types/svg-node.ts";
import { path } from "../svg/svg-builders.ts";

type FacialHair = HumanTraits["facialHair"];

/**
 * The jaw: the head's own outline from the right cheek round the chin to the left cheek, so a beard or
 * stubble sits exactly on the face. The inner edge runs under the cheeks and drops round the mouth, so
 * the mouth and the skin above it stay clear.
 */
const JAW =
  "M105.2 75.8C101.9 85.6 95.8 92.5 88 97C80 102 70 104 60 104C50 104 40 102 32 97C24.2 92.5 18.1 85.6 14.8 75.8C22 81 32 84.5 44 86C47 86.4 48 87 48 89C48 98.5 72 98.5 72 89C72 87 73 86.4 76 86C88 84.5 98 81 105.2 75.8Z";
const GOATEE =
  "M50 93.5C53 97 57 97.5 60 97.5C63 97.5 67 97 70 93.5C71 98 68 102.6 60 102.8C52 102.6 49 98 50 93.5Z";
const MUSTACHE =
  "M46 84.5C49 80 56 80.5 60 83C64 80.5 71 80 74 84.5C70 87 64 85.5 60 86C56 85.5 50 87 46 84.5Z";

/** Drawn on the face, under the eyes, blush and mouth. */
export function facialHairBehind(kind: FacialHair, color: string): SvgNode[] {
  switch (kind) {
    case "stubble":
      return [path(JAW, { fill: color, opacity: 0.3 })];
    case "goatee":
      return [path(GOATEE, { fill: color })];
    case "beard":
      return [path(JAW, { fill: color })];
    case "none":
    case "mustache":
      return [];
  }
}

/** Drawn over the top of the mouth. */
export function facialHairOver(kind: FacialHair, color: string): SvgNode[] {
  return kind === "mustache" ? [path(MUSTACHE, { fill: color })] : [];
}
