# R456 · Sales scenarios: a 60% pipeline weight is not a native predictive forecast

**Finding:** The synthetic basket combines $10,000 closed-won amount with a 60% assumption on $50,000 open amount, producing a $40,000 sales scenario and a $10,000 gap to target. One more weight point changes the scenario by $500, not the probability that a specific deal will close.

Provenance: **synthetic**, `independently_reproduced=false`. [Uniform-weight scenario/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No live opportunities, native rollup/adjustment, predictive-scoring model, accounting posting or seller evaluation was used.

## 1. What business decision does this support?

Sales operations and finance want a transparent aggregate what-if view under explicitly stated assumptions, not a seller ranking or a claim of calibrated forecast accuracy. Closed-won opportunity amounts, open-pipeline amounts, forecast categories, quotas, manual adjustments and native predictions are different measures. CRM won amounts are not proof of accounting recognition or cash collection.

This page applies **one uniform scenario weight to one approved open basket**, then adds a disjoint approved won basket. It does not use per-opportunity probabilities, independently trained models, category-specific confidence or future new-deal generation.

## 2. What is the source and semantic contract?

Agree one opportunity/snapshot ID scope, forecast period and cutoff, hierarchy/owner/territory, won/open disjointness, exclusions, deduplication, target version, currency/FX rule and scenario-weight owner. Do not aggregate the same opportunity twice through hierarchy or ownership joins. Native rollup timestamps, direct/indirect adjustments and predictive recalculation timestamps must remain distinct.

Dynamics 365 Sales uses different column types: Rollup, Calculated, Simple and Hierarchy related. Option sets define rollup columns, while a Simple column can hold uploaded quota/target data [1]. A derived total or a uniform weight is therefore not automatically the native Committed column.

If a forecast column uses field-level security, the documented forecasting system user needs authorized read access in the field security profile; otherwise the column has no data [1]. This is a security-owner configuration boundary, not a reason to treat missing data as zero or broaden access casually.

## 3. How do manual adjustments and native prediction differ?

Native forecast adjustments can be direct or propagated through hierarchy, and the system-calculated value is separate. Adjustable columns must be configured; hierarchy limits still apply even when a security role provides access [2]. Keep adjustment provenance, note, actor and as-of state rather than hiding outdated opportunities behind an unexplained total.

Native predictive forecasting requires configured predictive opportunity scoring and premium forecasting/licensing. It uses historical close rates and pipeline trajectory and can include predicted-from-new amounts, which this uniform open-basket scenario does not model. Insufficient data leaves the Prediction column empty with an error, not a fabricated zero [3].

Current documentation states predictive recalculation occurs every seven days and cannot be manually triggered [3]. Do not equate a freshly refreshed analytical snapshot with a freshly recalculated native prediction. No native score, calibration or predictive forecast was reproduced here.

The product's documented use restriction excludes employment-impact decisions such as compensation, rewards, seniority and rights [4]. This asset likewise produces aggregate scenario review only, no individual employee or customer action.

## 4. How should the five paths be selected?

| Candidate | Reference scenario path | Fit / validation boundary |
|---|---|---|
| Microsoft Fabric | Approved Sales/forecast snapshots → category/adjustment facts → semantic scenario BI | Microsoft-centered sales/finance reporting; preserve native column types, as-of timestamps and separate analytical access. |
| Azure Databricks | Approved opportunity/history feeds → temporal scope and attribution → scenario BI | Complex multi-source histories and hierarchy joins; deduplicate baskets and keep assumptions separate from learned predictions. |
| Snowflake | Approved CRM/target extracts → governed sales snapshot warehouse → BI | Warehouse-centered pipeline reporting; maintain target/currency/hierarchy versions and adjustment lineage. |
| AWS composition | Approved CRM exports → lake/warehouse scenario facts → approved BI | AWS-centered enterprise platform; quote source transfer, identity/semantic governance and model ownership separately. |
| GCP composition | Approved CRM exports → analytical sales snapshots → approved BI | GCP-centered platform; verify authorized transfers, scope/currency reconciliation and separate BI/model costs. |

These are proposed compositions, not equivalent native forecast engines, connectors, verified regions or licenses. No platform makes a scenario assumption a measured probability.

## 5. What does the calculator verify and what belongs in TCO?

Money is nonnegative same-scope USD parsed as exact cents. The uniform scenario weight is a whole percentage `0..100`, not a confidence score. `weighted open cents = round-half-up(open cents × weight/100)` **once at basket level**; `scenario = won + weighted open`; `target gap = target − scenario`. This local rounding is not a claimed native per-line/rollup rounding policy.

Use plain decimal monetary inputs with at most two fractional digits. The shared digit-based parser rejects tiny subcent values rather than treating them as zero; scenario half-cent rounding occurs only after valid input parsing.

The sealed 60%/61% cases produce $40,000/$40,500 scenarios. Zero weight keeps only the won basket; 100% includes the full open basket. Negative target gaps remain visible. Blank/null is not zero. Failed/unknown scope or currency-period evidence blocks or leaves review incomplete; valid arithmetic still needs scenario-owner review, not a native forecast update or accounting approval.

Quote seven monthly USD subtotals: compute, storage, ingestion, networking, BI, AI and operations. Include source/premium forecasting licenses where selected, snapshot/adjustment history, currency/semantic reconciliation, controlled access, scenario review and separately validated predictive models. `TCO = R × (H + D) + M`; dual run duplicates the full recurring subtotal. Tax, FX, discounting and growth are excluded. Zero cost cannot repair failed scope. No prices, forecast uplift or vendor ranking were measured.

## 6. What acceptance evidence is required?

Require the signed won/open/period/hierarchy/currency/target contract; duplicate/omitted/lost/reopened opportunity cases; native rollup/adjustment reconciliation; missing secured columns; zero/100% and half-cent tests; scenario assumption ownership; authorized aggregate BI; and separate predictive eligibility, history, recalculation and evaluation evidence if prediction is in scope.

Sales operations, finance, security and analytics/procurement owners sign their boundaries. Native prediction, win-probability calibration and cloud latency remain null; an empty prediction is never a zero forecast.

**Sources — accessed 2026-12-07:** [1] [Forecast layout/columns](https://learn.microsoft.com/dynamics365/sales/choose-layout-and-columns-forecast), full fetch for column types, option sets and field-security system-user dependency; [2] [Forecast adjustments](https://learn.microsoft.com/dynamics365/sales/adjust-values-in-forecast), fetched direct/indirect/calculated and hierarchy boundaries; [3] [Predictive forecasting](https://learn.microsoft.com/dynamics365/sales/analyze-revenue-outcome-using-predictive-forecasting), full fetch for prerequisites, empty predictions, components and recalculation; [4] [Sales forecasting purpose](https://learn.microsoft.com/dynamics365/sales/project-accurate-revenue-sales-forecasting), fetched usage restrictions.

**Confidence:** High for local cents arithmetic and cited product boundaries; medium for platform composition pending source/region/access validation. **Verified on 2026-12-07:** confirm current contracts, service eligibility, licenses and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
