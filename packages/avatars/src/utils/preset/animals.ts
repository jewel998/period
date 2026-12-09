import type { MoodCategory } from "@period/core/types/profile";

import { BACKGROUND } from "../../constants/human-palette.ts";
import type { SvgNode } from "../../types/svg-node.ts";
import { darken, lighten } from "../human/color.ts";
import { circle, ellipse, group, path, rect, root } from "../svg/svg-builders.ts";
import { creatureEye } from "./eyes.ts";

const DARK = "#2a1d19";

const line = (d: string, color: string, width: number, opacity = 1): SvgNode =>
  path(d, {
    fill: "none",
    stroke: color,
    "stroke-width": width,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    opacity,
  });

/** The same shape reflected across the centre line, for the other side of a face. */
const flip = (nodes: readonly SvgNode[]): SvgNode =>
  group(nodes, { transform: "matrix(-1 0 0 1 100 0)" });

/** Both sides of a face from the right half. */
const pair = (nodes: readonly SvgNode[]): SvgNode[] => [group(nodes), flip(nodes)];

/** Small brows over the eyes. The mood tilts and lifts them, so the face reads even at a small size. */
function brows(mood: MoodCategory, x: number, y: number, color: string, width = 1.6): SvgNode[] {
  const tilt: Record<MoodCategory, readonly [inner: number, outer: number, lift: number]> = {
    happy: [0, -0.5, -1.2],
    calm: [0, 0, 0],
    energetic: [-0.6, -1, -2.6],
    low: [-2.2, 1, 0],
    irritable: [2.2, -0.8, 0.4],
  };
  const [inner, outer, lift] = tilt[mood];
  const right = line(
    `M${x - 3.6} ${y + inner + lift}Q${x} ${y + (inner + outer) / 2 + lift - 1.2} ${x + 3.8} ${y + outer + lift}`,
    color,
    width,
    0.85,
  );
  return pair([right]);
}

/** The mouth under the nose, by mood. `y` is the bottom of the nose. */
function mouth(mood: MoodCategory, y: number, tongue = "#e9798a"): SvgNode[] {
  const stem = line(`M50 ${y}L50 ${y + 2.6}`, DARK, 1.2);
  switch (mood) {
    case "happy":
      return [
        stem,
        line(
          `M42.5 ${y + 1.4}Q46.5 ${y + 7.6} 50 ${y + 2.6}Q53.5 ${y + 7.6} 57.5 ${y + 1.4}`,
          DARK,
          1.3,
        ),
      ];
    case "energetic":
      return [
        stem,
        path(`M43.5 ${y + 2.4}Q50 ${y + 13} 56.5 ${y + 2.4}Q50 ${y + 4.6} 43.5 ${y + 2.4}Z`, {
          fill: "#4a1f23",
        }),
        ellipse(50, y + 8.4, 3.4, 2, { fill: tongue }),
      ];
    case "low":
      return [
        stem,
        line(`M44 ${y + 6}Q47 ${y + 2.6} 50 ${y + 4}Q53 ${y + 2.6} 56 ${y + 6}`, DARK, 1.3),
      ];
    case "irritable":
      return [stem, line(`M44.5 ${y + 4.8}L50 ${y + 3.4}L55.5 ${y + 5}`, DARK, 1.3)];
    default:
      return [
        stem,
        line(
          `M45 ${y + 2.6}Q47.5 ${y + 5.2} 50 ${y + 3.2}Q52.5 ${y + 5.2} 55 ${y + 2.6}`,
          DARK,
          1.3,
        ),
      ];
  }
}

const cheeks = (mood: MoodCategory, y: number, color = "#ff9aa2"): SvgNode[] =>
  ([-1, 1] as const).map((side) =>
    ellipse(50 + side * 22, y, 5, 3.2, {
      fill: color,
      opacity: mood === "happy" || mood === "energetic" ? 0.5 : mood === "low" ? 0.12 : 0.25,
    }),
  );

interface Eyes {
  y: number;
  gap: number;
  rx: number;
  ry: number;
  iris: string;
  pupil?: string;
  lid: string;
  white?: string;
  slit?: boolean;
}

function eyePair(mood: MoodCategory, e: Eyes): SvgNode[] {
  return ([-1, 1] as const).flatMap((side) =>
    creatureEye({
      box: { x: 50 + side * e.gap, y: e.y, rx: e.rx, ry: e.ry, side },
      iris: e.iris,
      pupil: e.pupil ?? "#120c0a",
      lid: e.lid,
      lash: DARK,
      mood,
      slit: e.slit,
      white: e.white,
    }),
  );
}

type Species = (mood: MoodCategory) => SvgNode[];

const fox: Species = (mood) => {
  const fur = "#e8873a";
  const shade = darken(fur, 0.14);
  const cream = "#fff3e2";
  return [
    ...pair([
      path("M31 48L24 9L53 34Z", { fill: fur }),
      path("M33 43L27 17L46 33Z", { fill: "#3a2a24" }),
    ]),
    path(
      "M50 90C38 90 22 78 12 54C21 57 27 52 30 44C36 28 64 28 70 44C73 52 79 57 88 54C78 78 62 90 50 90Z",
      { fill: fur },
    ),
    ...pair([path("M50 90C38 90 24 80 21 64C30 69 40 62 50 62Z", { fill: cream })]),
    path("M50 28C44 30 40 34 39 40C44 36 47 35 50 36C53 35 56 36 61 40C60 34 56 30 50 28Z", {
      fill: shade,
      opacity: 0.35,
    }),
    ...cheeks(mood, 62, "#f58f6a"),
    ...eyePair(mood, { y: 50, gap: 13, rx: 5.2, ry: 6, iris: "#2b1d17", lid: fur }),
    ...brows(mood, 63, 41.5, shade),
    path("M45.5 62.5Q50 60.2 54.5 62.5Q53.5 67.4 50 68.2Q46.5 67.4 45.5 62.5Z", {
      fill: "#2a1d19",
    }),
    circle(48.6, 62.6, 1, { fill: "#ffffff", opacity: 0.55 }),
    ...mouth(mood, 68),
  ];
};

const owl: Species = (mood) => {
  const feather = "#8a6a4c";
  const disc = "#ecdcc0";
  return [
    ...pair([path("M26 42L22 8L48 28Z", { fill: darken(feather, 0.2) })]),
    ellipse(50, 56, 35, 34, { fill: feather }),
    // Chest feathers, drawn as rows of small scallops.
    ...[75, 82].flatMap((y, row) =>
      [32, 42, 52, 62].map((x) =>
        path(`M${x + (row % 2) * 5 - 5} ${y}q5 7 10 0`, {
          fill: "none",
          stroke: darken(feather, 0.22),
          "stroke-width": 1.2,
          "stroke-linecap": "round",
          opacity: 0.7,
        }),
      ),
    ),
    path("M50 28C30 26 18 44 22 62C26 76 40 82 50 80C60 82 74 76 78 62C82 44 70 26 50 28Z", {
      fill: lighten(feather, 0.12),
    }),
    ...([-1, 1] as const).map((side) => circle(50 + side * 15, 52, 16.5, { fill: disc })),
    ...([-1, 1] as const).map((side) =>
      circle(50 + side * 15, 52, 16.5, {
        fill: "none",
        stroke: darken(disc, 0.18),
        "stroke-width": 1,
      }),
    ),
    ...eyePair(mood, {
      y: 52,
      gap: 15,
      rx: 10,
      ry: 10.6,
      iris: "#e2a52b",
      pupil: "#1a110d",
      lid: disc,
      white: "#fffaf0",
    }),
    ...brows(mood, 65, 36, darken(feather, 0.3), 2.4),
    path("M45.5 58L54.5 58L50 69Z", { fill: "#e9a23b" }),
    path("M50 58L54.5 58L50 69Z", { fill: darken("#e9a23b", 0.12) }),
    ...(mood === "energetic" ? [path("M46.5 69Q50 75 53.5 69Z", { fill: "#e9a23b" })] : []),
    ...cheeks(mood, 66, "#e98a6a").map((c) => ({ ...c, attrs: { ...c.attrs, opacity: 0.18 } })),
  ];
};

const cat: Species = (mood) => {
  const fur = "#a79d94";
  const stripe = darken(fur, 0.32);
  const cream = "#f4eee6";
  return [
    ...pair([
      path("M25 50C18 30 20 14 22 8C33 12 43 21 49 33Z", { fill: fur }),
      path("M29 41C25 29 25 21 26 15C32 18 38 24 42 31Z", { fill: "#f2b5b5" }),
    ]),
    ellipse(50, 58, 36, 29, { fill: fur }),
    line("M50 30L50 40", stripe, 2.2, 0.8),
    line("M42 31L44 39", stripe, 2, 0.7),
    line("M58 31L56 39", stripe, 2, 0.7),
    ...pair([line("M14 54L22 55", stripe, 2, 0.5), line("M14 62L22 61", stripe, 2, 0.5)]),
    ellipse(41, 70, 11, 8.5, { fill: cream }),
    ellipse(59, 70, 11, 8.5, { fill: cream }),
    ...cheeks(mood, 62, "#f2a1a8"),
    ...eyePair(mood, {
      y: 52,
      gap: 14,
      rx: 6.4,
      ry: 7.2,
      iris: "#8bc06a",
      pupil: "#14100e",
      lid: fur,
      slit: true,
    }),
    ...brows(mood, 64, 42, stripe, 1.5),
    path("M46.6 63.6H53.4L50 67.2Z", { fill: "#e88b95" }),
    ...mouth(mood, 67.2),
    ...pair([
      line("M62 66L84 61", "#ffffff", 0.9, 0.85),
      line("M62 69L85 69", "#ffffff", 0.9, 0.85),
      line("M62 72L83 77", "#ffffff", 0.9, 0.85),
    ]),
  ];
};

const panda: Species = (mood) => {
  const white = "#f7f5f2";
  const black = "#2a2527";
  return [
    ...pair([circle(27, 31, 12, { fill: black })]),
    ellipse(50, 58, 36, 31, { fill: white }),
    ...pair([ellipse(35, 52, 9.5, 12, { fill: black, transform: "rotate(22 35 52)" })]),
    ...cheeks(mood, 66, "#f4a1a6"),
    ...eyePair(mood, {
      y: 51,
      gap: 15,
      rx: 4.2,
      ry: 4.8,
      iris: "#1d1819",
      pupil: "#0c0909",
      lid: black,
      white: "#ffffff",
    }),
    ...brows(mood, 65, 38, "#d7d2cc", 1.6),
    ellipse(50, 64, 5.4, 3.6, { fill: black }),
    ellipse(48.6, 63, 1.4, 0.8, { fill: "#ffffff", opacity: 0.5 }),
    ...mouth(mood, 67),
  ];
};

const otter: Species = (mood) => {
  const fur = "#8f6648";
  const tan = "#e8d2b6";
  return [
    ...pair([circle(26, 37, 6.4, { fill: fur }), circle(26, 37, 3.2, { fill: tan })]),
    ellipse(50, 58, 35, 30, { fill: fur }),
    path("M30 62C30 52 40 50 50 56C60 50 70 52 70 62C72 76 62 86 50 86C38 86 28 76 30 62Z", {
      fill: tan,
    }),
    ...cheeks(mood, 62, "#e8836a"),
    ...eyePair(mood, { y: 50, gap: 15, rx: 3.9, ry: 4.4, iris: "#1f1512", lid: fur }),
    ...brows(mood, 64, 42, darken(fur, 0.3), 1.5),
    ...pair([
      circle(41, 64, 0.9, { fill: darken(tan, 0.42) }),
      circle(43.6, 67, 0.9, { fill: darken(tan, 0.42) }),
    ]),
    path("M44.4 60.4Q50 57.4 55.6 60.4Q54 66.2 50 66.6Q46 66.2 44.4 60.4Z", { fill: "#2a1d19" }),
    circle(48.4, 60.2, 1, { fill: "#ffffff", opacity: 0.55 }),
    ...mouth(mood, 66.2),
    ...pair([
      line("M62 70L78 66", "#ffffff", 0.8, 0.75),
      line("M62 73L79 74", "#ffffff", 0.8, 0.75),
    ]),
  ];
};

const deer: Species = (mood) => {
  const fur = "#c78d52";
  const cream = "#f6e8d2";
  const antler = "#7a5538";
  return [
    ...pair([
      line("M40 38C37 28 33 18 30 8M36 25L26 21M32 15L39 11", antler, 3.4),
      path("M31 47C14 41 7 30 10 23C20 25 28 31 32 38Z", { fill: fur }),
      path("M29 43C19 39 14 33 15 28C20 29 26 33 29 37Z", { fill: "#efb3a8" }),
    ]),
    path("M50 90C38 90 25 80 23 62C21 44 30 28 50 28C70 28 79 44 77 62C75 80 62 90 50 90Z", {
      fill: fur,
    }),
    path("M50 90C42 90 34 84 33 74C33 66 40 62 50 62C60 62 67 66 67 74C66 84 58 90 50 90Z", {
      fill: cream,
    }),
    ...pair([
      circle(31, 52, 1.1, { fill: cream, opacity: 0.8 }),
      circle(34, 57, 0.9, { fill: cream, opacity: 0.8 }),
      circle(30, 59, 0.9, { fill: cream, opacity: 0.8 }),
    ]),
    ...cheeks(mood, 62, "#e8836a"),
    ...eyePair(mood, { y: 50, gap: 12.5, rx: 4.6, ry: 5.4, iris: "#2a1b14", lid: fur }),
    ...brows(mood, 62.5, 41, darken(fur, 0.3), 1.5),
    path("M45.4 69Q50 66.4 54.6 69Q53.4 74 50 74.4Q46.6 74 45.4 69Z", { fill: "#2a1d19" }),
    circle(48.4, 68.8, 0.9, { fill: "#ffffff", opacity: 0.55 }),
    ...mouth(mood, 74.4),
  ];
};

const SPECIES: Record<string, Species> = { fox, owl, cat, panda, otter, deer };
const FALLBACK: Species = (mood) => [
  ellipse(50, 58, 34, 30, { fill: "#c9b8a6" }),
  ...eyePair(mood, { y: 52, gap: 13, rx: 4, ry: 4.6, iris: "#2b1d17", lid: "#c9b8a6" }),
  ...mouth(mood, 64),
];

/** An animal portrait in a mood. An unknown name gets a plain face, never an error. */
export function renderAnimal(character: string, mood: MoodCategory): SvgNode {
  const draw = SPECIES[character] ?? FALLBACK;
  return root([rect(0, 0, 100, 100, { fill: BACKGROUND }), ...draw(mood)]);
}
