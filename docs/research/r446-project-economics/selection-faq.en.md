# R446 · Project portfolio economics: forecasts do not revise an approved budget

**Finding:** Included actual cost plus remaining forecast can expose project overrun or margin erosion, but a dashboard cannot revise a baseline, recognize accounting revenue or authorize staffing/billing. The selection decision is the governed project-to-finance data contract, then the analytics/BI platform.

Provenance: **synthetic**, `independently_reproduced=false`; a deterministic single-project planning model, not the native Dynamics forecasting algorithm or a cloud benchmark. [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). AI-assisted reference guide.

## 1. What business decision does this support?

A professional-services PMO needs to see project forecast-to-complete cost, included-cost budget variance and projected margin alongside approved baseline versions. Finance defines the included transaction classes, recognition/cutoff, currency and project grain. The PMO supplies remaining-scope forecasts; the sponsor approves baseline changes.

Do not mix cumulative actuals with an all-in completion forecast and add them again. In this local model, remaining forecast **excludes** the included actuals already counted. Commitments, accruals, taxes, credits, overhead allocation, FX and revenue recognition are outside the simplified model and must be included by an approved production semantic contract where applicable. No personal staffing or customer records are used.

## 2. What is the reference architecture and authority boundary?

Project Operations/ERP records supply approved budget versions, included actuals and remaining/revenue forecasts. Controlled ingestion produces project/cutoff/baseline snapshots; the selected analytical engine reconciles those snapshots, then certified semantic models feed PMO and finance reports. An AI narrative may explain a variance using authorized evidence, but cannot alter the approved budget, post a journal or change a resource assignment.

Microsoft's resource-nonstocked ERP-integrated Project Operations documentation puts project budget creation, approval, revision and tracking in Dataverse; approved budgets can transfer to finance and operations forecasts [1–2]. This does not make every deployment or transaction an identical schema. Confirm deployment type, relevant tables and approved transaction classes before joining.

For the Fabric path, Link to Fabric is a documented Dataverse analytics integration [3]. Record selected tables, sync status, connection identity, workspace/capacity permissions and the actual sync engine. Do not parse generated lakehouse display names as stable IDs. Do not unlink/relink to repair a production sync connection: the documentation says unlinking removes the lakehouse and shortcuts; connection update and supported migration workflows are separate.

## 3. How do five candidate platform paths differ?

| Candidate | Useful fit | Selection boundary |
|---|---|---|
| Microsoft Fabric | Dataverse-led estate, certified Power BI metrics and integrated analytics ownership | Validate Link to Fabric prerequisites, source table scope, actual sync mode, OneLake/model access and distribution licensing. Source approval workflow stays in Project Operations/ERP. |
| Azure Databricks | Existing lakehouse engineering and governed project data products | Validate the licensed source extraction path and supported Azure connectors/regions; own transformations and BI integration. Retrieved Databricks SQL evidence is AWS-specific, not Azure certification. |
| Snowflake | Existing warehouse/finance reporting and workload isolation | Quote source replication, warehouse/serverless consumption and BI separately; reconcile finance/project grain rather than assuming source approval semantics transfer. |
| AWS composition | Existing AWS data ownership and a supported ERP extraction contract | Quote ingestion, analytical serving and BI separately; validate source API/export limits and identity mapping. |
| GCP composition | Existing GCP analytical/semantic estate and supported extraction | Quote ingestion, query engine and BI platform/users separately. GCP evidence here is official search-excerpt coverage; source connector/region support is unverified. |

These are alternative reference compositions, not proof of automatic connectors, equivalent authorization or lower cost. The SQL/BI bill-of-materials distinctions and official sources are carried from [R445](../r445-bi-distribution/selection-faq.en.md).

## 4. What exactly does the local calculator compute?

All monetary inputs are nonnegative USD amounts, at most two decimal places, with a positive approved cost budget and a common cutoff/version. `EAC = included actual cost + remaining cost forecast`; `budget variance = EAC − budget`; `projected margin = revenue forecast − EAC`. The margin is a **projected included-cost margin**, not recognized accounting profit.

The editable minimum-margin policy is in basis points; 2,000 bps (20%) is synthetic, not an industry target. The exact gate compares `marginCents × 10000 < revenueCents × policyBps`, before rounding display values. A one-cent lower margin can display the same rounded percentage yet still require sponsor review. Revenue of zero produces a null percentage and revenue review, not 0% profitability. Failed baseline/scope evidence blocks; unknown evidence remains incomplete; otherwise every state requires project-manager or sponsor review, never approval.

## 5. How should data freshness and complete TCO be accepted?

Compare the same horizon and seven monthly quoted subtotals: compute, storage, ingestion, network, BI, AI and operations. `TCO = R × (H + D) + M`; D represents extra dual-run months and M one-off migration/validation. This conservative model repeats the entire recurring subtotal during dual run and excludes tax, FX, discounting and growth. Quote ERP/source extraction and integration operations, not only the warehouse bill; avoid billing the same storage/BI subscription twice.

Link to Fabric documentation distinguishes earlier and rolling-out low-latency sync paths; current prerequisites support cross-region/cross-geography links. **Do not assume same-region residency or a universal refresh SLA.** Confirm the live profile, source/replica location, storage meters, initial/delta sync, SQL metadata availability and semantic refresh. Legacy and new descriptions can differ: verify the actual mode instead of mixing storage or freshness assumptions. Preview SQL metadata sync is not treated as production certification here [3].

Acceptance must compare a reconciled cutoff across baseline, actuals and forecasts, test missing versions/deletions/retained-history availability, replay realistic refresh/report workloads, and verify PMO/finance role restrictions and exports. Report p95 end-to-end freshness and query latency separately. None was measured here; no savings or latency ranking is claimed.

## 6. What must be signed before procurement or rollout?

Require a baseline/version owner, finance-certified included-cost semantics, remaining-scope contract, revenue-forecast definition, source completeness and reconciliation evidence, role-negative cases, sync/migration recovery and complete regional quotes. Project manager, sponsor and finance approve changes through the source workflow; BI/security owners approve report access. This page never changes budgets, recognizes revenue, bills customers or assigns staff.

**Sources — accessed 2026-12-07:** [1] [Project budget management overview, ERP-integrated resource nonstocked](https://learn.microsoft.com/dynamics365/project-operations/budget/project-budget-management-overview-res-non-stocked); [2] [Cost and sales budget management](https://learn.microsoft.com/dynamics365/project-operations/budget/cost-and-sales-budget-management), both full Microsoft Learn fetches; [3] [Link to Microsoft Fabric](https://learn.microsoft.com/power-apps/maker/data-platform/fabric-link-to-data-platform), full fetch with prerequisites, sync-mode and recovery guidance; [4] [R445 cross-platform serving/cost sources](../r445-bi-distribution/selection-faq.en.md#6-what-evidence-is-required-before-procurement-or-rollout).

**Confidence:** High for the cited deployment-specific source workflow; medium for cross-platform compositions. Live connector support, sync SLA, accounting treatment and deployment economics remain unverified. **Verified on 2026-12-07:** features, rollout and pricing change; confirm official documentation and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
