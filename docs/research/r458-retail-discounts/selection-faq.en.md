# R458 — Retail discount analytics: price basis is not rule eligibility

**Scope:** retail merchandising, finance and Commerce architecture selection. Official sources fetched 2026-12-07. Examples are **synthetic**, not live carts, vendor quotes, native-engine benchmarks or customer price commitments. AI-assisted reference design; merchandising, Commerce, finance and security owners must accept production use.

## 1. What business decision does this support?

Compare declared discount assumptions without treating an analytical price as a valid checkout result. Native Commerce distinguishes company-level **concurrency control model**, company-level **Discount compound behavior**, and each discount's **concurrency mode** and priority [S1–S3]. These are not interchangeable settings.

For a $100 product, the official compound-behavior example gives $72 for sequential 10%/20% compounding and $70 for applying both discounts to the original price [S1]. The local fixtures reproduce this arithmetic only; they do not reproduce eligibility, engine ordering or checkout rounding. Fabric is a candidate for a Power BI-led estate; Databricks for engineering-heavy pipelines; Snowflake for SQL-led reporting; AWS/Redshift or GCP/BigQuery for their respective cloud-centered operations. These are architecture recommendations, not vendor rankings.

## 2. What is the minimum pricing evidence contract?

Retain `channel, customer_scope, item_variant, quantity, uom, currency, price_group_set, effective_time, coupon_evidence, discount_ids, rule_revision, concurrency_model, compound_behavior, concurrency_mode, pricing_priority, base_price_basis, native_trace, rounding_contract, release_scope`. Separate base price, line discount, total discount, tax, freight, fees and finalized tender.

Native status/currency/UoM settings filter candidates, while concurrency mode and priority control consideration/application. Native transactions consider discounts in the same currency; coupon-required discounts need coupon/barcode evidence; **Match all associated price groups** changes eligibility [S2]. A global lowest calculated price is not proof that a customer, channel, item or coupon is eligible.

## 3. How do five reference architectures preserve native authority?

![Five alternative analytics paths preserve Commerce rule/context traces before authorized price-scenario BI; checkout remains native](architecture.svg)

| Path | Proposed data plane | Control-plane ownership / fit |
| --- | --- | --- |
| Microsoft Fabric | Approved Commerce/rule extracts → scenario facts → semantic model → authorized merchandising BI | Candidate for Power BI-led operations; Commerce owns executable rules. |
| Azure Databricks | Approved traces/rules → versioned transformation tables → SQL/BI | Candidate for engineering-heavy replay; retain order and rounding lineage. |
| Snowflake | Approved price/rule/context facts → governed SQL → BI | Candidate for SQL-led analysis; enforce scope and context versions. |
| AWS / Redshift | Approved extracts → warehouse scenario facts → SQL/BI | Candidate for AWS operations; account for ingestion and serving ownership. |
| GCP / BigQuery | Approved extracts → analytical scenario facts → SQL/BI | Candidate for GCP operations; retain source/eligibility evidence. |

These are proposed alternative paths, not live deployments or performance comparisons. AI may explain authorized rule traces, but must not invent eligibility, edit discounts, submit carts or override native checkout prices.

## 4. What TCO should procurement compare?

Use the [offline workbench](workbench.en.html) for monthly quoted compute, storage, ingestion, networking, BI, AI and operations, plus H evaluation months, D extra dual-run months and M one-off migration/validation. `TCO = sum(monthly subtotals) × (H + D) + M`; H is 1–120 whole months, D is 0–H. Dual run duplicates the complete recurring subtotal; do not duplicate that transition cost in M.

Include price/rule history, channel synchronization evidence, authorized trace retention, native cart parity testing, promotion-calendar operations and owner review. Missing prices/costs are unknown, explicit zero is valid. Money uses plain nonnegative decimal inputs of at most two fractional digits, converted to integer cents. Tax, FX, discounting and growth are outside this simplified TCO. No vendor receives a fabricated capacity, price, savings, latency or conversion-uplift claim.

## 5. What does the local calculator establish—and omit?

The tool takes one approved base amount, two whole `0..100` percentage assumptions and an explicit **local** mode: ordered sequential A→B, both percentages against the original base, or lowest of the two single-discount scenarios. Sequential mode rounds half-up to a cent **after each stage**; original-base and single-discount candidates round at their respective local calculation. Original-base assumptions summing above 100% are rejected, not clamped. These are local contracts, not claims about native line/cart rounding or eligibility.

Small amounts expose order dependence under staged rounding: three cents discounted 50% then 20% produces two cents locally; reversing those stages produces one cent. Do not silently reorder stages or infer that real Commerce behaves identically. Failed rule/context evidence blocks review; unknown evidence is incomplete. Even a zero scenario price or zero analytics TCO never approves a free product or a customer offer.

Native **Exclusive**, **Best price** and **Compounded** behavior depends on the company concurrency model and priorities. Current pricing settings also include configurable exclusive-threshold competition and separate manual-line/system versus manual-total-discount behavior [S1–S3]. Do not assume all thresholds are always evaluated last, all compounded discounts are sequential, or a local single-best scenario reproduces native Best price. Native quantity/mix-and-match/threshold allocation, tax, coupons and channel sync are outside this model.

## 6. What acceptance evidence and source boundaries are required?

Replay enabled/disabled and stale channel rules, currency/UoM mismatch, price-group match-all, absent/present coupon, exclusive versus competing discounts, both compound behaviors, both concurrency models, priority changes, threshold competition, manual discount interaction and smallest-cent rounding cases. Record native engine/version, context, source sync, applied-discount trace, line/cart rounding and authorized output. Compare item allocation and final totals against native carts; aggregate agreement alone is insufficient.

No live cart was submitted, discount rule changed or customer offer issued. Native discount data editing/enabling/synchronization has operational effects [S2]; do not change production parameters merely to match a local formula.

**Sources — fetched 2026-12-07:**

- **S1:** [Pricing settings](https://learn.microsoft.com/dynamics365/commerce/price-settings) — separate concurrency/compound controls, $72/$70 example, exclusive-threshold competition and manual discount interactions.
- **S2:** [Retail discounts](https://learn.microsoft.com/dynamics365/commerce/retail-discounts-overview) — eligibility filters, currency, coupons, price groups, status and concurrency properties.
- **S3:** [Apply multiple Retail discounts](https://learn.microsoft.com/dynamics365/commerce/dev-itpro/apply-multiple-retail-discounts) — concurrency models, priority and discount-type ordering; interpret examples with current S1 parameter conditions.

**Confidence:** high for the cited setting distinctions; actual cart parity, rounding and cloud suitability remain unverified. Product rules/licensing change; confirm current documentation and procurement quotes before commitments.
