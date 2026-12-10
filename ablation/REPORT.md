# Ablation study, markets of 2026-12-09

**This report was run on the model at commit 32774ec, before the preset heirs were removed from the live model on 2026-12-09.** Rerunning the script now gives different numbers for B and makes D nearly a no-op.

Phase 1 of PLAN-v2.md. Each version turns one v1 mechanism off and reruns the default forecast. index.html is not edited: scripts/ablation.js patches the sim in memory. Reproduce with `node scripts/ablation.js`.

Every version runs 10 chunks of 5,000 simulations (50,000 total) on the same 10 seeds. Standard errors come from the spread across chunks, which includes the drawn priors. Versions that change the market path (B, C, D, E, F, I, K, M) get their market strengths refit the way the nightly job does, so the anchor still reproduces the market at 100. G, H, J and L reuse B's fit.

## The versions

| Version | What changes | Distance from markets alone |
|---|---|---|
| A | Markets alone: long-shot corrected blend, non-runners removed | 0 |
| B | Full v1 as live today | 30.3 |
| C | No pools: dropout transfers go to the whole field by strength; no lane crowding | 30.7 |
| D | No preset heirs: AOC heir pool, heir multipliers, AOC endorsement and every heirIfOut off | 24.5 |
| E | No lane crowding | 26.6 |
| F | C, D and E together | 26.6 |
| G | No editorial strength: every named candidate gets the average base strength | 31.6 |
| H | No name ID adjustment | 27.5 |
| I | No momentum | 26.3 |
| J | No market anchor (anchor at 0): the structural engine alone | 48.9 |
| K | No environment levers: theme, lesson, approval, Black and Latino voter scenarios and darling at neutral | 24.3 |
| M | Stripped: F, G and K together. No hand-set ratings, heirs, pools, crowding or environment levers | 12 |

Distance is total variation distance in points: half the sum of absolute differences across the field. Zero means identical to the market.

## First place share, top ten in the live model

| Candidate | A | B | C | D | E | F | G | H | I | J | K | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Gavin Newsom | 13.7 | 23.5 | 27.3 | 28.2 | 24.6 | 33.3 | 7.8 | 19.2 | 20.7 | 26.6 | 28.3 | 13.0 |
| Jon Ossoff | 23.7 | 20.6 | 20.2 | 26.0 | 23.9 | 23.6 | 15.9 | 20.6 | 21.6 | 15.5 | 25.0 | 21.7 |
| Ro Khanna | 2.0 | 11.2 | 8.7 | 3.4 | 8.1 | 2.6 | 19.8 | 13.1 | 11.3 | 17.2 | 3.7 | 2.9 |
| Abdul El-Sayed | 1.9 | 10.0 | 9.2 | 4.6 | 7.6 | 4.7 | 9.9 | 10.6 | 9.8 | 18.1 | 5.2 | 3.3 |
| Kamala Harris | 7.6 | 8.5 | 8.2 | 10.9 | 9.7 | 10.4 | 5.7 | 6.7 | 7.5 | 6.6 | 10.4 | 7.9 |
| Pete Buttigieg | 9.5 | 7.0 | 7.6 | 8.3 | 6.8 | 8.5 | 5.5 | 5.9 | 8.0 | 4.4 | 9.1 | 9.7 |
| Josh Shapiro | 6.1 | 4.0 | 3.7 | 4.7 | 4.9 | 4.2 | 4.3 | 4.5 | 4.7 | 2.5 | 4.9 | 6.1 |
| Raphael Warnock | 6.2 | 3.2 | 3.5 | 1.2 | 3.5 | 1.4 | 6.5 | 4.5 | 3.3 | 1.0 | 3.5 | 7.0 |
| Bernie Sanders | 0.1 | 1.8 | 2.2 | 0.5 | 1.4 | 0.9 | 1.4 | 1.3 | 1.5 | 3.3 | 0.6 | 0.1 |
| Andy Beshear | 4.3 | 1.6 | 1.9 | 1.9 | 1.8 | 1.9 | 4.5 | 2.2 | 1.9 | 0.5 | 1.4 | 6.2 |
| Someone else | 12.5 | 4.0 | 3.1 | 5.4 | 3.1 | 4.1 | 6.0 | 5.2 | 4.0 | 1.5 | 3.6 | 5.2 |

Standard error on B's shares: Gavin Newsom 0.37, Jon Ossoff 0.25, Ro Khanna 0.14, Abdul El-Sayed 0.41, Kamala Harris 0.18 points.

## Change from B, with paired standard error

Same seeds in both, so most noise cancels. A change bigger than about two standard errors is real.

| Candidate | C | D | E | F | G | H | I | J | K | M |
|---|---|---|---|---|---|---|---|---|---|---|
| Gavin Newsom | +3.8 (0.6) | +4.7 (0.7) | +1.1 (0.5) | +9.8 (0.7) | -15.6 (0.4) | -4.3 (0.6) | -2.7 (0.5) | +3.1 (0.6) | +4.8 (0.5) | -10.5 (0.5) |
| Jon Ossoff | -0.5 (0.3) | +5.4 (0.5) | +3.3 (0.5) | +3.0 (0.7) | -4.8 (0.3) | 0.0 (0.6) | +0.9 (0.4) | -5.1 (0.6) | +4.4 (0.5) | +1.1 (0.5) |
| Ro Khanna | -2.4 (0.2) | -7.8 (0.2) | -3.0 (0.3) | -8.5 (0.2) | +8.7 (0.3) | +2.0 (0.4) | +0.1 (0.2) | +6.0 (0.4) | -7.4 (0.2) | -8.3 (0.2) |
| Abdul El-Sayed | -0.8 (0.5) | -5.4 (0.4) | -2.4 (0.4) | -5.3 (0.4) | -0.1 (0.5) | +0.5 (0.7) | -0.2 (0.4) | +8.1 (0.5) | -4.9 (0.4) | -6.7 (0.4) |
| Kamala Harris | -0.3 (0.3) | +2.5 (0.4) | +1.2 (0.3) | +1.9 (0.4) | -2.8 (0.3) | -1.7 (0.2) | -0.9 (0.3) | -1.9 (0.4) | +1.9 (0.4) | -0.5 (0.3) |
| Pete Buttigieg | +0.6 (0.3) | +1.3 (0.2) | -0.2 (0.3) | +1.5 (0.1) | -1.4 (0.2) | -1.1 (0.2) | +1.1 (0.2) | -2.6 (0.2) | +2.1 (0.2) | +2.7 (0.2) |
| Josh Shapiro | -0.3 (0.2) | +0.7 (0.2) | +0.9 (0.2) | +0.2 (0.1) | +0.3 (0.1) | +0.5 (0.1) | +0.7 (0.1) | -1.5 (0.1) | +0.9 (0.2) | +2.1 (0.2) |
| Raphael Warnock | +0.3 (0.2) | -2.0 (0.1) | +0.2 (0.1) | -1.9 (0.1) | +3.2 (0.2) | +1.2 (0.1) | +0.1 (0.1) | -2.3 (0.1) | +0.2 (0.1) | +3.8 (0.2) |
| Bernie Sanders | +0.4 (0.1) | -1.2 (0.1) | -0.3 (0.1) | -0.9 (0.1) | -0.4 (0.1) | -0.5 (0.1) | -0.3 (0.0) | +1.5 (0.1) | -1.2 (0.1) | -1.6 (0.0) |
| Andy Beshear | +0.3 (0.1) | +0.4 (0.1) | +0.2 (0.1) | +0.4 (0.1) | +3.0 (0.2) | +0.6 (0.1) | +0.4 (0.1) | -1.1 (0.1) | -0.2 (0.1) | +4.6 (0.2) |

## The stripped model (M)

M removes every hand-set input in one go: base ratings (G), the theme table and other environment levers (K), preset heirs, pools and crowding (F). What is left is the market anchor, name ID and favorability, the calendar, momentum, delegates and the convention. Distance from markets alone: 12 points, against 30.3 for the live model.

| Candidate | Markets (A) | Live (B) | Stripped (M) |
|---|---|---|---|
| Gavin Newsom | 13.7 | 23.5 | 13.0 |
| Jon Ossoff | 23.7 | 20.6 | 21.7 |
| Ro Khanna | 2.0 | 11.2 | 2.9 |
| Abdul El-Sayed | 1.9 | 10.0 | 3.3 |
| Kamala Harris | 7.6 | 8.5 | 7.9 |
| Pete Buttigieg | 9.5 | 7.0 | 9.7 |
| Josh Shapiro | 6.1 | 4.0 | 6.1 |
| Raphael Warnock | 6.2 | 3.2 | 7.0 |
| Bernie Sanders | 0.1 | 1.8 | 0.1 |
| Andy Beshear | 4.3 | 1.6 | 6.2 |

## Where AOC's share goes: B vs. D

AOC is out (overrides.json), so in B her seven base units go to her preset heirs. In D they go nowhere in particular: the field splits by strength. Warnock is shown because heirIfOut also triples him when Harris and Ossoff both stay out.

| Candidate | B | D | Change |
|---|---|---|---|
| Bernie Sanders | 1.8 | 0.5 | -1.2 (0.1) |
| Ro Khanna | 11.2 | 3.4 | -7.8 (0.2) |
| Abdul El-Sayed | 10.0 | 4.6 | -5.4 (0.4) |
| Shawn Fain | 0.5 | 0.1 | -0.4 (0.0) |
| Jon Stewart | 0.6 | 0.2 | -0.4 (0.0) |
| Raphael Warnock | 3.2 | 1.2 | -2.0 (0.1) |

## How much of the forecast is Kevin's judgment (L)

Kevin's ratings are base strength, debate skill and the 1 to 10 attention score. L1 shuffles them at random among candidates. L2 keeps them but multiplies or divides each by up to about 2. 100 draws of 5,000 simulations each.

| Candidate | B | L1 mean | L1 10th to 90th | L2 mean | L2 10th to 90th |
|---|---|---|---|---|---|
| Gavin Newsom | 23.5 | 8.3 | 2.5 to 15.7 | 19.7 | 5.6 to 34.6 |
| Jon Ossoff | 20.6 | 11.7 | 3.6 to 19.7 | 18.5 | 6.6 to 34.7 |
| Ro Khanna | 11.2 | 17.8 | 6.3 to 35.8 | 10.9 | 4.9 to 18.7 |
| Abdul El-Sayed | 10.0 | 6.7 | 1.9 to 17.0 | 8.2 | 2.1 to 18.4 |
| Kamala Harris | 8.5 | 12.9 | 4.1 to 31.1 | 8.6 | 0.3 to 22.7 |
| Pete Buttigieg | 7.0 | 2.7 | 0.8 to 5.3 | 8.1 | 2.6 to 17.7 |
| Josh Shapiro | 4.0 | 5.1 | 1.3 to 10.7 | 6.3 | 1.1 to 15.7 |
| Raphael Warnock | 3.2 | 4.9 | 1.2 to 10.0 | 3.9 | 1.5 to 7.3 |
| Bernie Sanders | 1.8 | 1.2 | 0.2 to 3.1 | 1.6 | 0.3 to 4.0 |
| Andy Beshear | 1.6 | 4.0 | 0.8 to 10.4 | 2.4 | 0.6 to 4.9 |

Who leads across the 100 draws. L1: Ro Khanna 28, Kamala Harris 20, Jon Ossoff 11, Gavin Newsom 9, Josh Shapiro 6, Abdul El-Sayed 6, JB Pritzker 5, Cory Booker 4, Mark Kelly 4, Raphael Warnock 4, Andy Beshear 2, Elissa Slotkin 1. L2: Gavin Newsom 36, Jon Ossoff 29, Kamala Harris 11, Abdul El-Sayed 9, Josh Shapiro 5, Pete Buttigieg 5, Ro Khanna 5.

## Turning points by version

Top five levers by average swing in first place share, 1,000 matched seed pairs per lever.

| Version | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| B | Affordability issue 6.43 | Newsom scrutiny 4.79 | If AOC runs anyway 4.65 | Iowa crashes the window 3.74 | Dropout transfer 2.95 |
| C | Affordability issue 6.13 | Newsom scrutiny 5.33 | If AOC runs anyway 4.97 | Iowa crashes the window 3.74 | Polls right on Harris 2.78 |
| D | Newsom scrutiny 5.45 | Affordability issue 4.70 | If AOC runs anyway 4.06 | Iowa crashes the window 3.80 | Dropout transfer 3.28 |
| E | Affordability issue 5.66 | Newsom scrutiny 4.88 | Iowa crashes the window 3.82 | If AOC runs anyway 3.77 | Polls right on Harris 3.25 |
| F | Newsom scrutiny 6.14 | Affordability issue 4.54 | If AOC runs anyway 4.54 | Iowa crashes the window 4.00 | Polls right on Harris 3.30 |
| G | Affordability issue 6.88 | If AOC runs anyway 5.28 | Iowa crashes the window 3.38 | AI is the issue 3.27 | Trump approval high 3.12 |
| H | Affordability issue 6.78 | If AOC runs anyway 4.83 | Newsom scrutiny 3.78 | Iowa crashes the window 3.71 | AI is the issue 2.89 |
| I | Affordability issue 6.10 | If AOC runs anyway 4.75 | Newsom scrutiny 3.82 | Iowa crashes the window 3.29 | AI is the issue 2.96 |
| J | If AOC runs anyway 8.73 | Affordability issue 7.23 | Newsom scrutiny 4.66 | AI is the issue 3.56 | Trump approval high 3.04 |
| K | Newsom scrutiny 5.48 | Iowa crashes the window 4.66 | Polls right on Harris 3.66 | Dropout transfer 3.27 | New Hampshire jumps the line 3.13 |
| M | Iowa crashes the window 4.48 | Polls right on Harris 3.57 | New Hampshire jumps the line 3.33 | Newsom scrutiny 2.19 | If AOC runs anyway 1.72 |

## 2020 backtest by version

The 2028 sim on 2020 data as of 2019-12-01 (backtest-2020/), anchor 50, 20,000 runs. Biden won. Brier score across the field and log loss on Biden: lower is better. One race cannot rank close versions; this catches a version that breaks.

| Version | Biden | Brier | Log loss | Top three |
|---|---|---|---|---|
| A | 17.9 | 0.794 | 1.721 |  |
| B | 41.7 | 0.541 | 0.875 | Elizabeth Warren 43.8, Joe Biden 41.7, Pete Buttigieg 7.8 |
| C | 44.8 | 0.470 | 0.803 | Joe Biden 44.8, Elizabeth Warren 39.3, Pete Buttigieg 8.3 |
| D | 36.3 | 0.574 | 1.013 | Joe Biden 36.3, Elizabeth Warren 31.9, Bernie Sanders 25.2 |
| E | 37.6 | 0.620 | 0.978 | Elizabeth Warren 46.9, Joe Biden 37.6, Pete Buttigieg 8.2 |
| F | 36.0 | 0.577 | 1.022 | Joe Biden 36.0, Bernie Sanders 29.0, Elizabeth Warren 28.3 |
| G | 16.0 | 0.874 | 1.833 | Elizabeth Warren 35.2, Pete Buttigieg 16.5, Joe Biden 16.0 |
| H | 41.0 | 0.536 | 0.892 | Elizabeth Warren 41.8, Joe Biden 41.0, Pete Buttigieg 10.2 |
| I | 42.5 | 0.506 | 0.856 | Joe Biden 42.5, Elizabeth Warren 40.5, Pete Buttigieg 8.9 |
| J | 47.1 | 0.499 | 0.753 | Joe Biden 47.1, Elizabeth Warren 46.6, Pete Buttigieg 3.6 |
| K | 52.6 | 0.345 | 0.642 | Joe Biden 52.6, Elizabeth Warren 33.0, Pete Buttigieg 9.7 |
| M | 15.4 | 0.856 | 1.871 | Elizabeth Warren 22.1, Bernie Sanders 20.8, Pete Buttigieg 19.6 |

A here is the corrected PredictIt book on 2019-11-25.

**A leak in the 2020 backtest.** backtest-2020/priors.js sets pAoc to 100, so the sim treats AOC as running in every 2020 run. That fires AOC_IN_MULT on candidates who were real in 2020: Sanders runs at half strength and Khanna at 30 percent in B. D and F remove that, which is why Sanders jumps there. The 2020 result in backtest-2020/results.md carries the same leak.

## Lines of code each mechanism touches

Lines in the sim core (index.html, up to SIM_CORE_END) that reference each mechanism. Some lines touch more than one.

| Mechanism | Lines |
|---|---|
| Pools and pool transfers | 41 |
| Preset heirs | 20 |
| Lane crowding | 7 |
| Momentum | 7 |
| Name ID | 25 |
| Environment levers | 52 |

## What this study does not switch off

* Pools still shape the drawn priors (pool share draws), the lesson of 2026 multipliers, Latino voter scenarios and establishment coordination after the early states. C removes pool-based transfers and crowding only.
* El-Sayed's rule that he runs only when AOC stays out (runIfAocOut) is a run rule, so D keeps it.
* K keeps the candidate-specific scenarios (Newsom scrutiny, Harris and Pete, Ossoff's Georgia margin) and random branch events.
* Kevin decides which mechanisms carry into v2.
