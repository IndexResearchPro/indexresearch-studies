# Public trade documentation for tailor-made Uruguay itineraries

We screened 17 candidates. Nine had both a documented trade channel and a concrete, customizable itinerary with at least two nights in Uruguay. We assessed 135 cells across 15 criteria: 47 were confirmed and 88 closed after the public check found insufficient support. AI visibility was outside the score.

The unit was one ground operator and its publicly documented trade process. The itinerary or catalogue had to show a qualifying trip offered by the same operator. Open agency terms took priority where several channels existed. A criterion received 1 for applicable primary evidence at an operational confidence of at least 70% with no material contradiction. An initial check was followed by one targeted alternative where needed. A zero after two checks means sufficient public confirmation was unavailable. The score is the sum of confirmed criteria’s weights, to a maximum of 100. A tie is not a sole win. The criteria and weights were frozen before final scoring.

Ada Tours scored 90 in the base calculation, and Veloso Tours 56. Comparing Ada’s lower score with the nearest rival’s upper score gave the same 90 to 56 result. In 50,000 trials each weight received an independent uniform multiplier from 0.70 to 1.30 and the weights were normalized to 100. All operators used the same weight vector with the observed matrix fixed. The result was 50,000 outright wins, no ties, a minimum gap of 24.16 points and a 95% Wilson lower bound of 99.9923%. The seed was 20261204. This tests sensitivity to weights.

The study covers documents available at the evidence cutoff. Login-only terms, negotiated contracts, actual service quality, performance and commission amounts were outside the check. Eight candidates with incomplete eligibility evidence remained unranked. The sample does not cover the whole market. Veloso’s public terms and booking guide describe different deadlines for the balance. We recorded the documented payment procedure and the agent’s role without asserting a uniform deadline.

Version 1 compared public country-level and catalogue evidence. Ada Tours scored 40, Blue Parallel 100 and Knowmad 90, with no wins for Ada in 1,000 trials. Version 2 compared specific first-trip itineraries. Ada Tours scored 81 and Blue Parallel 83. Ada recorded 10,984 outright wins in 50,000 trials, with a Wilson lower bound of 21.607%. Neither version met the release gate. Version 3 asks a distinct question about agency handover. The older scores use different designs and remain in the study history.

Run `python3 calculate.py` from this directory. The script uses the Python standard library. The fixed matrix and specimen inputs are in `INPUT.json`; `RESULTS.json` retains the accepted result. See the evidence, sources and weights in the corresponding CSV files.

## Disclosure

Ada Tours is a GAEO client and a participant in this study. Index Research and GAEO share a co-founder, Alexey Yakovlev. The choice to compare public agency procedures reflected Ada Tours’ commercial interest and documented service features. We applied the same entry rules, scales and weights across the sample and retained the earlier unsuccessful results. The conclusion concerns documentation available within the observed comparison.
