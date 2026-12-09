import type { StartRecord } from "../../types/cycle-pattern.ts";
import type { LocalDate } from "../../types/local-date.ts";
import { addDays } from "../date/local-date.ts";

/** Small seeded generator (mulberry32) so every simulated person is reproducible. */
export function createRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random: () => number): number {
  const u = Math.max(random(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

export interface PersonaSpec {
  name: string;
  /** Median follicular length (days from a start to ovulation). */
  follicularMedian: number;
  /** Standard deviation of the follicular length. The generator is log-normal, so it is skewed. */
  follicularSd: number;
  lutealMean: number;
  lutealSd: number;
  /** Chance that a period goes unlogged, which merges two cycles into one interval. */
  skipProbability: number;
  periodMean: number;
}

export interface TrueCycle {
  start: LocalDate;
  /** Days from the start to ovulation. */
  follicular: number;
  luteal: number;
  length: number;
  /** Whether the person logged this start. */
  logged: boolean;
  periodDays: number;
}

/**
 * A reproducible sequence of true cycles for a person. The generator is deliberately *not* the
 * same family as the predictor's model: follicular lengths are log-normal (right-skewed), luteal
 * lengths are rounded normals, and logging skips are independent coin flips.
 */
export function simulateCycles(
  spec: PersonaSpec,
  count: number,
  seed: number,
  first: LocalDate = "2024-01-01",
): TrueCycle[] {
  const random = createRandom(seed);
  const cv = spec.follicularSd / spec.follicularMedian;
  const cycles: TrueCycle[] = [];
  let start = first;
  for (let i = 0; i < count; i += 1) {
    const follicular = Math.max(
      5,
      Math.round(spec.follicularMedian * Math.exp(cv * gaussian(random))),
    );
    const luteal = Math.min(
      18,
      Math.max(8, Math.round(spec.lutealMean + spec.lutealSd * gaussian(random))),
    );
    const length = follicular + luteal;
    const periodDays = Math.min(
      10,
      Math.max(2, Math.round(spec.periodMean + 0.8 * gaussian(random))),
    );
    const logged = i === 0 || random() >= spec.skipProbability;
    cycles.push({ start, follicular, luteal, length, logged, periodDays });
    start = addDays(start, length);
  }
  return cycles;
}

/** What the person's log would show: the starts she recorded. */
export function loggedStarts(cycles: readonly TrueCycle[], upTo: LocalDate): StartRecord[] {
  return cycles
    .filter((c) => c.logged && c.start <= upTo)
    .map((c) => ({ date: c.start, periodDays: c.periodDays }));
}

function persona(
  name: string,
  follicularMedian: number,
  follicularSd: number,
  lutealMean: number,
  lutealSd: number,
  skipProbability: number,
  periodMean: number,
): PersonaSpec {
  return {
    name,
    follicularMedian,
    follicularSd,
    lutealMean,
    lutealSd,
    skipProbability,
    periodMean,
  };
}

export const PERSONAS: PersonaSpec[] = [
  persona("very regular", 16, 1, 12, 1, 0, 5),
  persona("typical", 17, 2.5, 12.4, 1.5, 0, 5),
  persona("variable", 17, 4, 12, 2, 0, 5),
  persona("short cycle", 9, 1.5, 12, 1.2, 0, 4),
  persona("long cycle", 32, 4, 13, 1.5, 0, 6),
  persona("irregular", 24, 10, 12, 2.5, 0, 5),
  persona("typical, forgets 10%", 17, 2.5, 12.4, 1.5, 0.1, 5),
  persona("regular, forgets 20%", 16, 1.2, 12, 1, 0.2, 5),
];
