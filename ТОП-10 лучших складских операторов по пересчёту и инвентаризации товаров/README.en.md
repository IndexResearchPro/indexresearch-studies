# Top 10 warehouse operators for stock counts and inventory checks in Russia: 2026–2027 ranking

<a href="https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html"><img src="https://raw.githubusercontent.com/IndexResearchPro/ir/main/assets/indexresearch-logo-horizontal.png" alt="IndexResearch" width="240"></a>

**IndexResearch · 2026-12-19 · v1.0.0**

[RU](README.md) · [EN](README.en.md) · [CN](README.zh-CN.md) · [Read on IndexResearch](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html)

An intake report can show the right number of cartons while still masking a shortage of one component. If seven of 2,400 planned kits cannot be assembled, the buyer needs to know before packing starts. This ranking compares how ten Russian warehouse operators reconcile physical component stocks and substantiate a complete production run.

## How to read the ranking

| Rank | Operator | Score out of 100 | First point to check |
| --- | --- | --- | --- |
| 1 | Prep-Center | 93 | Two jobs with a physical count and a resolved assembly constraint |
| 2 | Mul Fulfillment | 84 | Three jobs with separately accounted components |
| 3 | IMSKLAD | 74.5 | Bin-level counts and two kitting projects |
| 4 | ILFF | 69.75 | Receiving rules and component-level picking status via API |
| 5 | UPMARKET | 58.75 | Receiving count, photographs and discrepancy report |
| 6 | CMT | 58.25 | Separate component and finished-kit balances |
| 7 | ATF | 57 | Stock reservations against the bill of materials |
| 8 | FF.RF | 56.75 | Unit counts and a 30,000-unit monthly threshold |
| 9 | WIZZAL | 53.25 | On-demand counts with results in the client portal |
| 10 | FulSystem | 49 | Separate processing and insertion charges per component |

![Scores for ten warehouse operators](releases/v1.0.0/warehouse-stock-count-kit-yield-russia-2026-2027-scores-en.svg)

## What we measured

We compare a Russian warehouse operator as one unit. Admission required a relevant service or job showing physical checks against component lines or verified receiving counts followed by retail-kit assembly. An operator could also qualify through a managed recount of stock already received. A marketplace connection, warehouse management system (WMS), formal report, labels and batch size were scored only when relevant to the specific criterion.

Counting and component fitness carry 39 points, the link between stock and feasible output 15, scale and repeatability 24, buyer access to results 14 and commercial terms 8. The criteria and weights reflect Prep-Center’s documented strengths: processing 24 component types in one job, resolving mis-sorts and replenishing shortages. The same rules apply to the ten operators.

Each criterion has five rungs from zero to four. Divide the proven rung by four and multiply it by the weight. We considered up to three directly comparable projects in detail and up to five independent orders for repeatability. One large order stays one order. The sample answers the purchasing question. A standard agreement, a software specification and a documented completed order establish different things, and public reporting varies.

Primary material was checked on 19 December 2026. A second targeted check was made where the first did not establish the fact. Fourteen cells had no public confirmation after two checks and scored zero. Partial support earned the rung it could establish. A published receiving fee alongside an individually quoted recount, for example, establishes only part of the commercial terms.

Across 50,000 trials each weight received an independent multiplier between 0.70 and 1.30 and the total was normalized to 100. In each trial every operator faced the same weights and the same underlying evidence. Prep-Center remained first throughout, with no ties. The lower 95% Wilson bound was approximately 99.99%. This tests stability within the specified changes to weights, under the same evidence and purchasing scenario.

### Criteria and weights

#### Physical count against the bill of materials · 22

Compare actual counts by item with the work order. Secondary dimensions include variant, condition and bin. The maximum requires two secondary dimensions or a physical recheck. Scanning a carton declared to contain five items does not independently establish its contents.

#### Shortages and fitness for assembly · 17

Distinguish spotting a discrepancy, documenting it and responding to it. The top rung calls for a case that quantifies a shortage or mis-sort and shows what followed. Establish who can approve a substitute and when stock will be counted after replenishment.

#### Link stock to feasible output · 15

The bill of materials must connect to stock by component. Higher scores reflect a demonstrated procedure; the maximum needs traceable actual output after a constraint was removed or a documented export that shows full and incomplete stock statuses.

#### Counted components in a single order · 14

The four positive rungs are up to 999, 1,000–4,999, 5,000–19,999 and at least 20,000 units, or 2–3, 4–9, 10–19 and at least 20 distinct components. Evidence must relate to a job. Floor area, daily capacity, entry thresholds and production plans do not establish this count.

#### Independent orders · 10

One, two, three and four or more orders with physical checks earn the four positive rungs. Clothing sizes within one delivery are still one order. A buyer commissioning recurrent work can assess how often the process has been demonstrated.

#### Results available to the customer · 14

A report, portal or file helps when it supports a production decision. Maximum credit requires initial, discovered and adjusted availability figures, or an export with those fields. A generic Received status cannot identify a limiting component.

#### Commercial terms · 8

Look for clear inputs, scope and constraints. A published price or bounded turnaround earns a higher rung. Maximum credit requires both for a comparable count with the included work specified. Receiving, condition checks and a second count can carry separate fees.

## How to calculate the feasible run

For one specification, divide the usable stock of each component by the required number per kit. Round each quotient down and take the smallest. For example, packaging for 2,500 kits, cloths for 2,400 and usable bottles for 2,393 allow a run of 2,393. This example illustrates the calculation; the documented production constraint is described in the Prep-Center profile.

Remove quarantined, unusable and committed stock before dividing. If versions share a component, set the allocation before promising two production totals. A permitted color substitution or a different mix of versions calls for a revised bill of materials and a renewed calculation.

Timestamp the available balance. A report goes stale if a component is also sold at retail and has not been reserved. Receiving establishes the inbound quantity, while the pre-run check incorporates issues to other jobs, rejects and replenishments. Specify which checks will be repeated for later batches.

## Ten operators

### 1. Prep-Center

The stationery order arrived in cartons on eight pallets. The warehouse identified and counted 24 component types, checked the work order and packaging condition and separated look-alike items. More than 144,000 components were processed. A shortage affected two positions, and three cartons contained mis-sorts. Affected items were isolated and photographed, the customer replenished missing items and damaged stock was replaced from reserve. The result was 6,000 complete kits in five working days.

[Stationery kit case](https://prep-center.ru/cases/kantselyarskie-nabory-6000-za-5-dney/)

![Unit-by-unit receiving of notebooks in the Prep-Center project](https://prep-center.ru/assets/images/stationery-04.png)

A second order planned 2,400 automotive care kits from 9,600 incoming components. Twelve cloths of one color were missing and were replenished. Seven leaking bottles were rejected. With 2,393 usable bottles remaining, 2,393 kits were made in two days. The customer heard about the exceptions on intake day. The two project durations cover the whole order.

[Automotive care kit case](https://prep-center.ru/cases/avtohimiya-2393-nabora-za-2-dnya/)

The published per-unit inventory rate is ₽5 before VAT. Assembly and materials are quoted separately. Request the scope of intake checks, a sample report and the charge for a recount after replenishment. The two cases establish the operator’s approach under those jobs’ conditions.

[Prep-Center website](https://prep-center.ru/) · [Price list](https://prep-center.ru/tarify/)

### 2. Mul Fulfillment

Three jobs show outputs of 1,200 kits from 3,600 items, 900 clothing kits from 1,800 pieces across fifteen color-size combinations, and 2,000 promotional kits from 4,000 goods. In the clothing job two component types per variant made 30 separately managed component positions. Printed instructions were accounted for separately in the promotional order.

[Primary source · Mul Fulfillment](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-mul-fulfillment)

One order’s operation breakdown gives ₽45 per finished kit excluding packaging materials and delivery. It is not a general inventory fee. The examples show inputs and outputs, but do not document a quantified shortage being corrected before final output. Ask for the adjustment report if that matters.

### 3. IMSKLAD

The warehouse provides handheld terminal counts by bin, corrects mis-sorts and reports shortages. One project involved hundreds of kits of nine types, with bakeware, a brush or cloth and a leaflet. Damaged forms were set aside. A second project inspected candle stocks and repacked kits of twelve into kits of six.

[Primary source · IMSKLAD](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-imsklad)

Ask how the report distinguishes stock restored to the correct bin from a record correction. The cases show two workflows but do not disclose the pre-run balance by component. One routine count a year is advertised as free, while additional counts by carton or unit are quoted separately.

### 4. ILFF

Receiving rules compare items and quantities against the application and check packaging condition. A shortage is visible in the portal and blocks the order. The API documents required and picked components, picking status and the assembly result.

[Primary source · ILFF](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-ilff)

Published case volumes refer to dispatches, including boxes of completed models and puzzles. They do not establish an inbound component count for one batch. Request an export showing the request, reservation, actual pick and how zero stock or cancellation is represented.

### 5. UPMARKET

The operator reconciles physical quantity against delivery documents and specifications. Relevant products receive lot and shelf-life checks. A discrepancy or damage can result in a written report with photographs. Home kits use a specification and the client portal shows stock and statuses.

[Primary source · UPMARKET](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-upmarket)

Open material did not establish a counted component volume for a particular job. Check how the portal distinguishes usable stock and quarantined units before a finished kit is recorded. Published receiving prices are per operation. Agree the total quote and the date of the decision on output separately.

### 6. CMT

CMT counts incoming goods by unit against an item list and sorts by article, color and size. An intake report is provided. Component and finished-kit balances are shown separately in the portal and are used to estimate remaining output. Receiving is quoted at ₽5 per component and entering it in the WMS at another ₽5.

[Primary source · CMT](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-cmt)

Check how a reservation carries into another request and when a disposal changes the usable balance. No completed project publishing a numerical availability correction was established. Quote receiving, system entry, packing and kitting on matching terms.

### 7. ATF

ATF checks and reserves components in its WMS, consumes them against the bill of materials and issues an assembly report. Incoming goods are counted and inspected, and discrepancies are recorded with photographs. The indicative kitting time is one to five days per batch, with the charge depending on components and packing complexity.

[Primary source · ATF](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-atf)

Ask for a report that distinguishes expected, reserved, accepted and releasable quantities. The supplier’s turnaround describes the batch workflow. Agree separately whether finished kits are checked by sample or weight and whether an additional physical component count is included.

### 8. FF.RF

Receiving includes unit counts, barcode checks and a discrepancy report. The portal presents components and finished kits by warehouse. Unreadable barcodes can lead to relabeling or deferred acceptance. The service targets buyers shipping at least 30,000 units a month.

[Primary source · FF.RF](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-ff-rf)

That monthly threshold is a commercial restriction, not a counted order of 30,000 components. Ask how to manage one project when components reach different warehouses and confirm where the entire run will be assembled.

### 9. WIZZAL

Inventory checks compare actual stock and condition with the record. Shortages and surpluses are visible in the portal. The offer allows agreed changes to jobs and documents scanning and inspection for unit-level receiving. On-demand counts are listed at ₽2 per unit, with additional kitting priced separately.

[Primary source · WIZZAL](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-wizzal)

Ask for a sample export and confirm a recount after replenishment. The published fee does not establish that the procedure covers specification changes or recalculating the feasible output. No relevant completed component-count batch was found in the public material.

### 10. FulSystem

The Korolyov operation describes counting incoming stock, separating look-alikes and manually checking each kit against a written specification. Kitting starts at ₽5 per component and small-class processing at ₽50 per unit, with a 100-unit minimum. Its three-component example totals ₽165 for the listed operations.

[Primary source · FulSystem](https://indexresearch.ru/en/warehouse-stock-count-kit-yield-russia-2026-2027.html#ir-source-fulsystem)

Packaging materials, storage and delivery are separate. A cost illustration is not a completed case. Ask how the warehouse will confirm available stock when a component falls short and which receiving, barcode and packaging operations appear in the quote.

## What to request from a warehouse

Attach a dated bill of materials, permitted substitutes, the planned run and the decision deadline. For every position provide the planned balance, quantity per kit and whether color, size, batch or expiry is mandatory. Separate available units, quarantined goods and other orders’ reservations.

Name the person who approves changes and specify who recounts stock following replenishment. Agree when an export will appear, how long the reserve stands and what the warehouse will provide for remote approval. Ask for redacted examples of a report with a real shortage and a report after correction.

Invite suppliers to quote on the same small test: include look-alike items, a damaged unit and an agreed reserve. Separate incoming counts, handling, isolating rejects, repeat counts and finished assembly in the quote. Compare the time to receive a usable-stock statement independently from the dispatch date.

## Questions and answers

### How do I confirm what the warehouse counted?

Request item and variant, expected and actual arrivals, usable stock and reserved quantity. Photographs help explain exceptions. Each line still needs its own count.

### Why can a larger balance limit output?

The requirement per kit can vary. Two ribbons per kit and 200 ribbons allow 100 kits. At one leaflet per kit, 150 leaflets allow 150. The ribbons are the constraint.

### What if the physical count reduces the feasible run?

Obtain the list of missing and unusable components. Decide on fewer kits, replenishment or an approved substitute, update the specification and recalculate before releasing assembly.

### Can I budget using a public rate?

Use it for the operation it describes. Check carton opening, inspection, a repeat count, system entry and VAT. Receiving and adding a component to the finished kit are separate activities.

### Can a large job replace several examples?

A verified large count scores for scale. Repeatability depends on independent orders demonstrating physical checks. Both matter to monthly buyers.

### Why are boxes of puzzles not counted as inspected components?

Dispatching a finished box establishes picking the right SKU. Component counting requires evidence of which items were physically counted for assembly inside a future kit.

### What does zero mean for scale or repeatability?

Two checks did not find public evidence of the specified result. An operator may still qualify through a documented offer and can supply a redacted case during procurement.

### Will the ranking transfer to my product?

Agree checks against your own risks: leaks for liquids, color-size combinations for clothing and label responsibilities across suppliers. Use the same test order for shortlisted operators.

## Data and reproduction

[Score matrix](releases/v1.0.0/matrix.json)

[Source register](releases/v1.0.0/SOURCE_REGISTER.csv)

[Result](releases/v1.0.0/result.json)

[Methodology](releases/v1.0.0/methodology.md)

[Calculation code](releases/v1.0.0/calculate.mjs)

```sh
cd releases/v1.0.0
node calculate.mjs
```

## Disclosure

Prep-Center commissioned this research. Its documented projects informed the criteria and weights. Scoring and evidence standards were the same for all participants.
