# v2 inputs (Phase 2 of PLAN-v2.md)

First data pass, 2026-12-09. Every number here was read from the source document and checked. Nothing is estimated.

## consideration_cnn.csv

CNN poll by SSRS, Oct. 15 to 18, 2026. Democrats and Democratic-leaning independents, n=706 (candidates marked `half` were asked of a half sample). Source: https://s3.documentcloud.org/documents/28879291/views-of-potential-candidates.pdf

Question: for each person, is this "someone you'd be excited to support," "someone you'd consider supporting," "someone you'd never support," or do you not know enough to say.

One row per candidate per group, exactly as published: excited, consider, never, dont_know, no_opinion, in percent. Every candidate has: total, men, women, white, poc, under45, 45plus, two income bands, noncollege, college, democrat, lean_dem, liberal, moderate, trump_disapprove, extremely_motivated. The five full-sample candidates (Harris, Ocasio-Cortez, Buttigieg, Newsom, Shapiro) also have hispanic, 35-49, 50-64, white_noncollege, white_college, independent and less_motivated. Groups CNN suppressed for small samples (shown as SN) are left out. Values CNN printed as an asterisk (under 0.5) are recorded as 0.

Check: the parser read all 17 Democratic tables, and each table's total column matches the topline table on page 4 of the same document.

Murphy and Landrieu are in this file because CNN asked about them. They are not in the 2028 Machine field.

## consideration.csv

Derived from consideration_cnn.csv for the 15 candidates in the field:

* aware = 100 - dont_know - no_opinion
* open = excited + consider
* open_among_aware, excited_among_aware, never_among_aware = each divided by aware

## What the first pass shows

* "Open among aware" barely separates candidates. It runs from 0.71 (Emanuel) to 0.90 (Kelly). Once Democrats know a candidate, most are open to them.
* "Excited among aware" separates them much more: Buttigieg and Kelly 0.44, Ocasio-Cortez 0.39, Ossoff 0.36, Newsom 0.31, Harris 0.29, Khanna 0.15.
* The poll predates the midterms and Ocasio-Cortez's Senate announcement.

## Gaps

| Input | Status |
|---|---|
| Consideration, 15 candidates | Filled (this poll) |
| Consideration: Sanders, Talarico, El-Sayed, Stewart, Fain, Walz, Whitmer, Gallego, Van Hollen | Missing. CNN did not ask. Favorability mapping needed (SPEC Step 2); nameid.csv has favorability for Sanders, Talarico and Stewart only |
| Consideration by Black voters | Missing. CNN suppressed the Black column for every candidate; only "people of color" is published |
| Consideration by age 65+ | Missing (suppressed) |
| Segment weights for the primary electorate | Partly found, not yet filed: Third Way and Global Strategy Group, August 2025, 1,400 likely Democratic primary voters (https://www.thirdway.org/memo/democratic-primary-voters-still-touch-grass). No ideology-by-demographic crosstab is published there |
| State segment weights (2020 exit polls) | Not started |
| Perceived ideology of candidates | Not started. May not be needed where consideration by liberal and moderate is measured directly |
| Second choices for the 2028 field | Not started |
| Older "would consider" series | YouGov, Sept. 5 to 8, 2025 (https://d3nkl3psvxxpe9.cloudfront.net/documents/2028_Presidential_Nominee_Preferences_poll_results.pdf). Different question (select all that apply, share of all Democrats), 15 months old. Not filed |
