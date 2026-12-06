# R454 · Workforce capacity: three workers are not three staffed FTE

**Finding:** The synthetic snapshot has three workers, three occupied positions and 2.40 staffed FTE against 3.00 funded FTE: a 0.60 FTE capacity gap and an 80% staffed share. A four-worker snapshot can have the same FTE totals. Neither number is employee productivity or hiring permission.

Provenance: **synthetic**, `independently_reproduced=false`. [Aggregate workforce/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No personal records, native HR calculation, payroll/leave changes, staffing action or workforce model were used.

## 1. What business decision does this support?

HR and finance want a reconciled view of approved funded capacity and staffed capacity at a signed cutoff. Distinct workers, occupied positions and FTE are different grains. A staffing-capacity share is not attendance utilization, effort, employee performance, a hiring requisition or a redundancy recommendation.

The local fixture reports 300 funded hundredth-FTE units and 240 staffed units. Three or four included workers can produce the same 2.40 FTE total. Above-funded staffing is not clamped to 100%: the separate synthetic 3.60/3.00 FTE case produces 120% and a signed −0.60 FTE gap for owner review.

## 2. Which source and effective-date contract is required?

Agree the snapshot ID/cutoff/timezone, legal entities, included employee/contractor and active/pending/exited statuses, distinct worker identity, included position IDs, effective assignments, funded-budget version and FTE normalization. Headcount includes the agreed active worker population; staffed FTE comes only from its included occupied positions. Unassigned workers can exist, but occupied positions without any included worker, or staffed FTE without an included occupied position, violate this narrow input contract.

Dynamics 365 HR positions have date-effective worker assignment, duration and reporting relationships; job details populate the position FTE. Activation, assignment availability and retirement are different dates [1]. The position setup procedure describes an individual job instance with one associated worker [2]. Do not count join rows, reporting-hierarchy rows or historical/future assignments as current workers.

The native Worker view can include employees/contractors and active/pending/exited populations across or within legal entities. When advanced security is enabled, its visibility follows accessible legal entities [3]. A screen's count is therefore not a universal enterprise headcount.

## 3. How do Data/AI and HR authority remain separate?

Approved HR exports preserve only the required worker/position keys, effective interval, legal-entity/status scope and approved FTE/budget values. Curated snapshot facts retain source and normalization versions and separate worker/position/FTE measures. Scoped BI exposes the approved aggregate; joins must not multiply FTE.

Operational HR authorization is not automatically reproduced in an exported table or analytical semantic model. Validate source access, legal-entity scope, downstream permissions, export/download paths and owner-defined aggregation/disclosure rules. This page contains aggregate synthetic numbers only; it neither handles actual personal data nor grants HR access.

Optional summaries can explain aggregate variances with evidence links. They must not infer individual productivity, health, protected traits, compensation, leave entitlement or an employment action. HR, finance and authorized workflow owners retain those decisions.

## 4. How should the five paths be selected?

| Candidate | Reference analytics path | Fit and boundary |
|---|---|---|
| Microsoft Fabric | Approved HR/finance extracts → effective snapshot/FTE facts → scoped semantic BI | Microsoft-centered workforce/finance reporting; validate separate source and semantic permissions, capacity/reader licensing and legal-entity scope. |
| Azure Databricks | Approved multi-source history → effective-date/identity joins → curated workforce facts → BI | Complex historical joins and normalization; deduplicate assignment/hierarchy joins before aggregating FTE. |
| Snowflake | Approved HR/budget extracts → governed workforce snapshot warehouse → BI | Warehouse-centered workforce reporting; keep worker, position and funding versions distinct and verify downstream release scope. |
| AWS composition | Approved HR exports → regional lake/warehouse workforce facts → approved BI | AWS-centered enterprise platform; quote source transfer, identity/semantic governance and operational ownership separately. |
| GCP composition | Approved HR exports → analytical workforce snapshots → approved BI | GCP-centered enterprise platform; validate transfer/location authorization, snapshot reconciliation and separate BI permissions/costs. |

These are candidate compositions, not verified native connectors, source-table availability, regions or inherited security. None turns position FTE into payroll hours or repairs an unknown workforce population.

## 5. What does the calculator verify and what belongs in TCO?

Counts and **hundredth-FTE units** are nonnegative whole numbers in the local bounded range `0..1000000000`. One unit means 0.01 FTE, not one person or one hour. Normalize to that precision only under an approved source contract; this page does not silently round finer source values.

`gap units = funded units − staffed units`; `staffed share = staffed/funded × 100`. A zero funding denominator yields null, including when staffing is positive; known zero staffing against positive funding yields 0%. Negative gaps and shares over 100% remain visible. Unknown/failed snapshot or release evidence leaves review incomplete or blocked; otherwise the result still requires workforce-owner review, not a hiring/termination decision.

Quote seven monthly USD subtotals: compute, storage, ingestion, networking, BI, AI and operations. Include HR/finance source allocations, history/effective-date reconciliation, restricted semantic access, approved aggregation/release controls and operational review. `TCO = R × (H + D) + M`; dual run conservatively duplicates the complete recurring subtotal. Tax, FX, discounting and growth are excluded. Blank cost is unknown; zero cost does not approve HR disclosure. No salaries, prices, labor savings or vendor rankings were measured.

## 6. What acceptance evidence is required?

Require the signed worker/position/effective-date/funding contract; duplicate-join and historical/future-assignment cases; reconciliation to approved HR and funding views; unassigned-worker and zero/unknown-funding cases; overfunded capacity visibility; authorized aggregate release/export tests; and source/semantic access evidence. Test different headcounts with equal FTE, not a proxy assertion that each worker is exactly one FTE.

HR/data stewards, finance, security/privacy and analytics/procurement owners sign their boundaries. No native personnel action, leave accrual or payroll formula is reproduced.

**Sources — accessed 2026-12-07:** [1] [HR positions](https://learn.microsoft.com/dynamics365/human-resources/hr-personnel-positions), full fetch for effective dates, FTE and position duration; [2] [Set up positions](https://learn.microsoft.com/dynamics365/human-resources/hr-personnel-set-up-positions), full fetch for position grain and job-derived FTE; [3] [Streamlined employee navigation/entry](https://learn.microsoft.com/dynamics365/human-resources/stream-employee-entry), full fetch for worker/legal-entity/status filters, conditional advanced security and position history.

**Confidence:** High for local capacity arithmetic and cited HR boundaries; medium for proposed platform composition pending source/region/access validation. **Verified on 2026-12-07:** confirm current contracts, service eligibility, licenses and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment. Native headcount, productivity scores and live latency remain null.
