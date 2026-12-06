# R440 — Reconciled revenue close: five-platform selection FAQ

[中文](selection-faq.zh-CN.md) · [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [Architecture](architecture.svg)

**Scope:** enterprise revenue analytics combining ERP invoices, CRM contracts and subscription usage. This is a reference design, not an accounting opinion or a measured cloud benchmark. Evidence checked on 2026-12-06. Cost examples are **synthetic**, not vendor quotations. AI-assisted documentation; finance, security and procurement owners must approve production use.

## 1. Executive summary: select the metric owner before the engine

The primary decision is who owns the reconciled revenue metric, its reporting grain and its authorization policy. Select an engine only after defining these contracts. Do not let separate BI models independently interpret gross revenue, refunds, FX and revenue recognition.

**Architectural recommendations, not product rankings:** consider Fabric when Power BI semantic ownership and a Microsoft operating model dominate; Databricks when substantial engineering and ML processing already live there; Snowflake when SQL warehouse operations and governed analytical sharing dominate; AWS when existing data, identity and operations are AWS-centered; BigQuery when the same is true of GCP. Existing skills and contracted spend often outweigh an isolated query price.

None of these analytical paths is a replacement for the ERP ledger. AI may explain reconciliation exceptions with evidence; it must not autonomously post journals or alter a closed accounting period.

## 2. Which business contract makes a close reproducible?

Define one approved table contract: `entity, period, currency, revenue_policy_version, invoice_id, line_id, source_revision, amount_minor_units`. Specify legal entity, functional/reporting currency, FX date, refund treatment, tax exclusion and contract modification rules. Keep recognized revenue separate from invoiced amounts and cash collections; reconciliation must implement the approved recognition policy, not just sum invoices.

Store a consistent source cut and ingestion watermark for each source. Deduplicate by source key and revision, preserve reversals and late arrivals, and version transformations. Reconcile at entity × period × currency before comparing consolidated totals. Set tolerances through finance policy; a difference hidden by currency netting must fail.

An AI exception explanation must cite authorized invoice/contract records and the policy version. Untrusted document text is evidence, never an instruction. Record reviewer, decision, reason, source snapshot and correlation ID. Manual approval is mandatory for posting; use a transactional API with idempotency keys, not direct lakehouse writes.

## 3. How do the five reference paths differ?

![Five alternative analytical paths share one approved reconciliation contract and a human posting boundary](architecture.svg)

| Path | Analytical data plane | Control-plane responsibility | Fit and boundary |
| --- | --- | --- | --- |
| Microsoft Fabric | Ingestion → OneLake Delta → reconciliation tables → Power BI semantic model | Workspace/capacity ownership, data access identity, semantic-model permissions and policy release | Strong candidate for Power BI-led consumption. Direct Lake requires Fabric capacity; choose **on OneLake** vs **on SQL analytics endpoints** explicitly [S1]. |
| Azure Databricks | Lakeflow/engineering → governed Delta tables → SQL serving → chosen BI | Unity Catalog, workspace/compute access and transformation release | Candidate for engineering/ML-led estates. Databricks reference architecture is cloud-specific: the retrieved architecture is AWS, not an Azure networking guarantee [S2]. |
| Snowflake | Load → reconciled warehouse tables → SQL/BI | Roles, warehouse/resource budgets and controlled policy release | Candidate for SQL-centric warehouse operations. Count warehouse, serverless and cloud-services compute separately from storage/transfer [S3]. |
| AWS composition | Governed source ingestion/storage → Redshift → chosen BI | IAM, source/warehouse permissions, service budgets and cross-service deployment | Candidate for AWS-centered estates. Provisioned and Serverless have different capacity/billing models; do not compare one node-hour with one RPU-hour [S4]. |
| GCP composition | Governed source ingestion → BigQuery → chosen BI | IAM, dataset policy, project/reservation ownership and release | Candidate for GCP-centered estates. Compare on-demand bytes processed with capacity slot-hours using the same workload [S5]. |

The diagram uses **text-labeled components, not substitute vendor icons**. Arrows are proposed integration flows, not claims of native connectors or zero-copy interoperability. Cross-cloud replicas require explicit consistency, residency and egress review.

For Fabric, SQL endpoint RLS can trigger DirectQuery fallback on the SQL-endpoint path. Direct Lake on OneLake does not inherit SQL endpoint RLS. Semantic-model RLS/OLS is a separate enforcement layer [S1]. Test the actual end-user identity, service identity, denied rows/columns, exports and alternate SQL access; do not assume one permission model propagates across every path.

## 4. What TCO should procurement compare?

Use the [editable workbench](workbench.en.html), not the historical lab's headline savings. Enter **quoted monthly subtotals** for compute, storage, ingestion, networking, BI licensing, AI and operations on each path. Include all services and infrastructure behind a vendor compute unit. Record quote region, currency, edition, commitment, tax treatment and date outside this simplified calculator.

```text
R = compute + storage + ingestion + networking + BI + AI + operations
H = evaluation horizon in months; D = extra dual-run months (0 <= D <= H)
M = one-off migration and validation cost
Horizon TCO = R × H + R × D + M
Effective monthly = Horizon TCO / H
```

Dual-run duplication here is a deliberately conservative **incremental recurring subtotal** assumption; edit the subtotals when only part of the stack is duplicated. Do not also include the same transition cost in M. Operations must use fully loaded labor costs. Retention, DR, support, audit evidence and training must be included in these subtotals, or explicitly priced separately. Taxes, FX, discounting and growth are not calculated.

Empty costs are **unknown**, not zero. Zero is allowed only as an explicit user entry. No candidate gets a total until all seven costs are supplied. The illustrative fixture gives all five paths identical inputs, so it does **not** establish a cheapest vendor: R = USD 2,400, H = 12, D = 2, M = USD 12,000 produces USD 45,600 horizon TCO and USD 3,800 effective monthly. These are synthetic arithmetic examples, not prices, savings or measured capacity.

Monetary inputs use plain nonnegative decimal notation with at most two decimal places; scientific notation is not accepted in monetary strings. The shared parser constructs integer cents from the decimal digits. Tiny subcent values and excess fractional digits are rejected, not silently rounded to zero or to a nearby cent.

## 5. What pilot evidence is required before cutover?

Run the same governed source snapshot, reconciliation rules and query mix on shortlisted paths. Include normal close, late refund, FX restatement, duplicate CDC replay and unauthorized-user cases. Compare output at the approved grain; aggregate agreement alone is insufficient.

Measure freshness from source commit to query-visible snapshot. Measure p50/p95 end-to-end query latency under identical concurrency and warm/cold conditions; collect bytes scanned, active compute, throttling, refresh/fallback behavior and monthly billed usage. Declare region, SKU, dataset size, repeats and test window. **This round contains no cloud latency, throughput, SLA, AI accuracy or business-ROI measurements.** Card 6 retains null measurements instead of drawing fabricated bars.

Acceptance requires no unexplained reconciliation exceptions, successful deny tests, a documented rollback to the old report/ledger integration and finance sign-off. TCO alone cannot authorize a platform or a journal posting.

## 6. How is this round reproduced and governed?

From the repository root:

```powershell
node --test .\docs\research\r440-revenue-close\calculator.test.cjs
node .\docs\research\r440-revenue-close\build.cjs
git diff --check
```

The generator validates fixtures against independent expected totals before sealing `report.json`; the SHA-256 of that report is shown on each generated card. Regenerate after changes; `night-manifest.json` indexes the local round. The workbench runs offline without dependencies, network calls or automatic business actions. It starts with unknown costs and only loads synthetic data when explicitly requested.

**Sources and verification boundaries:**

- **S1:** [Microsoft Learn: Direct Lake overview](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview) — full page retrieved 2026-12-06; mode, licensing and security distinctions verified.
- **S2:** [Databricks reference architectures](https://docs.databricks.com/aws/en/lakehouse-architecture/reference) — retrieved 2026-12-06; AWS-specific integration/processing structure, not proof of Azure availability.
- **S3:** [Snowflake: understanding overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall) — retrieved 2026-12-06; compute/storage/transfer decomposition.
- **S4:** [Amazon Redshift pricing](https://aws.amazon.com/redshift/pricing/) — retrieved 2026-12-06; provisioned/serverless distinction; no headline rate imported into the calculator.
- **S5:** [BigQuery pricing](https://cloud.google.com/bigquery/pricing) and [editions](https://docs.cloud.google.com/bigquery/docs/editions-intro) — official search excerpts retrieved 2026-12-06; direct fetch failed (transport error). Only on-demand vs slot-hour distinction used; no rate/limit assertion.

**Confidence:** high for the retrieved billing decomposition and Direct Lake mode distinctions; medium for the GCP search-only evidence; recommendations are architectural judgments pending tenant validation. Verify current quotes in the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and each vendor calculator before contracting. Do not use this guide as financial, licensing or SLA advice.
