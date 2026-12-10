import { backtestAhead } from "../src/utils/simulate/backtest.ts";
import { PERSONAS } from "../src/utils/simulate/persona.ts";

const pct = (n: number) => `${Math.round(n * 100)}%`;

console.log(
  "| Person | Periods ahead | n | Error (days) | Likely range holds | Possible range holds | Likely range width | Possible range width |",
);
console.log("|---|---|---|---|---|---|---|---|");
for (const persona of PERSONAS.filter((p) => p.skipProbability === 0)) {
  for (const r of backtestAhead(persona)) {
    console.log(
      `| ${persona.name} | ${r.ahead} | ${r.samples} | ${r.mae.toFixed(1)} | ${pct(r.coverageLikely)} | ${pct(r.coveragePossible)} | ${r.likelyWidth.toFixed(1)} | ${r.possibleWidth.toFixed(1)} |`,
    );
  }
}
