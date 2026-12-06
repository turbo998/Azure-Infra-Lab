# R450 · Supplier delivery: OT and IF marginals do not determine joint OTIF

**Finding:** In two synthetic 10-line cohorts, 80% on-time and 80% in-full can produce either 60% or 80% joint OTIF. Preserve the actual intersection, eligible line population, date criterion and receipt evidence before selecting a five-platform supplier analytics architecture.

Provenance: **synthetic**, `independently_reproduced=false`. [Cohort/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No live suppliers, ERP classification reproduction, purchase-order changes, payment or forecast risk.

## 1. What decision does this support?

A procurement manager wants comparable supplier delivery evidence and controlled sourcing review. The source ERP owns purchase order lines, requested/confirmed receipt dates, quantity/unit-of-measure, receipt/correction events and approved order changes. Analytics must reconcile distinct eligible lines at the chosen cutoff; receipt rows are not automatically order-line observations.

Define legal entity/vendor/product scope, eligible due-line population, original and revised date criterion, observation cutoff, split/partial receipts, quantity tolerance, unit conversion, cancellations and late-arriving corrections. A missing receipt/date flag is not automatically failure or zero. Freeze the analytical comparison criterion/version without claiming the native ERP never permits legitimate promise updates.

## 2. How do native supplier reports differ from a simple cohort?

Dynamics 365 Supply Chain Management reports distinguish OT, IF, OTIF and requested-date acceptance metrics, with report rates affected by scope/filter selection [1]. The workspace's **Late confirmed** metric compares confirmed receipt date (CRD) against requested receipt date (RRD) [2]; that is not the same event as delivered on time.

Native reports include historical performance views and planned-supply risk views. Planned master-plan filters help avoid double counting planned orders across plans [1]. The local calculator does not reproduce native date/receipt classification, native risk transformation or supplier financial/compliance risk.

The native workspace cache and Power BI analytics entity-store refresh are separate operational prerequisites [3]. A visible refresh button does not prove refresh is enabled or data current; a blank/uninitialized workspace is not a verified zero-line cohort.

## 3. What data, AI and action architecture is needed?

Approved ERP extraction retains line identity, date versions, receipt events, quantity/UOM, legal entity and cutoff. A curated evidence layer deduplicates events, produces reconciled line flags under the signed criterion and preserves uncertainty. The selected analytical platform serves scoped supplier BI or authorized AI explanations.

The procurement owner reviews source evidence and follows an approved sourcing workflow. AI may explain a poor observed cohort but cannot certify future supplier failure, award a contract, change a purchase order or approve payment. Source-to-semantic reconciliation and access must be validated independently of query speed or a favorable TCO.

## 4. How should the five paths be selected?

| Candidate | Reference path | Fit and verification boundary |
|---|---|---|
| Microsoft Fabric | Approved ERP exports/eligible integrations → curated line evidence → semantic BI | Microsoft-centered purchasing BI; verify exact entities, source/native report parity, refresh and access. |
| Azure Databricks | Approved ERP events → curated lakehouse flags → supplier BI | Complex multi-ERP receipt/correction normalization; preserve frozen comparison scope and distinct lines. |
| Snowflake | Approved ERP exports → governed warehouse flags → BI | Warehouse-centered historical supplier reporting; do not replace intersection counts with marginal multiplication. |
| AWS composition | Approved exports → lake/warehouse evidence → BI | AWS-centered enterprise platform; explicitly quote source movement, governance and operating ownership. |
| GCP composition | Approved exports → analytical evidence → BI | GCP-centered enterprise platform; verify authorized transfers, source mapping and separate BI bill. |

These are candidate compositions, not equivalent native connectors, verified regions, lowest-price rankings or production throughput. All paths must preserve the same population/date contract; changing vendors cannot reconstruct an unknown intersection.

## 5. What does the calculator verify and what belongs in TCO?

Enter reviewed same-population counts: eligible lines N, on-time lines OT, in-full lines IF and lines satisfying **both** conditions B. `OT% = OT/N`, `IF% = IF/N`, `joint OTIF% = B/N`. For a coherent population, `max(0, OT + IF − N) ≤ B ≤ min(OT, IF)`. These are mathematical feasibility bounds, **not confidence intervals**. Do not multiply marginals unless a separate justified model is explicitly intended; that product is not the observed intersection.

Counts are whole distinct lines in this narrow synthetic planner. With an explicitly reviewed empty population, all rates remain null; explicit zero successes in a nonempty population gives a real 0%. Blank/null counts block input. Failed/unknown promise/population evidence blocks or leaves review incomplete. Valid rates still require supplier-owner cohort review, not supplier ranking or procurement approval.

Fill seven monthly USD subtotals: compute, storage, ingestion, network, BI, AI and operations. Include source ERP allocation/support, event/history retention, unit/date reconciliation, security, analyst review and source/native report refresh consistently. `TCO = R × (H + D) + M`; conservative dual run duplicates the recurring subtotal. Taxes, FX, discounting and growth excluded. No supplier savings, platform prices or forecast failure probability were measured.

## 6. What acceptance evidence is required?

Require the signed eligible-line/date/UOM/receipt contract, source-native flag reconciliation, immutable analytical cutoff/version evidence, correction/partial/cancelled/missing cases, master-plan scope, deduplication and late-data handling, refresh/access evidence and approved supplier-owner action. Measure extraction/semantic freshness, query latency and owner-action delay separately; an observed historical rate does not certify future supply failure.

**Sources — accessed 2026-12-07:** [1] [Power BI reports for risks analysis and performance ranking](https://learn.microsoft.com/dynamics365/supply-chain/procurement/supply-risk-assessment-reports), full fetch covering line-scope rates, historical versus planned risk and master-plan filters; [2] [Supply risk assessment workspace](https://learn.microsoft.com/dynamics365/supply-chain/procurement/supply-risk-assessment-workspace), full fetch covering CRD/RRD, OT/IF, units and counted lines; [3] [Configure supply risk assessment](https://learn.microsoft.com/dynamics365/supply-chain/procurement/supply-risk-assessment-configuration), full fetch covering business-configured thresholds, workspace cache and separate Power BI entity-store refresh.

**Confidence:** High for cited source-scope distinctions and deterministic count arithmetic; medium for proposed cross-platform composition pending exact entity/region/access validation. Native ERP OTIF and forecast risk are not reproduced. **Verified on 2026-12-07:** confirm current documentation, licensing and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
