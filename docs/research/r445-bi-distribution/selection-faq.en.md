# R445 · Enterprise BI distribution: license eligibility is not capacity sizing

**Finding:** F64+ can change read-only Power BI user-license eligibility, but does not prove query concurrency, row-level authorization or lower total cost. Define the audience and semantic contract before selecting Microsoft Fabric, Databricks, Snowflake, AWS or GCP.

Provenance: **synthetic** internal-audience fixtures; `independently_reproduced=false`. No cloud workload, license assignment or vendor quote was executed. Authors and readers are disjoint named users; counts are requirements to verify, not incremental purchases. [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Sealed report](report.json).

## 1. What business problem is being selected?

A distributed sales organization needs governed reports for branch readers and a smaller authoring team. Capture named users, job roles, monthly activity, peak simultaneous report interactions, freshness, export policy, geography and support hours. A registered reader is not a concurrent query. Batch refresh, interactive queries and AI narratives compete differently for resources.

The local fixture uses 20 authors and 900 read-only consumers. These counts are illustrative, not deployment measurements. It does not model guest users, trials, customer embedding, service-principal licensing or mixed workspace modes. A publisher who also reads belongs only in the author cohort; the planner cannot detect duplicate identities.

## 2. What is the end-to-end reference architecture?

Operational sources feed curated data products and certified business metrics. Candidate analytical engines feed the chosen semantic/BI layer, then approved internal audiences. The control plane owns identity, workspace roles, model policies, release approval, budgets and audit; the data plane handles ingestion, transformations, refresh and queries.

Keep the source platform and BI distribution platform separate in the bill of materials. Databricks or Snowflake data served through Power BI does not remove Power BI distribution licenses. A Fabric free-viewer entitlement is not evidence that a user should see a row. Test RLS/OLS and export behavior with actual production-equivalent roles; do not grant editing roles merely to solve a viewing problem. AI explanations must retain certified metric definitions and authorized evidence; they cannot change those definitions.

## 3. How do five platform paths differ?

| Candidate path | Useful selection condition | Boundary and separate cost |
|---|---|---|
| Microsoft Fabric + Power BI | Integrated analytics and an established Microsoft identity/BI estate | F capacity and per-user licenses are different. F64+ plus Viewer role can permit Free consumers; authors still need Pro/PPU. Pro/PPU on smaller F capacities does not size compute. |
| Azure Databricks + selected BI | Existing governed lakehouse, engineering ownership and SQL-serving demand | Quote compute and the BI layer separately. The SQL scaling documentation retrieved is AWS-specific; Azure SKU/region availability is unverified here. |
| Snowflake + selected BI | Existing warehouse estate and isolated serving workloads | Warehouse credits, serverless/cloud-services consumption and BI subscriptions are separate; a warehouse credit is not a Fabric CU. |
| AWS analytical engine + AWS Quick Sight or selected BI | Existing AWS data ownership and a compatible audience model | Official Quick Sight pricing separates Authors and user/capacity choices. Validate edition, session assumptions and current region/contract; do not multiply all registered users by query concurrency. |
| GCP analytical engine + Looker or selected BI | Existing GCP data products and an established semantic-model team | Quote platform, user types and underlying query engine separately. Looker source was verified via official search excerpts, not a successful full-page fetch. |

This is a bill-of-materials comparison, not a functional-equivalence or performance ranking. Do not transplant Microsoft's F64 viewer rule onto other BI products.

## 4. What licensing boundary does the workbench verify?

The three scenarios are: an F-backed workspace below F64, an F-backed workspace on F64 or larger, and a PPU-only workspace. Microsoft documentation states that Free users with a Viewer role can view Power BI content on F64+; smaller F capacities require Pro/PPU or trial for viewing. This planner excludes trials. Authors publishing outside My workspace require Pro/PPU. PPU workspace access requires PPU, and **PPU alone does not provision capacity for non-Power BI Fabric workloads** [1].

For the synthetic audience: smaller F requires 20 author and 900 reader paid entitlements; F64+ with verified Viewer role retains 20 author paid entitlements and makes 900 readers potentially Free-eligible. Unknown/failed Viewer evidence produces **null**, not zero paid/free readers. Unknown or failed authorization evidence remains unresolved even when licensing is eligible. Every result requires contract, quote and access review; the page assigns no license or permission.

## 5. How should TCO and capacity acceptance be compared?

Use the same horizon and seven quoted monthly subtotals for every candidate: compute, storage, ingestion, network, BI, AI and operations. `TCO = R × (H + D) + M`; H is the base horizon, D additional dual-run months and M one-off migration/validation. This conservative model duplicates the whole recurring subtotal during dual run; it excludes tax, FX, discounting and growth. Quote BI subscriptions only once; separately meter underlying query/refresh compute, storage and export/network usage.

Existing enterprise licenses may cover some users: inventory them before calling the entitlement count a new purchase. Compare a smaller-capacity-plus-paid-reader option against F64+-plus-author option using **complete quotes and measured workload headroom**, not reader seats alone. No break-even user count or savings is claimed. The Azure pricing MCP failed lifecycle initialization; the anonymous Retail Prices API responded, but the queried F32/F64 exact SKU identifiers did not resolve a capacity meter. Therefore the sealed capacity price is **null**; workload CU rates were not substituted for purchased-capacity quotes.

Run production-equivalent refresh plus peak interactive traffic, verify queueing, timeout/failure rates, p95 latency, capacity utilization and export authorization, then rerun after role and capacity changes. None of these measurements was performed here; there are no latency bars.

## 6. What evidence is required before procurement or rollout?

Require the signed audience/role inventory, workspace-to-capacity mapping, certified semantic definitions, license coverage and current regional quotes; then workload replay evidence, access-negative cases, export controls, operational support and cost ownership. A successful licensing preflight is not release approval. Procurement, BI owner, identity/security and finance jointly approve the chosen path.

**Sources — accessed 2026-12-07:** [1] [Microsoft Fabric licenses and capacity](https://learn.microsoft.com/fabric/enterprise/licenses), full Microsoft Learn fetch; [2] [Databricks SQL warehouse sizing/scaling](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior), AWS-specific full excerpt; [3] [Snowflake compute cost](https://docs.snowflake.com/en/user-guide/cost-understanding-compute); [4] [AWS Quick Sight pricing](https://aws.amazon.com/quick/quicksight/pricing/), official current product spelling and audience choices; [5] [Looker pricing](https://cloud.google.com/looker/pricing), official search excerpts, full fetch failed transport; [6] [Azure Retail Prices API](https://prices.azure.com/api/retail/prices), anonymous read, no exact capacity price selected.

**Confidence:** High for the documented Microsoft licensing distinctions; medium for the GCP excerpt-only path and cross-platform reference composition; capacity sizing and price equivalence remain unverified. **Verified on 2026-12-07.** Features and prices change; confirm contracts and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment. This guide is planning evidence, not licensing/legal certification.
