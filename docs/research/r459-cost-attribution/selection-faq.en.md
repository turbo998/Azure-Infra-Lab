# R459 — Analytics FinOps: attributed activity is not the complete bill

**Scope:** enterprise analytics product owners, finance and FinOps. Official evidence accessed 2026-12-07; Google evidence is search-only because full fetch failed at transport level. Examples are **synthetic**, not live bills, contracted rates, savings or measured benchmarks. AI-assisted architecture guidance; finance, platform and security owners must accept production use.

## 1. What decision does this architecture support?

Separate **provider billing**, **activity attribution**, **owner allocation policy** and **chargeback posting**. A query/workspace usage metric is not automatically the complete net invoice. Normalize billing period, currency, region, meter/SKU, reservation/commitment treatment, corrections and included cost categories before comparing Fabric, Databricks, Snowflake, Redshift or BigQuery.

Fabric bills include compute and separate storage meters; reserved capacity has a separate reservation meter, and usage correlation requires matching the billing period [S1]. Fabric's compute report distinguishes billable/nonbillable usage and CU(s) from duration [S2]. A CU-share chart is not permission to allocate storage, AI, networking, licensing and all operations with the same denominator.

## 2. What is the minimum cost attribution contract?

Retain `billing_period, currency, service, region, meter_or_sku, pricing_mode, contract_version, invoice_revision, usage_revision, correction_type, workload_owner, tag_revision, eligible_usage_definition, normalization_quantum, allocation_policy_version, residual_owner, release_scope`. Reconcile gross, discounts, credits, taxes and net billed amounts separately; the local positive cost bucket does not ingest negative credits or raw signed correction records.

Azure Databricks usage corrections include a negative **RETRACTION** and corrected **RESTATEMENT**; dropping all non-ORIGINAL records loses the correction [S3]. Its **Beta** attributed-cost table currently covers SQL warehouse queries, is regional, estimates active usage and excludes unattributed time; list-cost fields are estimates, not a complete contracted net bill [S4]. Do not equate its scope with the globally routed billable-usage table.

## 3. How do five reference architectures differ in evidence scope?

![Five provider-native billing/usage paths feed a governed cost ledger; residuals and posting approval remain explicit](architecture.svg)

| Path | Native evidence and proposed data plane | Selection / acceptance boundary |
| --- | --- | --- |
| Microsoft Fabric | Cost Management meters + Capacity Metrics → versioned cost/usage facts → authorized FinOps BI | Good candidate for an existing Power BI estate; distinguish compute/storage/reservation and billable usage [S1–S2]. |
| Azure Databricks | `billing.usage` + corrections + optional Beta `attributed_cost` → owner/tag facts → SQL/BI | Engineering-heavy candidate; SQL query attribution is regional and estimated, with unattributed cost retained [S3–S4]. |
| Snowflake | Warehouse/account meters + `QUERY_ATTRIBUTION_HISTORY` → governed cost facts → SQL/BI | SQL-led candidate; idle, storage, cloud services and other exclusions require reconciliation; Adaptive Warehouse jobs use a different view [S5]. |
| AWS / Redshift | Serverless billing/storage + usage events → cost/owner facts → SQL/BI | AWS-centered candidate; transaction completion affects metering and storage/data transfer remain separate [S6]. |
| GCP / BigQuery | Approved billing data + JOBS usage fields → cost/owner facts → SQL/BI | GCP-centered candidate; search verified billed-byte/slot-ms field references only. Validate billing-mode interpretation before adoption [S7]. |

These are proposed alternative architectures, not deployed price/performance rankings. Sensitive billing identities and tags require analytical authorization; AI can explain authorized variances, not post allocations or purchase capacity.

## 4. What TCO should procurement compare?

The [offline workbench](workbench.en.html) keeps allocation separate from monthly quoted compute, storage, ingestion, networking, BI, AI and operations. `TCO = sum(monthly subtotals) × (H + D) + M`, where H is 1–120 whole months, D is 0–H extra dual-run months and M is one-off migration/validation. Dual run duplicates the complete recurring subtotal; do not duplicate the same transition cost in M.

Include billing-export retention, correction replay, owner/tag maintenance, unassigned costs, licensed serving, audit evidence and owner review. Use actual contracts/quotes, not list-price estimates or a query-only subtotal. Missing is unknown; explicit zero is valid. Money uses plain nonnegative decimal notation with at most two fractional digits and integer cents. Tax, FX, discounting and growth are outside this simplified TCO. No vendor is assigned fabricated prices, savings, capacity or measured latency.

## 5. What does the local allocation calculator establish?

For **one approved nonnegative billed cost bucket**, declare total eligible usage quanta and two nonoverlapping workload shares as whole normalized units. Raw fractional CU/DBU/slot metrics must first follow an approved normalization contract; these units are not dollars or a cross-vendor performance scale. Reject missing/fractional/overlapping units. The local policy is `floor(billed cents × workload units / total units)` for each workload, with **all remaining cents explicitly retained** by a residual owner. Integer products use BigInt so large values do not lose cent precision.

Residual includes unassigned usage and rounding; it is not automatically all idle cost. One cent split over two equal workloads allocates zero cents to each and retains one residual cent—rather than creating two billed cents. Explicit zero eligible usage leaves the entire billed bucket residual and coverage null; it does not erase a positive invoice. Failed invoice/coverage evidence blocks review, unknown evidence is incomplete, and zero TCO cannot approve chargeback.

This is a transparent local allocation policy, not provider-native query attribution, fair-share certification, accounting posting or an approved employee/team performance measure. Alternative residual redistribution requires a separately approved policy; the tool never silently spreads it.

## 6. What acceptance evidence and source boundaries are required?

Replay invoice period boundaries, regional/meter changes, reservations, credits, retractions/restatements, missing/changed tags, parent/child workloads, idle intervals, nonbillable activity, smallest-cent splits and denied users. Compare category-level bills, native activity, allocated amounts and explicit residuals; equal allocated totals alone do not prove correct ownership.

Snowflake query attribution excludes warehouse idle and multiple noncompute categories, has delayed data, omits some short queries and excludes Adaptive Warehouse jobs [S5]. Redshift Serverless records usage after transaction completion/rollback/stop; cancelled/system/connection-health queries can still incur usage, and storage/transfer costs are separate [S6]. Do not blindly alter production connection or optimization settings to make telemetry resemble a bill.

**Sources — accessed 2026-12-07:**

- **S1:** [Fabric Azure billing](https://learn.microsoft.com/fabric/enterprise/azure-billing) — fetched meter, storage, reservation and period-correlation boundaries.
- **S2:** [Fabric compute metrics](https://learn.microsoft.com/fabric/enterprise/metrics-app-compute-page) — fetched billable/nonbillable, CU(s), duration and carryforward distinctions.
- **S3:** [Databricks billable usage](https://learn.microsoft.com/azure/databricks/admin/system-tables/billing) — fetched usage scope and correction fields; search confirmed retraction/restatement semantics.
- **S4:** [Databricks attributed cost](https://learn.microsoft.com/azure/databricks/admin/system-tables/attributed-cost) — fetched Beta, SQL-only, regional and estimated active/unattributed scope.
- **S5:** [Snowflake query attribution](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history) — full fetch of compute exclusions, latency/coverage and Adaptive Warehouse boundary.
- **S6:** [Redshift Serverless billing](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-billing.html) — fetched transaction, storage/transfer and connection-health billing notes.
- **S7:** [BigQuery JOBS view](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs) — official search-only field evidence; full-page fetch transport failed. No production billing-mode equivalence is claimed.

**Confidence:** high for fetched Microsoft/Snowflake/AWS boundaries; medium for Google field references and unverified production suitability. Pricing/editions/features change; recheck current documentation, contracts and the Azure Pricing Calculator before commitments.
