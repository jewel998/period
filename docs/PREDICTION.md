# Prediction: research, method and evidence

How the app predicts periods, ovulation and the fertile window, why it works that way, and how far
the numbers can be trusted. The code is in `packages/core/src/utils/cycle/`, the constants are in
`packages/core/src/constants/cycle-limits.ts`, and the orchestration is the Predictor Service
([LLD section 9 and 9a](LLD.md)).

**Predictions are estimates, not medical advice and not contraception.** The app never says a day is
safe.

## 1. What the research says, and what we did with it

| Finding                                                                                                                                                                                                                                                                                                                                                                                                                                            | Source                                                                                                                                                                                                                                | Used for                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 612,613 ovulatory cycles from 124,648 app users: mean cycle 29.3 days, follicular phase 16.9 days (95% range 10 to 30), luteal phase 12.4 days (95% range 7 to 17). Cycle length falls about 0.18 days per year of age from 25 to 45.                                                                                                                                                                                                              | [Bull et al. 2019, npj Digital Medicine](https://pmc.ncbi.nlm.nih.gov/articles/PMC6710244/)                                                                                                                                           | Default luteal phase **12, not 14**. Default cycle 28 (median), range 24 to 38. Follicular phase carries most of the variation, so most of the spread is given to it.           |
| Fertile window is six days: the five days before ovulation and ovulation day. It varies a lot between women and between cycles, even for regular cycles. Ovulation fell exactly 14 days before the next period in only about 10% of 28-day cycles.                                                                                                                                                                                                 | [Wilcox et al. 2000, BMJ](https://pmc.ncbi.nlm.nih.gov/articles/PMC27529/), and Wilcox et al. 1995, NEJM 333:517-521                                                                                                                  | Window is exactly **5 days before ovulation plus ovulation day**. No extra day after. Each day gets a probability, and a window too vague to be useful is hidden.               |
| Self-reported usual cycle length tracks the follicular phase length (R = 0.55).                                                                                                                                                                                                                                                                                                                                                                    | Wilcox et al. 2000 (as above)                                                                                                                                                                                                         | The person's own usual length is the prior, not a built-in 28.                                                                                                                  |
| Skipped tracking is the main data problem. Two cycles with a missed log look like one long cycle (27 + 35 appears as 62). The best model, from over 186,000 users and over 2 million cycles, modelled skipping explicitly, mixed an individual with a population prior, and updated as the current cycle went on. It beat neural-network and summary-statistic baselines. RMSE is distorted by outliers, so median absolute error is reported too. | [Li et al. 2022, JAMIA 29(1):3-11](https://pmc.ncbi.nlm.nih.gov/articles/PMC8714275/), [preprint](https://arxiv.org/abs/2102.12439)                                                                                                   | Missed-log handling (flag, exclude, ask), blend of profile and history, a forecast that is **conditioned on days already elapsed**, and median error reported next to the mean. |
| Normal cycle is 24 to 38 days, normal variation between shortest and longest is up to 7 to 9 days, normal bleeding up to 8 days.                                                                                                                                                                                                                                                                                                                   | [FIGO 2018 (Munro et al.), Int J Gynaecol Obstet 143(3):393-408](https://doi.org/10.1002/ijgo.12666)                                                                                                                                  | Regularity tiers, unknown-profile defaults (24 / 28 / 38 days, period 3 / 5 / 8).                                                                                               |
| Adults 21 to 35 days, teens 21 to 45 days, periods 2 to 7 days.                                                                                                                                                                                                                                                                                                                                                                                    | ACOG patient FAQs: [adults](https://www.acog.org/womens-health/faqs/amenorrhea-absence-of-periods) and [teens](https://www.acog.org/womens-health/faqs/heavy-and-abnormal-periods)                                                    | Allowed ranges for the profile. A teen's wider range is not called irregular by itself.                                                                                         |
| Variability is greatest in the years after the first period and again in perimenopause.                                                                                                                                                                                                                                                                                                                                                            | [NCBI Bookshelf NBK279054](https://www.ncbi.nlm.nih.gov/books/NBK279054/), [pooled cohorts PMC8495765](https://pmc.ncbi.nlm.nih.gov/articles/PMC8495765/), [app cohort PMC7381001](https://pmc.ncbi.nlm.nih.gov/articles/PMC7381001/) | Perimenopause mode widens spread by 1.5 and hides the fertile window. An age prior is planned (section 7).                                                                      |
| Clue treats a period over 10 days as an outlier and lets users exclude cycles (medical procedure, birth control change, pregnancy).                                                                                                                                                                                                                                                                                                                | Li et al. 2022 (as above)                                                                                                                                                                                                             | A long bleed is not counted as a length. Answering "this was a missed log" excludes that interval.                                                                              |

Re-checked against the sources on 8 December 2026: the Bull, Wilcox, FIGO and Li figures above match the
papers, and the ACOG ranges match its FAQ pages. Two corrections came out of that check: the 1995 NEJM page
numbers, and the baselines in Li 2022, which the paper describes as neural-network and summary-statistic
models. Quote a number from the paper, not from this table.

## 2. Method

Input: period starts (with period lengths), her stated cycle profile, her answers about odd
intervals, and today's date. Output: one `Forecast` object. The function is pure.

1. **Starts from logs.** Consecutive bleeding days (light, medium, heavy), bridging up to
   `bleedGapTolerance` days without bleeding, form a run. The first day is a start. Spotting does not
   start a period. "This is / is not a start" overrides win. An ongoing period has no length yet.
2. **Intervals.** Days between consecutive starts. Each interval is either used or left out, with a
   reason (section 3).
3. **Blend profile and history.** Her profile is a prior worth `n0` cycles (regular 4, varies 2, very
   irregular 1, unknown 0.5). The prior fades as her own cycles arrive, by a factor of 0.85 per cycle.
   History is her last 6 used intervals, recency-weighted (0.85 per cycle back). Centre is a weighted
   **median**, spread is `1.4826 × MAD`, with a floor of 1 day. Centre and variance are blended by
   weight. Median and MAD are used so one odd cycle cannot move them.
4. **Doubt about the estimate.** The spread is widened by `sqrt(1 + 3 / (n0 + n))`, which is large with
   little data and small with a lot.
5. **A skewed distribution for the next cycle length.** A two-piece normal on whole days, centred so
   its median is the estimate, with the upper side 15% wider than the lower (cycle lengths have a long
   right tail). 5% of the probability goes to a component three times wider, so one strange cycle is
   never a surprise to the model. This is a probability for each possible length from 10 to 180 days.
6. **Conditioning on today.** The next start has not happened yet, so every length shorter than the
   days elapsed is removed and the rest renormalised. The forecast moves later as a cycle runs long,
   without any special rule. If less than 5% of the probability remains and nothing was logged, the
   period was due and missed, which is step 11.
7. **Start dates.** Likely range = middle 50% of the probability, possible range = middle 90%. The
   cycle after next adds another independent cycle length, so ranges widen with distance. The forecast
   reaches about six months (183 days, and at least three periods, at most twelve): a period is forecast while its median
   start is inside the horizon. An irregular cycle is forecast three periods ahead and no more, because the backtest
   shows its ranges stop holding (section 7, "Six months ahead"). One part of the spread does **not** average out:
   the doubt about her usual length (step 4) is the same in every cycle, so it adds up with the number of cycles,
   `k` of it for `k` periods ahead, and not `sqrt(k)`. Variance for the `k`th period is `k·σ² + k²·δ²`, where `δ` is
   that doubt; the first period is unchanged, and for later ones the extra `k(k−1)·δ²` is added as a normal shift. The
   calendar draws three bands for the next period: the usual length from the median start
   (likely), the days the start could shift to in the middle 50% (possible), and the middle 90% drawn very
   lightly (less likely). The middle 50% alone holds the true start only about half the time (section 7), so the
   calendar draws the 90% range as well. A day is called a likely fertile day only when its own chance is 50% or
   more. No day is promoted to likely to make the window look more certain.
8. **Ovulation.** Ovulation is the next start minus the luteal phase. Counted from the last start it is
   the follicular length `F`. `F` is centred on `(cycle centre − luteal days)`, never earlier than
   2 days after the expected end of her period. Its spread is
   `sqrt(max(σ² − 1.5², 0.5 σ²) + d²)`, where `1.5` is the spread of the luteal phase within one person
   and `d` is doubt about her own average luteal length (1.5 if she has not set it, 1 if she has).
   This puts most of the uncertainty where Bull 2019 found it, in the follicular phase.
9. **Fertile window as a probability for each day.** A day is fertile when ovulation falls on it or
   in the following five days, so the probability is the sum of ovulation probability over those six
   days. Days at 50% or more are **likely**, 15% or more are **possible**. This is computed for every cycle
   in the horizon, and a window is left out when its best day is below 30% for this cycle and the next, or below
   50% for any later one: far out the chances are spread so thin that a window of only possible days would shade the
   calendar and say nothing.
10. **Period length.** The same blend with a prior of 2 cycles, shown as an expected length and a 90%
    range of 1 to 14 days.
11. **A period that was due and never logged.** When under 5% of the probability remains (the end of the
    "possible" range) and she logged nothing, the engine **assumes the period started on its median date** and
    counts the next cycle from there. This repeats at most twice. The forecast, the fertile window and the
    cycle day then follow the assumed start, and the app asks her: confirm it, give another date, or say it
    has not come yet. Rules that keep this honest:
    - **An assumed date is never an observation.** Cycle length, spread, regularity and period length are
      computed from **logged** starts only, so a guess cannot make her cycles look more regular than they
      are. The last logged start stays "the last logged period" in the forecast.
    - **Nothing is stored.** The assumption is recomputed each time. It is written to her log only when she
      confirms it, so it can never pollute the learned history.
    - **A real log replaces it.** When she logs a period, the interval is measured from her last _logged_
      start. If that interval is about twice her usual length, step 3 flags it as a probable missed log
      and asks, instead of counting a guess as data.
    - **"It has not come yet"** stores a note on that date. The assumption stops, and the period is shown as
      **late**, with a count of days and the fertile window hidden. Being late never implies pregnancy.
    - **Confidence drops one step** while the start is assumed, and the calendar draws assumed days differently
      from logged ones (LLD section 14).
    - After two assumed periods in a row she has been away too long to guess, so the app stops assuming
      and asks whether a period went unlogged.

## 3. Missed logs

An interval is compared with a reference: the median of her last 8 intervals together with her stated
usual length (counted at least twice, so one odd interval cannot define "normal").

| Ratio to reference                                        | Flag           | What happens                                                         |
| --------------------------------------------------------- | -------------- | -------------------------------------------------------------------- |
| Under 10 days or over 180 days                            | `out-of-range` | Left out                                                             |
| 1.6 or more, near a whole multiple of 2 to 4 (within 0.4) | `missed-log`   | Left out, and the app asks "Did you miss a period around this date?" |
| 1.6 or more, not near a multiple                          | `long-gap`     | Left out, the app asks                                               |
| Under 0.6 and under 21 days                               | `short`        | Left out, the app asks (probably spotting counted as a start)        |

Her answer is stored against the later start of the interval: **real** keeps it, **skipped** leaves
it out for good. An interval is **never divided** into guessed shorter cycles, because that would turn
a guess into data.

## 4. Regularity, confidence and when the fertile window is hidden

| Spread σ (days) | Tier        | About the same as                                     |
| --------------- | ----------- | ----------------------------------------------------- |
| 2.1 or less     | `regular`   | Shortest to longest within about 7 days (FIGO)        |
| 2.1 to 4        | `variable`  | Up to about 13 days. Window shown, wider, with a note |
| Over 4          | `irregular` | Fertile window hidden. Start ranges only              |

(Range is about 3.3 σ. All limits are multiplied by 1.5 in perimenopause mode.)

| Confidence | Needs                             |
| ---------- | --------------------------------- |
| high       | 6 used cycles and `regular`       |
| medium     | 3 used cycles and not `irregular` |
| low        | otherwise                         |

The fertile window is hidden, with the reason shown, when any of these hold: mode is not `normal`; tier
is `irregular`; fewer than 2 used cycles and she has not said her cycles are `regular` or `varies`;
the period is late; or the best day is under 30% likely (too vague to be useful).

## 5. Modes

| Mode                     | Behaviour                                                                    |
| ------------------------ | ---------------------------------------------------------------------------- |
| `normal`                 | Everything above                                                             |
| `pregnant`               | No predictions                                                               |
| `hormonal-contraception` | Predicts the withdrawal bleed. No ovulation, no fertile window               |
| `perimenopause`          | Spread and tier limits ×1.5. No fertile window. Variable cycles not alarming |

## 6. Where the data lives

Only about 120 days of raw day data are cached on the device (60 days either side of today). The
history prediction needs is small, so it is kept as a derived document `users/{uid}/patterns/cycle-history`:
period starts with lengths (at most 36, about 3 years) and her answers about odd intervals. The
Predictor Service merges the two: starts older than the window come from the stored pattern, starts
inside the window are recomputed from the cached days, so a correction to a recent day takes effect and
older history survives. An online rebuild can read every month and replace the stored starts.

## 7. Evaluation

`pnpm --filter @period/core backtest` and `backtest.test.ts` walk through simulated people. On the
second day of each cycle the engine sees only what she had logged and predicts the next start and the
fertile window, which are then scored against the truth. The generator is **not** the model's own
family: follicular lengths are log-normal, luteal lengths are rounded normals, and logging gaps are
independent coin flips. 40 simulated people per row, 24 cycles each, the engine knowing nothing about
them except its defaults.

| Persona              | n   | Mean error | Median error | Mean of last 3 | Median of last 6 | Profile only | Likely range holds | Possible range holds | Window shown | Ovulation inside | True fertile days highlighted | Likely days truly fertile | Days highlighted |
| -------------------- | --- | ---------- | ------------ | -------------- | ---------------- | ------------ | ------------------ | -------------------- | ------------ | ---------------- | ----------------------------- | ------------------------- | ---------------- |
| very regular         | 800 | 1.39       | 1.0          | 1.43           | 1.35             | 1.18         | 66%                | 96%                  | 100%         | 99%              | 99%                           | 83%                       | 10.4             |
| typical              | 800 | 2.84       | 2.0          | 2.87           | 2.76             | 2.69         | 53%                | 84%                  | 78%          | 86%              | 88%                           | 61%                       | 11.5             |
| variable             | 800 | 4.41       | 4.0          | 4.46           | 4.26             | 3.89         | 49%                | 81%                  | 57%          | 71%              | 75%                           | 45%                       | 12.4             |
| short cycle          | 800 | 1.91       | 2.0          | 1.93           | 1.86             | 6.88         | 61%                | 91%                  | 96%          | 96%              | 96%                           | 75%                       | 11.1             |
| long cycle           | 800 | 4.13       | 3.0          | 4.24           | 4.06             | 17.22        | 49%                | 80%                  | 57%          | 69%              | 73%                           | 46%                       | 11.6             |
| irregular            | 800 | 10.33      | 8.0          | 10.82          | 10.24            | 11.57        | 39%                | 70%                  | 29%          | 38%              | 46%                           | 20%                       | 13.8             |
| typical, forgets 10% | 645 | 3.01       | 2.0          | 5.65           | 3.65             | 2.71         | 53%                | 83%                  | 77%          | 84%              | 87%                           | 59%                       | 11.4             |
| regular, forgets 20% | 510 | 1.89       | 1.0          | 7.88           | 4.36             | 1.28         | 65%                | 92%                  | 95%          | 98%              | 98%                           | 79%                       | 10.5             |

Errors are in days. "Likely range holds" should be near 50% and "possible range holds" near 90%.

What the numbers say, plainly:

- **For people near the population average with no missed logs, the engine is no more accurate than a
  mean of the last three cycles or the defaults.** Its value there is honest ranges, not a better
  point guess. ("Profile only" does well in the first rows because those simulated people happen to
  average about 28 to 29 days, the same as the default, which a real person will not.)
- **It is far better with short or long cycles** (error 1.9 and 4.1 days, against 6.9 and 17.2 for a
  fixed 28) and **when periods go unlogged** (error 3.0 days against 5.7 for the mean of the last three).
- **Ranges are somewhat too narrow for variable and long cycles.** The 90% range holds 80 to 81% of the
  time there, and 84% for a typical person. I widened the spread by the doubt factor in step 4 until a
  typical person reached about 84 to 90% and stopped there, rather than tuning to my own generator.
- **The fertile window follows regularity.** It is shown for 78% of typical cycles, 57% of variable
  ones and 29% of irregular ones, and when shown it contains the true ovulation day 86%, 71% and 38% of
  the time. The "likely" label is right 61% of the time for a typical person. **That is not high
  enough to use the app to avoid pregnancy**, which is why the app never claims a safe day.

### Six months ahead

`pnpm --filter @period/core exec node scripts/backtest-ahead.ts` scores the same simulated people for each of the next
six periods. The middle 90% should hold the true start about nine times in ten at every distance, and it does for regular
and typical people, which is what the shared-doubt term in step 7 is for. **Without it**, the 90% range held the true
start 77% of the time for a typical person six periods ahead and 72% for a variable one. With it, 89% and 84%.

| Person       | Periods ahead | n   | Error (days) | Likely range holds | Possible range holds | Likely width | Possible width |
| ------------ | ------------- | --- | ------------ | ------------------ | -------------------- | ------------ | -------------- |
| very regular | 1             | 840 | 1.4          | 66%                | 96%                  | 2.5          | 7.2            |
| very regular | 3             | 840 | 2.9          | 70%                | 97%                  | 6.5          | 16.1           |
| very regular | 6             | 838 | 5.0          | 66%                | 97%                  | 11.6         | 28.5           |
| typical      | 1             | 840 | 2.8          | 54%                | 84%                  | 4.5          | 11.7           |
| typical      | 3             | 840 | 5.8          | 53%                | 85%                  | 10.4         | 26.4           |
| typical      | 6             | 517 | 8.6          | 52%                | 86%                  | 14.4         | 35.7           |
| variable     | 1             | 840 | 4.4          | 49%                | 81%                  | 6.5          | 16.4           |
| variable     | 3             | 840 | 9.0          | 47%                | 82%                  | 14.8         | 36.8           |
| variable     | 6             | 380 | 13.5         | 36%                | 75%                  | 15.8         | 39.0           |
| short cycle  | 1             | 840 | 1.9          | 62%                | 91%                  | 3.5          | 8.6            |
| short cycle  | 3             | 840 | 4.0          | 59%                | 92%                  | 7.6          | 19.6           |
| short cycle  | 6             | 806 | 7.0          | 56%                | 91%                  | 13.1         | 32.4           |

Plainly:

- **Six months out the answer is a range, not a date.** For a typical person the middle half of the chances spans 14 days
  by the sixth period and the middle 90% spans 36. The error of the median start is 8.6 days. This is why the calendar draws only the
  next periods, and a "Coming up" list gives every period with both ranges.
- **The calendar draws a later period only while its ranges are narrow enough** (`CALENDAR_*_MAX_SPAN_DAYS` in
  `cycle-limits.ts`, defaults chosen from the widths above): the best-guess run needs a middle half of 6 days or less, the
  shifted days 8 or less, the widest range 16 or less. A very regular cycle keeps its bands for two or three
  periods, a typical one draws the next period in full and the shifted days of the second, and a variable one draws
  the next period only.
- **For variable people the 90% range holds 69 to 75% of the time at 4 to 6 periods.** This is the same shortfall as
  for their next period (81%), made a little larger by distance, and it is not fixed. Irregular cycles are cut off at
  three periods for this reason. The people left in the later rows of the table are those the engine did not call irregular
  at that moment, so those rows describe a better-behaved group than the first ones.
- **Fertile windows beyond the next cycle** appear only when a day reaches 50% (`FERTILE_MIN_PEAK_LATER`). The backtest
  above does not score them.
- **Shared views and the calendar file** stay at three periods and two fertile windows (`SHARED_FORECAST_CYCLES`,
  `SHARED_FERTILE_WINDOWS`, and the file's three periods): the security rules cap a shared view at three cycles, and a
  calendar app shows one exact date, which only the nearer periods can fairly claim.

## 8. What this does not prove

- **The backtest does not exercise assumed periods.** It scores each forecast on the second day of a cycle, when nothing
  is overdue, so the numbers above are unchanged by the assumed-period rule. That rule is covered by unit tests
  (`assumed-start.test.ts`) and has no accuracy figure. How often an assumed period is wrong needs real data.

- **The backtest uses simulated people.** It checks that the code does what it says and holds up under
  skips and skew. It cannot show that real cycles behave like the simulation. Real validation needs
  real, consented, anonymised data, and this is not a clinical validation.
- Constants marked "default" in `cycle-limits.ts` (the blend weights, decay, skew, tail, tier cut-offs,
  probability labels) are my choices. Bull 2019, Wilcox 2000, Li 2022 and FIGO 2018 support the
  direction, not the exact numbers.
- **Who the studies measured.** Bull 2019 is users of one fertility-awareness app (Natural Cycles) who took
  temperature and used LH tests, and it counts only cycles with a detected ovulation. Wilcox 2000 is 221
  healthy North Carolina women planning a pregnancy, mostly white, 25 to 35, college educated. Li 2022 is
  Clue users, median age 25. None of these is a general population, and none includes cycles without ovulation,
  which are common in the years after the first period and in perimenopause.
- **The fertile window is wider in the evidence than any single range we draw.** Wilcox found at least
  a 10% chance of being in the fertile window on every day from day 6 to 21 even for regular cycles, and a
  1 to 6% chance on the day the next period was expected. The per-day probabilities and the hide rules in
  section 4 exist for this reason. They do not make any day safe.
- **An assumed period can be wrong.** A real delay (stress, illness, a change of routine) looks the same as
  a forgotten log. The rule trades that risk for a forecast that keeps working when she is away, and the
  question to her is immediate. It is a design choice, not a finding from the research.
- Within-person luteal spread (1.5 days) is an assumption. Published figures are population spreads.
- The follicular and luteal phases are treated as independent. They are not exactly.

## 9. Planned, not built

- **Age prior.** With a stored birthday, widen the prior for teens (ACOG 21 to 45 days) and shorten the
  centre by about 0.18 days per year of age over 25.
- **Evidence for ovulation.** A positive LH test or a sustained temperature rise would narrow the
  ovulation distribution sharply. The logs already hold temperature.
- **Retrospective ovulation.** Once the next period starts, ovulation can be estimated as that start
  minus her luteal length, and her own luteal length can be learned from logged temperature shifts.
- **Joint conditioning** of the fertile window on a long current cycle, instead of hiding it when late.
- **Real-data check** with volunteers, if you decide to collect any.
