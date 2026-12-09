import { backtest } from "../src/utils/simulate/backtest.ts";
import { PERSONAS } from "../src/utils/simulate/persona.ts";

const fmt = (n: number, digits = 2) => (Number.isFinite(n) ? n.toFixed(digits) : "n/a");
const pct = (n: number) => (Number.isFinite(n) ? `${Math.round(n * 100)}%` : "n/a");

console.log(
  "| Persona | n | MAE model | median AE | mean last 3 | median last 6 | profile only | likely cov. | possible cov. | window shown | ovulation cov. | fertile recall | likely precision | days shown |",
);
console.log("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
for (const persona of PERSONAS) {
  const r = backtest(persona);
  console.log(
    `| ${r.persona} | ${r.samples} | ${fmt(r.maeModel)} | ${fmt(r.medianAeModel, 1)} | ${fmt(r.maeMeanLast3)} | ${fmt(r.maeMedianLast6)} | ${fmt(r.maeProfileOnly)} | ${pct(r.coverageLikely)} | ${pct(r.coverageStartPossible)} | ${pct(r.shown)} | ${pct(r.ovulationCoverage)} | ${pct(r.fertileRecall)} | ${pct(r.likelyPrecision)} | ${fmt(r.daysShown, 1)} |`,
  );
}
