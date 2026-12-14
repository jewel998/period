import type { HumanTraits } from "@period/core/types/profile";

import type { SvgNode } from "../../types/svg-node.ts";
import { circle, ellipse, path, rect } from "../svg/svg-builders.ts";
import { darken, lighten } from "./color.ts";

export interface HairLayers {
  /** Behind the head and ears. */
  back: SvgNode[];
  /** Over the forehead. */
  front: SvgNode[];
}

type Style = HumanTraits["hair"];

/** The fringe and the cap over the head, scalloped at the front. */
const FRINGE =
  "M13 66C9 34 32 15 60 15C88 15 111 34 107 66C105 54 100 46 94 42C90 49 82 52 76 46C71 52 64 52 59 46C53 52 45 52 40 46C35 51 27 51 23 42C17 48 14 56 13 66Z";
/** A short cap with the fringe swept to one side. */
const SWEPT =
  "M13 62C9 32 32 14 62 14C92 14 112 32 107 62C105 52 100 44 94 38C80 47 58 48 38 46C28 48 20 54 13 62Z";
const PARTED =
  "M13 66C9 34 32 15 60 15C88 15 111 34 107 66C104 54 98 46 92 40C86 50 72 52 62 46L58 46C48 52 34 50 28 40C22 46 16 54 13 66Z";
const CURLY_CAP =
  "M12 60C10 36 30 20 60 20C90 20 110 36 108 60C108 52 104 46 98 44C96 50 88 52 84 48C80 54 72 54 68 48C64 54 56 54 52 48C48 54 40 54 36 48C32 52 24 50 22 44C16 46 12 52 12 60Z";
const PUFF_CAP =
  "M12 60C10 36 30 20 60 20C90 20 110 36 108 60C100 50 90 44 84 42C76 48 64 44 60 40C54 46 42 48 36 42C28 46 20 52 12 60Z";
const BUZZ_CAP =
  "M14 60C12 34 34 20 60 20C86 20 108 34 106 60C104 50 100 44 94 40C84 43 74 38 60 40C46 38 36 43 26 40C20 44 16 50 14 60Z";

const BOB_BACK =
  "M10 66C6 30 32 12 60 12C88 12 114 30 110 66C112 84 112 96 106 104C96 108 90 102 88 96L32 96C30 102 24 108 14 104C8 96 8 84 10 66Z";
const LONG_BACK =
  "M10 64C6 28 32 12 60 12C88 12 114 28 110 64L114 112C104 116 94 112 90 106L90 96L30 96L30 106C26 112 16 116 6 112Z";
const PONYTAIL_BACK = "M90 36C112 34 119 56 115 78C113 90 107 99 100 97C104 85 105 68 90 52Z";
/** The scarf is one piece: an outer shape with the face left open, so it wraps the head and chin. */
const SCARF =
  "M6 70C2 28 30 6 60 6C90 6 118 28 114 70C114 92 106 106 92 113C80 118 70 119 60 119C50 119 40 118 28 113C14 106 6 92 6 70ZM60 38C84 38 100 48 100 62C100 78 94 90 84 95C77 99 68 100 60 100C52 100 43 99 36 95C26 90 20 78 20 62C20 48 36 38 60 38Z";
const SCARF_FOLD = "M30 106C44 113 76 113 90 106";

/** A flat top with a straight hairline, cut close at the sides. */
const CREW_CAP =
  "M14 62C10 30 28 14 46 14C54 12 66 12 74 14C92 14 110 30 106 62C104 52 100 44 96 38C84 41 72 38 60 38C48 38 36 41 24 38C20 44 16 52 14 62Z";
/** Height swept up and back from the front. */
const QUIFF_CAP =
  "M13 62C8 36 24 18 44 14C50 4 76 0 94 10C108 18 112 40 107 62C105 52 100 44 94 40C82 42 72 36 58 38C46 40 38 44 30 40C22 44 16 52 13 62Z";
/** Short at the left of the parting, swept across the forehead from the right. */
const SIDEPART_CAP =
  "M13 62C9 32 32 14 62 14C92 14 112 32 107 62C106 56 103 50 98 46C88 52 68 50 52 38C48 42 40 42 30 40C22 44 16 52 13 62Z";
const SIDEPART_LINE = "M52 38C50 30 48 24 44 16";
/** Cut close at the nape and ears, long on top and swept across the forehead. */
const PIXIE_CAP =
  "M13 80C7 42 30 14 60 14C90 14 113 42 107 80C106 72 104 66 100 62C100 54 98 48 94 44C80 50 60 54 38 52C32 52 26 54 22 60C18 64 15 72 13 80Z";
/** A blunt fringe cut straight across. */
const BANGS_CAP =
  "M13 66C9 34 32 15 60 15C88 15 111 34 107 66C106 60 104 55 100 52C80 56 40 56 20 52C16 55 14 60 13 66Z";
/** Reaches the shoulders and flicks out at the ends. */
const LOB_BACK =
  "M10 66C6 30 32 12 60 12C88 12 114 30 110 66C113 82 114 96 112 106C106 110 98 108 90 100L30 100C22 108 14 110 8 106C6 96 7 82 10 66Z";
/** Layers cut short and choppy, ending in points. */
const SHAG_BACK =
  "M10 66C6 30 32 12 60 12C88 12 114 30 110 66C113 80 114 92 112 100C108 98 106 102 106 106C102 100 98 100 96 104C92 98 88 98 86 96L34 96C32 98 28 98 24 104C22 100 18 100 14 106C14 102 12 98 8 100C6 92 7 80 10 66Z";
const SHAG_CAP =
  "M13 66C9 34 32 15 60 15C88 15 111 34 107 66C106 58 102 50 98 46C96 52 92 54 88 52C86 48 82 44 78 44C76 50 72 54 68 52C66 48 62 46 60 46C58 46 54 48 52 52C48 54 44 50 42 44C38 44 34 48 32 52C28 54 24 52 22 46C18 50 14 58 13 66Z";
/** Parted in the middle, falling to each side of the face. */
const CURTAIN_LEFT =
  "M60 15C32 15 9 34 13 66C14 76 16 84 16 92C22 78 30 62 42 48C52 38 58 28 60 15Z";
const CURTAIN_RIGHT =
  "M60 15C88 15 111 34 107 66C106 76 104 84 104 92C98 78 90 62 78 48C68 38 62 28 60 15Z";
const TOPKNOT_CAP =
  "M14 62C12 34 34 20 60 20C86 20 108 34 106 62C104 52 100 44 96 40C84 43 74 38 60 40C46 38 36 43 24 40C20 44 16 50 14 62Z";
const PIGTAIL_LEFT =
  "M26 38C10 40 2 62 5 86C6 98 12 106 19 102C23 94 20 82 24 68C27 58 30 48 32 42Z";
const PIGTAIL_RIGHT =
  "M94 38C110 40 118 62 115 86C114 98 108 106 101 102C97 94 100 82 96 68C93 58 90 48 88 42Z";

type Circle = readonly [x: number, y: number, r: number];
const PUFF_RING: readonly Circle[] = [
  [30, 34, 20],
  [60, 24, 22],
  [90, 34, 20],
  [17, 58, 14],
  [103, 58, 14],
  [44, 21, 16],
  [76, 21, 16],
];
const CURL_RING: readonly Circle[] = [
  [24, 42, 14],
  [38, 28, 14],
  [60, 22, 14],
  [82, 28, 14],
  [96, 42, 14],
  [14, 60, 11],
  [106, 60, 11],
  [16, 80, 8],
  [104, 80, 8],
];

/** Tight curls that sit close to the head, with a row over the forehead. */
const COIL_RING: readonly Circle[] = [
  [60, 24, 11],
  [42, 27, 11],
  [78, 27, 11],
  [26, 37, 11],
  [94, 37, 11],
  [17, 51, 10],
  [103, 51, 10],
  [13, 65, 8],
  [107, 65, 8],
];

interface Paint {
  fill: string;
  back: string;
  line: string;
  shine: string;
}

const outlined = (d: string, fill: string, line: string): SvgNode =>
  path(d, { fill, stroke: line, "stroke-width": 1.6, "stroke-linejoin": "round" });

/** Overlapping circles drawn as one shape: every outline first, then every fill over the seams. */
function blob(circles: readonly Circle[], fill: string, line: string): SvgNode[] {
  return [
    ...circles.map(([x, y, r]) => circle(x, y, r, { fill, stroke: line, "stroke-width": 1.6 })),
    ...circles.map(([x, y, r]) => circle(x, y, r - 0.8, { fill })),
  ];
}

/** Flat oval highlights, the way the reference hair is drawn. */
function shine(color: string): SvgNode[] {
  const fill = color;
  const o = { fill, opacity: 0.85 };
  return [
    ellipse(38, 29, 8, 3.4, { ...o, transform: "rotate(-26 38 29)" }),
    ellipse(55, 23.6, 4, 2.2, { ...o, transform: "rotate(-8 55 23.6)" }),
    ellipse(82, 28, 5.6, 2.8, { ...o, transform: "rotate(22 82 28)" }),
    circle(68, 25, 1.6, o),
  ];
}

const loc = (x: number, y: number, h: number, p: Paint): SvgNode =>
  rect(x, y, 9, h, { rx: 4.5, fill: p.back, stroke: p.line, "stroke-width": 1.6 });

function braid(x: number, p: Paint): SvgNode[] {
  return [66, 76, 86, 96, 106].map((y, i) =>
    ellipse(x + (i % 2 === 0 ? 0 : 1.5), y, 6, 6.6, {
      fill: p.back,
      stroke: p.line,
      "stroke-width": 1.6,
    }),
  );
}

function layers(style: Style, p: Paint): HairLayers {
  const cap = (d: string): SvgNode[] => [outlined(d, p.fill, p.line), ...shine(p.shine)];
  switch (style) {
    case "bald":
      return { back: [], front: [] };
    case "buzz":
      return { back: [], front: [outlined(BUZZ_CAP, p.fill, p.line)] };
    case "short":
      return { back: [], front: cap(SWEPT) };
    case "bob":
      return { back: [outlined(BOB_BACK, p.back, p.line)], front: cap(FRINGE) };
    case "long":
      return { back: [outlined(LONG_BACK, p.back, p.line)], front: cap(PARTED) };
    case "curly":
      return { back: blob(CURL_RING, p.back, p.line), front: cap(CURLY_CAP) };
    case "puff":
      return {
        back: blob(PUFF_RING, p.back, p.line),
        front: [
          outlined(PUFF_CAP, p.fill, p.line),
          ellipse(44, 34, 6, 2.6, { fill: p.shine, opacity: 0.8, transform: "rotate(-16 44 34)" }),
          circle(62, 31, 1.6, { fill: p.shine, opacity: 0.8 }),
        ],
      };
    case "buns":
      return {
        back: blob(
          [
            [26, 20, 13],
            [94, 20, 13],
          ],
          p.back,
          p.line,
        ),
        front: cap(FRINGE),
      };
    case "ponytail":
      return { back: [outlined(PONYTAIL_BACK, p.back, p.line)], front: cap(SWEPT) };
    case "braids":
      return { back: [...braid(11, p), ...braid(109, p)], front: cap(FRINGE) };
    case "locs":
      return {
        back: [
          loc(4, 46, 62, p),
          loc(15, 54, 58, p),
          loc(26, 62, 44, p),
          loc(107, 46, 62, p),
          loc(96, 54, 58, p),
          loc(85, 62, 44, p),
        ],
        front: cap(SWEPT),
      };
    case "crew":
      return { back: [], front: cap(CREW_CAP) };
    case "quiff":
      return { back: [], front: cap(QUIFF_CAP) };
    case "sidepart":
      return {
        back: [],
        front: [
          ...cap(SIDEPART_CAP),
          path(SIDEPART_LINE, {
            fill: "none",
            stroke: p.line,
            "stroke-width": 1.6,
            "stroke-linecap": "round",
          }),
        ],
      };
    case "pixie":
      return { back: [], front: cap(PIXIE_CAP) };
    case "shortcurls":
      return {
        back: blob(COIL_RING, p.back, p.line),
        front: [
          outlined(CURLY_CAP, p.fill, p.line),
          circle(44, 32, 1.8, { fill: p.shine, opacity: 0.8 }),
          circle(66, 30, 1.8, { fill: p.shine, opacity: 0.8 }),
          circle(84, 34, 1.8, { fill: p.shine, opacity: 0.8 }),
        ],
      };
    case "bobfringe":
      return { back: [outlined(BOB_BACK, p.back, p.line)], front: cap(BANGS_CAP) };
    case "lob":
      return {
        back: [outlined(LOB_BACK, p.back, p.line)],
        front: cap(SWEPT),
      };
    case "shag":
      return { back: [outlined(SHAG_BACK, p.back, p.line)], front: cap(SHAG_CAP) };
    case "curtain":
      return {
        back: [outlined(LONG_BACK, p.back, p.line)],
        front: [
          outlined(CURTAIN_LEFT, p.fill, p.line),
          outlined(CURTAIN_RIGHT, p.fill, p.line),
          ...shine(p.shine),
        ],
      };
    case "topknot":
      return {
        back: blob([[60, 16, 13]], p.back, p.line),
        front: cap(TOPKNOT_CAP),
      };
    case "pigtails":
      return {
        back: [outlined(PIGTAIL_LEFT, p.back, p.line), outlined(PIGTAIL_RIGHT, p.back, p.line)],
        front: [
          ...cap(PARTED),
          ...[28, 92].map((x) =>
            ellipse(x, 41, 5.5, 3.6, {
              fill: p.shine,
              stroke: p.line,
              "stroke-width": 1.4,
              transform: `rotate(${x < 60 ? -35 : 35} ${x} 41)`,
            }),
          ),
        ],
      };
    case "headscarf":
      return {
        back: [],
        front: [
          path(SCARF, {
            fill: p.fill,
            stroke: p.line,
            "stroke-width": 1.6,
            "stroke-linejoin": "round",
            "fill-rule": "evenodd",
          }),
          path(SCARF_FOLD, {
            fill: "none",
            stroke: p.shine,
            "stroke-width": 2,
            "stroke-linecap": "round",
            opacity: 0.7,
          }),
          ellipse(42, 20, 9, 3.2, { fill: p.shine, opacity: 0.7, transform: "rotate(-18 42 20)" }),
        ],
      };
  }
}

/** The hair, in two layers: behind the head and over the forehead. The headscarf takes the hair colour. */
export function hairLayers(style: Style, color: string): HairLayers {
  const scarf = style === "headscarf";
  return layers(style, {
    fill: color,
    back: darken(color, 0.14),
    line: darken(color, scarf ? 0.4 : 0.5),
    shine: lighten(color, scarf ? 0.45 : 0.5),
  });
}
