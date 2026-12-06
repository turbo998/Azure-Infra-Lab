# R451 · Subscription retention: 110% NRR can coexist with 80% GRR

**Finding:** The synthetic starting cohort retains 80% of its recurring base before expansion, while expansion brings NRR to 110%. New-customer revenue is excluded from both. Keep recurring cohort metrics separate from native accounting revenue and individual churn prediction.

Provenance: **synthetic**, `independently_reproduced=false`. [Exact-cents cohort/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No live contracts, native Finance calculation, churn-model run, cancellation, renewal offer or customer activation.

## 1. What business decision does this support?

A SaaS/subscription finance and customer-success team wants a defensible starting-cohort view of recurring revenue losses and expansion. GRR excludes expansion; NRR includes it [1]. Neither is customer/logo retention, cash collection, a forecast of individual churn, profitability or proof of product-market fit.

The synthetic example starts at $10,000 monthly-normalized recurring revenue, loses $500 to contraction and $1,500 to attributed churn, then gains $3,000 expansion from the starting cohort. Gross retained base is $8,000; ending cohort recurring amount is $11,000. $2,000 of new-customer revenue is tracked as excluded, not used to inflate the retention numerator.

## 2. What source contract must be signed?

Define customer/subscription identity, starting-cohort membership, baseline/cutoff, monthly normalization, currency/FX policy, discounts/credits/tax and one-off exclusions, reactivation/free-plan policy and nonoverlapping loss/expansion attribution. Event gross turnover can exceed the starting base; this narrow planner requires **starting-base attributed** contraction/churn losses that do not exceed that base, not unrestricted event sums.

Dynamics 365 Finance Subscription billing includes recurring contract billing, revenue/expense deferrals and multiple-element allocation, and the system bills and recognizes revenue at line level [2]. Do not substitute a generic GRR/NRR total for its originating documents, allocation or recognized ledger values.

Current documentation describes Subscription billing as incompatible with the separately named **Revenue recognition** feature [2]. This is a configuration/migration boundary, not an instruction to disable production functionality for an analytics project. Finance owners validate the actual application configuration and accounting policy.

## 3. How are data, AI and customer action separated?

Approved source extraction preserves contract/customer IDs, billing/cancellation/amendment events, source currency, recurring normalization and cohort versions. Curated recurring movement attribution feeds the selected analytical platform and scoped semantic BI. The owner reconciles the result to approved source views; this page does not alter a contract or ledger.

Customer Insights - Data's subscription churn model is a separate prediction capability with subscription history, activity, semantic mapping, time-based churn definitions and data prerequisites [3]. A historical GRR/NRR ratio does not reproduce its `ChurnScore` or per-customer label. No model was run, and predicted churn probability, model accuracy and live latency remain null.

An authorized owner may review a customer-success action under the approved access/consent workflow. Neither an aggregate ratio nor a predicted label authorizes a renewal discount, cancellation or customer message.

## 4. How should the five paths be selected?

| Candidate | Reference serving path | Fit / validation boundary |
|---|---|---|
| Microsoft Fabric | Approved Finance/CRM exports or eligible integration → recurring cohort → semantic BI | Microsoft-centered finance/customer-success reporting; validate exact tables, normalization, identity and separate analytical access. |
| Azure Databricks | Approved contract/activity events → curated lakehouse attribution → BI | Multi-source event/version/identity complexity; do not infer cohort attribution from raw billing events alone. |
| Snowflake | Approved source exports → governed recurring warehouse → BI | Warehouse-centered cohort reporting; preserve currency/period/cohort versions and new-customer exclusion. |
| AWS composition | Approved exports → lake/warehouse recurring view → BI | AWS-centered enterprise platform; quote source movement, identity governance and operational ownership. |
| GCP composition | Approved exports → analytical recurring view → BI | GCP-centered enterprise platform; verify authorized transfers, semantic scope and separate BI charges. |

These are candidate compositions, not equivalent native connectors, verified regions or vendor rankings. No platform repairs an unknown currency/period mapping or makes recurring amounts identical to accounting revenue.

## 5. What does the calculator verify and what belongs in TCO?

All monetary inputs are same-period normalized USD amounts, parsed as exact cents. `gross retained = start − contraction − churn`; `ending cohort = gross retained + expansion`; `GRR = gross retained/start`; `NRR = ending cohort/start`. New-customer amount is explicitly excluded. GRR cannot exceed 100% under this attribution; NRR can. The zero recurring base yields null rates even when ending cohort amount is positive. Blank/null is not zero.

Failed/unknown cohort or currency-period evidence blocks or leaves review incomplete. Valid rates still require revenue-owner cohort review; there is no industry threshold, native accounting approval or customer activation.

Fill seven monthly USD subtotals: compute, storage, ingestion, network, BI, AI and operations. Consistently include source application allocation/support, contract history, semantic normalization/FX work, access controls and analyst review. `TCO = R × (H + D) + M`; dual run conservatively duplicates the full recurring subtotal. Excludes tax, FX, discounting and growth; no real prices, savings or revenue uplift were measured.

## 6. What acceptance evidence is required?

Require the signed cohort/currency/period/credit/normalization contract, source recurring-to-ledger reconciliation boundaries, amendment/cancellation/reactivation cases, attributed losses versus event turnover, null/zero baseline tests, retained history and source-to-semantic access evidence. Separately validate any native prediction and owner action. Revenue/finance, customer success, security/privacy, analytics and procurement approve their respective scope.

**Sources — accessed 2026-12-07:** [1] [Stripe: Gross revenue retention](https://stripe.com/en-cn/resources/more/gross-revenue-retention-what-it-is-how-to-calculate-it-and-what-it-can-tell-businesses), first-party fetched definitions and explicit starting-MRR GRR/NRR formulas; no industry benchmarks reused; [2] [Dynamics 365 Finance Subscription billing overview](https://learn.microsoft.com/dynamics365/finance/accounts-receivable/subscription-billing-summary), full fetch covering modules, line-level billing/recognition and feature compatibility; [3] [Predict subscription churn](https://learn.microsoft.com/dynamics365/customer-insights/data/predict-subscription-churn), fetched prerequisites, semantic/time definitions and separate model output.

**Confidence:** High for exact cohort arithmetic and cited product boundaries; medium for cross-platform composition pending source/region/access validation. Native accounting and churn predictions are not reproduced. **Verified on 2026-12-07:** confirm current contracts, documentation, licensing and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
