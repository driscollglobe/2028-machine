# The 2028 Machine: v2 plan

Repo: github.com/driscollglobe/2028-machine. Local clone: ~/Desktop/2028. Live: driscollglobe.github.io/2028-machine.

v2 replaces the voter-behavior layer: pools, preset heirs, lane crowding and the field leak. The engine, market pipeline, calendar, delegates, convention, history and nightly workflow stay. v2 is built beside v1 and replaces it only when Kevin says go.

The goal: simpler to explain, harder to manipulate and able to surprise Kevin. Every mechanism needs a defensible purpose. If the ablation shows a mechanism adds nothing, it goes.

One phase per PR, in order.

## Status and decisions (2026-12-09)

* Phase 0: done on branch v1-stale-copy. Wording approved by Kevin.
* Phase 1: done on branch ablation. Results in ablation/REPORT.md.
* 2020 backtest leak (pAoc 100 fired AOC_IN_MULT; pHarris 0 fired Pete's x1.15): fixed on branch backtest-aoc-leak.
* Phase 3 spec: written in docs/SPEC.md on branch v2-spec. Waiting for Kevin's approval.
* Kevin's v2 decisions after the ablation: drop preset heirs, pools, lane crowding and the momentum multiplier. Base ratings and the theme table become an optional "Kevin's read" layer, off by default. No style axis in this version.

## Ground rules

* One PR per phase. Branch name is the phase slug. Kevin merges. No session merges a PR.
* One Claude session in this repo at a time.
* Do not modify the live engine. v1 (index.html) stays live and unchanged except for Phase 0. v2 lives at /v2/ until Phase 8.
* The nightly workflow (update-markets.yml) must stay green after every phase.
* Every PR description prints the default top ten before and after, from a fresh 50,000 run, with Monte Carlo standard errors.
* Where a phase says "Kevin decides," stop and ask him before building that part.
* Never invent Kevin's subjective scores. Build the file and the rubric, leave the scores blank and ask him.
* Nothing posts anywhere public without Kevin typing the word go in the session.
* Reader-facing copy: no ISO dates, no parameter names, no build notes. No em dashes or en dashes. No monospace uppercase labels. One serif and one sans.
* Reader-facing copy and model structure must not borrow Nate Silver's framing. Do not use "fighter," "uniter," "resistance libs," "abundance libs," "left populists," "zigzag" or "lanes."

## Phase 0: stale lines on v1 (slug: v1-stale-copy)

* Replace "priors reviewed through September 2026" with copy that reflects the November rebuild and AOC's exit. Kevin approves the wording.
* Update the Trump approval control note so it reads from approval.json instead of naming the Sept. 10 average.
* Check every `data-reviewed` note for claims AOC's exit made false.

Done when no reader-facing line on v1 contradicts the current field.

## Phase 1: ablation study (slug: ablation)

Use scripts/simcore.js. Add switches to SIMRULES so each mechanism can be turned off without editing logic. Every version uses the same random seeds (common random numbers). Run 50,000 sims per version at today's defaults. Report Monte Carlo standard errors so real effects can be told apart from noise.

| Version | What changes |
| --- | --- |
| A | Markets alone: today's market prices, no simulation |
| B | Full v1 as live today |
| C | No pools: transfers go to the whole field by strength, pool2Weight 0, crowding 0 |
| D | No preset heirs: AOC_POOL, AOC_HEIRS, AOC_IN_MULT, every heirIfOut and the lane-vacancy bump off; AOC's units go to the field by strength |
| E | No lane crowding |
| F | C, D and E together |
| G | No editorial strength: operator priors replaced by equal base strength |
| H | No name ID adjustment |
| I | No momentum |
| J | No market anchor (anchor at 0): what the structural engine believes on its own |
| K | No environment levers: every scenario lever at neutral |
| L | Randomized subjective ratings: Kevin's scores (base strength, attention scores, debate) shuffled or redrawn at random, 100 draws |

Write ablation/REPORT.md with:
* Top ten for each version with standard errors, and each version's distance from A.
* Where AOC's share goes in B vs. D.
* For L: how much the top ten moves when Kevin's ratings are scrambled. This measures how much of the output is Kevin's judgment.
* How much each version moves under the top five turning points.
* The 2020 backtest (backtest-2020/) for each version.
* Lines of code each mechanism uses.

No change to the live page. Kevin decides which v1 mechanisms, if any, carry into v2.

Done when REPORT.md exists and all versions run from one command.

## Phase 2: v2 inputs (slug: v2-inputs)

Data files, each with a source URL per row and a `kind` column: market, poll or kevin. docs/SPEC.md says where each one enters.

* **nameid.csv** (exists): heard_of and net_fav_dem.
* **consideration.csv** (new): share of Democrats who know the candidate and would consider voting for them. YouGov, Morning Consult or Echelon where published.
* **Favorability to consideration mapping:** a logistic fit on candidates with both measures (SPEC Step 2). Report the fit and its error.
* **secondchoice.csv** (new): every published second-choice crosstab for the 2028 field. Add Pew's January 2020 second choices as a fallback for calibrating rigidity.
* **ideology.csv** (new): perceived ideology from polls that ask how liberal each candidate is. Voteview first dimension for members of Congress with no poll. Kevin's read last, tagged kevin.
* **segments.csv** (new): 20 to 40 voter segments by measured traits (age, race, education, self-described ideology), with shares and an ideology mean and spread per segment from a published survey of Democratic primary voters. No segment has a political identity.
* **state_segments.csv** (new): segment weights by early state and Super Tuesday, from 2020 Democratic primary exit polls. Replaces v1's hand-set state fit table.
* **kevin_read.csv** (new): Kevin's v1 base ratings and theme fits, carried over for the optional layer.
* **Candidate abilities:** recognition growth k_i fitted from attention.csv against nameid.csv (building on scripts/fit_nameid.js), and the conversion slope from repeated polls. Both shrunk toward the field average where data is weak.

No style axis in this version.

Done when every input loads from a file, every row has a source, and a short note lists which candidates lack consideration, ideology or second-choice data.

## Phase 3: mathematical specification (slug: v2-spec)

No code. Write docs/SPEC.md before any engine work. It must show:

* Every input, every equation and how each input moves the output.
* Where uncertainty enters and how large it is.
* **Run odds and the market.** The nomination market already includes the chance a candidate does not run. v1 handles this by calibrating strength through the full sim, run gate included (scripts/calibrate_anchor.js). The spec defines how v2 avoids counting run odds twice. Compare two options: anchoring on the market's price conditional on running (nomination price divided by run price), or blending the structural model's final nomination odds with market odds at the output. Market prices are never treated as voter support.
* **No double counting in support.** Measured consideration already reflects ideology, style, favorability and viability. So fit sets the starting point only through consideration. Fit acts only on changes: environment shifts, new voters learning about a candidate and dropouts.
* How dropouts work: each segment's voters re-pick among remaining candidates by the same formula. A rigidity setting controls how much ideology distance matters, calibrated against secondchoice.csv.

Status: written. Kevin approves SPEC.md before Phase 4 starts.

## Phase 4: v2 engine (slug: v2-engine)

scripts/simcore_v2.js and v2/index.html, built exactly to SPEC.md. Reuse the calendar, delegate, convention and clock code from v1. No pools, no preset heirs, no crowding constant, no leak constant, no momentum multiplier. Kevin's read is a toggle, off by default. Every SPEC parameter has an on/off switch so the Phase 1 ablation can run on v2.

Analytical outputs, computed for every candidate:
* **Growth potential:** how much support could rise as more voters learn who they are.
* **Coalition breadth:** how stable their support is across environments, fields and voter priorities.
* **Talent:** the three abilities from Phase 2 with their uncertainty.
* **Where AOC's voters go:** a table of where her would-be supporters land.

Done when 20,000 runs finish in the browser in a time Kevin accepts and the top ten prints beside v1 and markets alone.

## Phase 5: validation (slug: v2-validation)

Two separate tests.

**Operational.** The nightly workflow writes history_v2.csv beside history.csv for at least two weeks. This shows the pipeline runs reliably and the output does not jump around. It does not show that v2 predicts better.

**Predictive.** Historical forecasts at six cutoffs for each past race: 18, 12, 6 and 1 months before the first contest, after the first contest and before Super Tuesday. Use only information available at each cutoff, frozen in a file before running. No tuning to known outcomes. Races: 2020 Democrats, plus 2008 Democrats, 2008 Republicans and 2016 Republicans where usable inputs exist. Score nomination odds with Brier score and log loss, and state results by vote share and delegate error. Compare v1, v2 and markets alone.

Be honest about sample size. A handful of nominations cannot rank close models. State-level results give more data points. Early cutoffs will lack name ID and consideration data for some races. Report which inputs were missing at each cutoff.

Write ablation/V2_REPORT.md.

## Phase 6: candidate dossiers (slug: v2-dossier)

One page per candidate: name ID, consideration among voters who know them, run odds, nomination odds with a 10th to 90th range, growth potential, coalition breadth, the turning points that move them most, and every input tagged Market, Polls or Kevin's read.

Include a **growth simulator**: the reader moves name ID and consideration and sees the share of all Democrats who might consider the candidate. Label it as potential consideration, not predicted vote share or nomination odds.

Done when every candidate above 1 percent has a dossier and share card.

## Phase 7: methodology page (slug: v2-methodology)

Layers, top to bottom:
1. One sentence on what the machine does.
2. A flow diagram of one run.
3. "Watch one run," with a note at each step saying why the numbers moved.
4. Plain English for each step, with the math behind a "Show the math" toggle and one worked example using real numbers.
5. Assumptions table from knobs.json: value, reason and how much the result moves.
6. Track record: the validation results and the calls ledger.

Kevin writes How it works in his own voice. Build the structure and leave his sections empty. Never publish filler text.

## Phase 8: switch (slug: v2-switch)

Only after Kevin types go. v2 becomes the main page. v1 moves to /v1/ as an archive. A history.csv note on the day of the switch.
