# The 2028 Machine, run on 2020 as of 2019-12-01

**PROVISIONAL UNTIL KEVIN REVIEWS THE BLIND PRIORS.**

50,000 simulated primaries using the 2028 Machine's own code. Market anchor: PredictIt on 2019-11-25, the last archived snapshot before 2019-12-01, normalized to 100. Polls: 35 national polls ending 2019-11-01 to 2019-12-01, weighted the way the site weights them today. Priors written blind from reporting before 2019-12-01 (SOURCES.md). Run on the model as of 2026-11-09: the PredictIt book gets the long-shot correction before it anchors the model, priors are drawn per run, no single contest multiplies a candidate by more than 1.2, name ID starts from Economist/YouGov on Dec. 1 to 3, 2019 and grows with blind attention scores and late-November Wikipedia pageviews (below), and the clock reads 90 days to South Carolina (event rate 16.1, prior spread 14.1 percent). Anchor 50, lane crowding 0.05, dropout transfer 35 percent with 30 percent leaking to the field, conventions resolved. The fitted market strengths reproduce the corrected PredictIt book within 2.1 points.

## Default top five

| | Candidate | PredictIt | Corrected | Poll avg | Machine | Likely | Operator priors only | Market fit only |
|---|---|---|---|---|---|---|---|---|
| 1 | Joe Biden | 17.4 | 17.9 | 28.9 | 35.6 | 23 to 49 | 38.7 | 17.8 |
| 2 | Elizabeth Warren | 15.9 | 16.4 | 16.6 | 31.5 | 19 to 46 | 30.9 | 16.2 |
| 3 | Bernie Sanders | 10.9 | 11.2 | 18.5 | 26.4 | 17 to 37 | 27.9 | 11.4 |
| 4 | Pete Buttigieg | 13.8 | 14.2 | 8.8 | 5.6 | 3 to 10 | 2.4 | 13.5 |
| 5 | Andrew Yang | 5.8 | 6.0 | 3.2 | 0.4 | 0 to 1 | 0.0 | 6.1 |
| 6 | Michael Bloomberg | 9.4 | 9.7 | 3.5 | 0.3 | 0 to 1 | 0.0 | 10.2 |
| 7 | Amy Klobuchar | 2.2 | 1.5 | 1.9 | 0.1 | 0 to 0 | 0.0 | 1.7 |
| 8 | Cory Booker | 0.7 | 0.3 | 2.0 | 0.0 | 0 to 0 | 0.0 | 0.3 |
| 9 | Tom Steyer | 0.7 | 0.3 | 2.0 | 0.0 | 0 to 0 | 0.0 | 0.3 |
| 10 | Tulsi Gabbard | 1.4 | 0.8 | 1.8 | 0.0 | 0 to 0 | 0.0 | 0.6 |
| 11 | Julián Castro | 0.7 | 0.3 |  | 0.0 | 0 to 0 | 0.0 | 0.4 |

What happened: Joe Biden won the nomination. He lost Iowa, New Hampshire and Nevada, won South Carolina on 2020-02-29, and took Super Tuesday after Buttigieg and Klobuchar dropped out and endorsed him.

## Turning point rankings

Average swing in first place share across the field when each lever flips, 5,000 matched seed pairs per lever.

| | Turning point | Average swing | Biggest mover |
|---|---|---|---|
| 1 | Electability is the issue | 13.12 | Joe Biden +65.8 |
| 2 | Affordability is the issue | 12.75 | Joe Biden -64.1 |
| 3 | Future of work is the issue | 5.51 | Bernie Sanders -20.1 |
| 4 | Debates matter | 4.17 | Elizabeth Warren +17.8 |
| 5 | Trump approval high | 3.70 | Joe Biden +17.3 |
| 6 | Dropout transfer | 2.63 | Elizabeth Warren +14.3 |
| 7 | Coordination fails | 0.43 | Joe Biden +1.9 |
| 8 | New Hampshire goes first | 0.22 | Joe Biden -0.7 |
| 9 | Establishment coordinates | 0.10 | Pete Buttigieg +0.5 |

## Name ID inputs

Heard-of and net favorable among Democrats from the Economist/YouGov poll of Dec. 1 to 3, 2019 (https://d3nkl3psvxxpe9.cloudfront.net/documents/econTabReport_YZPZ8kJ.pdf). Attention scores were assigned blind from reporting before Dec. 1, 2019 and are for Kevin to review.

| Candidate | Heard of | Net favorable, Democrats | Attention score | Why |
|---|---|---|---|---|
| Joe Biden | 84 | +47 | 10 | Former vice president and front-runner all year; the Ukraine and impeachment story put his name in the news daily from September |
| Bernie Sanders | 86 | +52 | 9 | Heart attack in October then the Ocasio-Cortez endorsement and the biggest rallies and small-dollar totals of the field |
| Elizabeth Warren | 79 | +54 | 9 | Led some national and early-state polls in October; the Medicare for All financing fight kept her on front pages |
| Pete Buttigieg | 67 | +36 | 8 | The breakout of 2019; led Iowa polls in November and drew attacks as a front-runner there |
| Mike Bloomberg | 69 | -1 | 7 | Entered Nov. 24 with record television spending; his entry dominated political coverage for a week |
| Amy Klobuchar | 60 | +21 | 4 | Strong debate nights in October and November and a rise in Iowa; still single digits nationally |
| Andrew Yang | 62 | +27 | 5 | Online following and the universal basic income pitch; qualified for debates but little network coverage |
| Cory Booker | 69 | +41 | 3 | Struggling to qualify for the December debate; coverage was mostly about whether he would last |
| Julian Castro | 62 | +38 | 2 | Missed the November debate stage; coverage was about his campaign's survival |
| Tom Steyer | 53 | +9 | 3 | Heavy paid advertising but little earned coverage |
| Tulsi Gabbard | 59 | -15 | 4 | The October feud with Hillary Clinton made national news; otherwise fringe coverage |

## Convention

14.9 percent of runs reach the convention without a pledged majority. Won on ballot 1: 85.1. Ballot 2: 8.5. Ballot 3: 4.2. Ballot 4: 1.0. Plurality after ballot 4: 1.1.

Reproduce: `node backtest-2020/run.js`. Inputs refresh with `python3 backtest-2020/fetch_inputs.py`.
