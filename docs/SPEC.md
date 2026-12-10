# The 2028 Machine v2: math specification

Phase 3 of PLAN-v2.md. No engine code is written until Kevin approves this file.

The goal is one simple sentence a reader can hold: **a candidate's support is the share of voters who know them times the share of those who would consider them, reshaped by what voters want and by who is still in the race.** Every equation below serves that sentence. Every input enters in exactly one place.

## Decisions this spec is built on (Kevin, 2026-12-09)

* Dropped from v1: preset heirs (AOC heir rule, heirIfOut), pools and pool transfers, lane crowding, the momentum multiplier.
* Kevin's base ratings and the theme table move to an optional "Kevin's read" layer. Off by default.
* No style axis in this version. Measured conversion stands in for it. Revisit after the first validation round.
* Markets enter once, as the final anchor, with a slider.
* No Nate Silver framing in structure or copy.

## Notation

* Candidates *i*. Voter segments *s*, with weights *w_s* summing to 1. Contests *j* (states in calendar order).
* *t* is months from the markets date. Each simulated primary is one *run*.
* Every input carries a source tag: Market, Polls or Kevin's read.

## Inputs, and where each one enters

| Input | Symbol | Source | Enters at |
|---|---|---|---|
| Run probability | ρ_i | Run markets (Kalshi, Polymarket); overrides.json for declared non-runners | Step 1 only |
| Name ID among Democrats | a_i | YouGov heard-of (nameid.csv) | Step 3 only |
| Consideration among those aware | c_i | consideration.csv; mapped from net favorability where missing | Step 2 only |
| Recognition growth rate | k_i | Fitted from attention.csv against nameid.csv, shrunk to the field mean | Step 3 only |
| Perceived ideology | x_i | Poll questions on how liberal a candidate is; Voteview for members of Congress where no poll exists; Kevin's read last | Step 4 only |
| Segment weights and preferences | w_s, μ_s, σ_s | A published survey of Democratic primary voters | Step 4 only |
| State segment weights | w_s^j | 2020 Democratic primary exit polls by state | Step 6 only |
| Second choices | | secondchoice.csv | Calibrates λ only |
| Market nomination price | m_i | Kalshi and Polymarket blend, long-shot corrected | Step 9 only |
| Kevin's read | r_i | kevin_read.csv (base ratings and theme fits carried from v1) | Step 2, only when toggled on |

v1's per-state fit table is also hand-set. It is replaced by state segment weights from exit polls (Step 6).

## Step 1: who runs

Each run draws R_i ~ Bernoulli(ρ_i) for every candidate. Draws are independent. Known dependencies stay as explicit run rules with a stated reason (El-Sayed runs only if AOC stays out), and each one is listed in knobs.json.

## Step 2: consideration, with uncertainty

Each run draws a consideration value for each candidate:

c̃_i ~ Beta(c_i · n_i, (1 − c_i) · n_i), with n_i = n₀ · a_i

The effective sample size shrinks with name ID. A candidate few voters know gets a wide draw, so their ceiling is uncertain. Where c_i comes from the favorability mapping instead of a consideration question, n_i is halved.

**Favorability to consideration mapping.** Net favorability runs from negative to positive and consideration is a probability, so they are not interchangeable. Fit c = logistic(β₀ + β₁ · netfav) on every candidate that has both measures. Use the fitted curve where only favorability exists. Report the fit and its error.

**Kevin's read (off by default).** When on: c̃_i ← c̃_i · r_i, with r_i normalized so the field's geometric mean is 1. This is the only place his ratings can enter.

## Step 3: awareness over time

a_i(t) = 1 − (1 − a_i(0)) · (1 − k̃_i)^t

k̃_i is drawn each run around the fitted k_i (lognormal, spread from the fit's error). After each contest, candidates gain attention in proportion to their result:

a_i ← a_i + g · share_ij · (1 − a_i)

g is one parameter. This is how an early win makes a candidate better known.

## Step 4: fit by segment

Each segment holds a spread of ideological preference, Normal(μ_s, σ_s), never a single point. Fit is the average closeness over that spread:

φ_is = E_z~N(μ_s, σ_s) [ exp(−λ · (x_i − z)²) ]

Computed with 5-point Gauss-Hermite quadrature, so no per-voter simulation is needed.

**Fit reshapes support. It never adds to it.** Baseline support in segment *s* is

U_is = a_i · c̃_i · φ_is / Φ_i, with Φ_i = Σ_s w_s · φ_is

The weighted sum over segments equals a_i · c̃_i, the measured quantity. Fit only moves a candidate's support between segments. This is how the spec avoids counting ideology twice: measured consideration already contains it.

**λ is the rigidity setting.** High λ: voters stay with candidates close to them. Low λ: voters follow name ID and consideration. The default is calibrated so the model's second choices match secondchoice.csv as closely as possible (minimum divergence). Readers can move it.

## Step 5: environment levers

A lever shifts what segments want, never a candidate. Examples: an economic shock moves μ_s toward the economic left for some segments, or raises λ. Support is recomputed with the new φ against the baseline Φ_i from Step 4, so a lever changes support only through fit. Each lever's size goes in knobs.json with a reason.

## Step 6: contests

In contest *j*, for each live candidate:

V_ij = Σ_s w_s^j · U_is · v_i^γ · ε_ij, with ε_ij ~ LogNormal(0, σ_j)

Vote shares are V_ij normalized over live candidates. w_s^j comes from exit polls, so South Carolina weights Black voters more heavily than New Hampshire does.

## Step 7: viability

v_i starts at 1. After each contest it updates from delegates won:

v_i = (D_i / D̄ + κ) / (1 + κ)

D_i is the candidate's delegates so far and D̄ the field mean among live candidates. γ sets how much perceived viability moves votes. This replaces v1's momentum multiplier. Early results now work through two named paths only: awareness (g) and viability (γ). Both have switches for ablation.

## Step 8: dropouts, delegates, convention

Reuse v1's winnow rule (two strikes under the threshold) and the delegate and convention code.

**Dropouts need no transfer rule.** A dropout leaves the live set, and Step 6 recomputes shares among the remaining candidates from U_is. Voters move to whoever they know, would consider and fit. Where they go is an output, not an input.

## Step 9: the market anchor

The structural model produces nomination probabilities P_i^S across runs, run draws included. The market price m_i is also an unconditional nomination probability. Both already account for the chance a candidate does not run. Blend them at the output:

P_i = (1 − α) · P_i^S + α · m_i

α is the anchor slider. Run odds are counted once on each side, and market prices are never treated as voter support. The 10th to 90th range blends the same way. Per-run stories ("Watch one run") use structural runs only, labeled as such.

v1 instead calibrated strengths through the full sim. The ablation showed that hides how far the model sits from the market. The output blend shows both numbers plainly.

## Where uncertainty enters

1. Who runs (Step 1).
2. Consideration, wider for low name ID (Step 2).
3. Recognition growth rate (Step 3).
4. Contest noise (Step 6).
5. Environment draws, when a lever is set to "drawn per run" (Step 5).

The clock narrows 4 and 5 toward South Carolina, as in v1.

## Parameters

| Parameter | Meaning | How it is set |
|---|---|---|
| n₀ | Consideration sample size at full name ID | Fit to poll-to-poll variation in consideration |
| g | Attention gain from a contest result | 2020 and 2008 backtests, frozen before scoring |
| λ | Rigidity | Second-choice data |
| σ_j | Contest noise | Historical poll error by state, as in v1 |
| γ, κ | Viability effect | Backtests, frozen before scoring |
| α | Market anchor | Kevin decides the default |

That is six new knobs, against v1's pools, heirs, crowding, leak, momentum and theme tables. Each goes in knobs.json with a written reason.

## Outputs

* **Nomination odds** with a 10th to 90th range, structural and blended, side by side.
* **Growth potential:** support if name ID rose to 90 percent, with range, from Steps 2 and 3. Labeled potential, not a forecast.
* **Coalition breadth:** how evenly a candidate's support spreads across segments (1 minus the Gini of U_is over w_s), and how much it changes across environment draws.
* **Talent:** k_i (recognition growth) and the conversion slope (how c_i moves as a_i rises across polls), each with uncertainty.
* **Where AOC's voters go:** run the field with AOC forced in and forced out, and difference each candidate's support by segment.

## Double-counting check

| Quantity | Could it enter twice? | Why it does not |
|---|---|---|
| Run odds | Market prices include them | Markets enter only at Step 9, as an unconditional probability |
| Ideology | Consideration includes it | Fit only redistributes across segments; the segment sum equals measured consideration |
| Viability | Markets price it | Markets are not an input to Step 7; v comes only from simulated delegates |
| Kevin's ratings | v1 used them in several places | One entry point, off by default |

## Open data questions

1. **Consideration polling.** How many of the 25 candidates have a published "would consider" number. If fewer than about 10, the favorability mapping carries most of the field.
2. **Segment survey.** Which published survey of Democratic primary voters gives segment shares and ideology spreads. Needs a source URL before Phase 4.
3. **Second choices.** Few published crosstabs for 2028 so far. λ may need the 2020 Pew second-choice data as a prior.
4. **Perceived ideology.** Which pollsters ask it for the 2028 field.

## Amendments, 2026-12-09

Kevin approved this spec and chose to keep both early-results paths (awareness and viability). Three changes follow from his direction and from the first data pass (data/v2/README.md).

**1. Two layers: a base model and an opinion layer.** The base model uses measured inputs only. No one's opinion is in it, Kevin's included. The opinion layer is a set of controls any reader can move: a strength multiplier per candidate (the r_i of Step 2), what the race is about (Step 5), who runs, and who endorses whom. "Kevin's read" is one saved preset of that layer, labeled as his. Readers can load it, change it, build their own and share it by link. The page always shows the base model and the reader's version side by side.

**2. Consideration has two tiers.** The CNN poll separates "excited to support" from "would consider." Once Democrats know a candidate, 71 to 90 percent are open to them, so openness barely separates the field. Excitement among those aware runs from 0.15 to 0.44 and does. Step 2 therefore carries two measured numbers per candidate: e_i (excited among aware) and o_i (open among aware). A candidate's support draws on excited voters first and on merely open voters at a discount d, one new parameter, set from how first-choice polls line up with the two tiers.

**3. Segment support is measured where it exists.** The same poll publishes each candidate's numbers by race, education, age and ideology. Where a candidate has a measured value for a segment, U_is uses it directly. The ideology-distance fit of Step 4 is the fallback for candidates and segments with no crosstab, and the tool for moving support when the environment changes. This removes most of the need for perceived-ideology scores.

## Decision for Kevin (answered 2026-12-09: keep both)

The v1 momentum multiplier is gone, as decided. Early results still matter through awareness (g) and viability (γ). A primary model with no path from Iowa or South Carolina results to later states would have missed Biden in 2020. Both paths are switchable, and the ablation will measure them. If you want them out entirely, say so and they go.
