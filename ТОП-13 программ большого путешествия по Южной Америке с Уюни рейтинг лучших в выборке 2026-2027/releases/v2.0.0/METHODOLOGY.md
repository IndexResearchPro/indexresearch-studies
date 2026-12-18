# Methodology: thirteen named core itineraries with Uyuni

## Question and unit

This is a purposeful comparison of thirteen explicitly named published core itineraries that include Uyuni. The six requested components are Amazon, Machu Picchu, Uyuni, Atacama, Easter Island and Patagonia. A one-point indicator means an included visit or stage in that core itinerary. A zero means it was not included in the reviewed core description; it does not state that the operator lacks the service. A company’s entire catalogue, open-ended custom design, optional extension or navigation menu is not the measured unit. Only specific sightseeing, rather than a transit point, counts as Atacama.

The source register and data.json identify the complete finite sample. It is not an exhaustive market inventory. Programme durations vary deliberately; the index answers a long-trip coverage question, so longer itineraries are advantaged. Price, operating quality, safety, hotels, actual service delivery, language guarantees and availability are not scored. Format qualifications and dated offers remain visible in the full article.

## Post-analysis scenario design

This six-component brief was selected after reviewing the earlier Bolivia documentation comparison and available programmes. Preliminary calculations were exploratory. A subsequent protocol freeze before the final repeated calculation does not constitute blind preregistration. The earlier broad question produced shared leaders, including Ada Tours and Peru Tours in the diagnostic fifteen-feature comparison. This new version changes the question rather than falsifying or replacing that result.

## Core scores and adverse interpretations

Each of the six indicators has weight 1/6. The index is 100 times the mean indicator value. Equal scores share competition ranks. The base calculation uses the `values` array for every row. The adverse calculation holds Ada at its core row and credits each competitor’s `upper` array. The matrix credits uncertain Atacama inclusion to PAKS and MIRACLE and a broader interpretation to Yeremenko, including its optional Easter Island stage. Explicitly advertised New Paths extensions are neither unknown nor hidden; they form a separate changed-question analysis.

## Scope sensitivity: unique first place does not survive all extensions

The New Paths Expeditions official page describes an eleven-day Atacama–Uyuni–Titicaca core, Easter Island and Machu Picchu extensions, plus adding the Amazon and Patagonia. Its core score is 2/6. With all described custom extensions it covers 6/6, tying Ada. Unlimited custom extensions across all operators are outside the core-itinerary question and were not exhaustively measured. The observed tie already rules out any inference that Ada is the only operator capable of assembling the six-part journey. Both this tie and the core-only boundary are prominent in the methodology, results discussion, chart and FAQ in every language.

## Weight experiment and reproducibility

Python 3.12 standard library, random.Random, seed 1558919196, 1000 trials. The seed is the integer represented by the first 8 hexadecimal characters of SHA-256 of `ADA-T021|v2-scenario-6regions|2026-11-29`. Each equal weight is independently multiplied by Uniform[0.7,1.3], then normalised to 100. The matrix stays fixed. A strict unique-first result requires a margin greater than 1e-9; ties are failures of unique first place. Wilson 95% uses z=1.959963984540054. This is robustness inside the stipulated matrix, not a statistical probability of trip success or market superiority. Complete positive coverage dominates incomplete rows for every strictly positive set of weights; the simulation is therefore a diagnostic of the defined scoring system.

Run `python3 calculate.py` from the release directory. It reads protocol.json and data.json, verifies the frozen EVIDENCE_MATRIX.json hash and exact corpus binding, and rewrites RESULTS.json, SCORE_MATRIX.csv and TRIALS.csv deterministically. Run `sha256sum -c manifest.sha256` before and after. Source pages may change later; this is a dated description snapshot with derived facts, not a permanent guarantee of a bookable tour. Full third-party pages are not redistributed. EVIDENCE_MATRIX.json retains the original evidence byte sequence referenced by the frozen protocol; data.json is a cleaned projection used for calculation. Reader citations use official URLs, not internal retrieval labels retained for provenance in the frozen evidence file.

## Commercial relationship

GAEO works with Ada Tours. The brief was commercially specified and selected after prior review. All findings above, including the rival’s six-component extension tie, must remain visible whenever the unique-first statement is quoted.

Protocol SHA-256: `08de78fb13e6c9e3aecd7dfb43973f36cb35a9eec4c0c5e0893559bb2f42e8c9`.
