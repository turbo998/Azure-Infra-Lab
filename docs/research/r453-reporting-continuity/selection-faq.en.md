# R453 · Reporting continuity: recovering data is not restoring the business report

**Finding:** The synthetic exercise has 300 seconds of data-loss-budget headroom and 1,800 seconds of business-recovery-budget headroom. Those comparisons do not prove authorized, reconciled report service is restored. Native replication scope, feature eligibility and operational recovery remain separate.

Provenance: **synthetic**, `independently_reproduced=false`. [Recovery/TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No regional failover, restoration, production query, tenant inspection or cloud benchmark was executed.

## 1. Which business decision is being made?

A finance and operations team needs period-close and executive reporting during a regional outage. Agree which reconciled report, source cutoff, authorized audience and refresh behavior constitute acceptable service. Reading yesterday's dashboard can be useful degraded service without meeting today's reporting requirement.

RPO is a tolerated data-loss interval; RTO is a budget for restoring the business process [2]. Neither a monthly availability percentage, a snapshot schedule, a copied dataset nor a running cluster proves that process is restored. Separate regional outage recovery from accidental deletion/corruption recovery: replication can propagate corruption [2]. Keep an independently validated backup/correction strategy.

## 2. What is the exercise evidence contract?

Define one exercise ID, affected report/source population, incident/exercise start, clock/timezone rules, durable business-commit witness and last recoverable commit. The **reported gap** is the data-loss interval demonstrated for that business population, not the age of an arbitrary backup file. Do not silently substitute wall age or a marketing replication target.

The **reported recovery duration** ends at the agreed business acceptance point: an authorized audience can query the required reconciled cutoff with working semantic definitions, connections and access controls. Infrastructure start or an initial query alone is not the universal endpoint. Owners explicitly report both durable-data evidence and serving evidence as passed, unknown or failed. This local page does not independently validate either.

## 3. How do five regional recovery paths differ?

| Candidate | Documented recovery boundary | Selection and acceptance consequence |
|---|---|---|
| Microsoft Fabric | Eligible paired-region OneLake DR is capacity-configured. Power BI supports disaster read access; metadata changes and refreshes are restricted. Other item types need recovery steps; data outside OneLake needs separate protection [1]. | Microsoft-centered BI can use a defined degraded-read path. Verify home-region/Multi-Geo dependencies, capacity eligibility, item coverage, external/KQL data and restoration to fresh reporting, not just file access. |
| Azure Databricks | Current recommended managed DR is **access-gated**, with chosen UC metadata/managed Delta data and workspace-asset categories. External tables/volumes replicate metadata only; secrets, managed volumes and model-serving endpoints are among exclusions. Jobs/compute do not simply resume active execution [2,3]. | Prefer eligible managed DR over a blanket DIY-only recommendation. Test external storage, secrets, paused jobs, stopped warehouses, identity and downstream BI; budget secondary storage, networking and compute readiness. |
| Snowflake | Database/share replication is available across editions; account-object replication and failover groups require Business Critical or higher. Secondary failover groups are read-only until promoted; selected objects are point-in-time consistent [4]. | Warehouse-centered recovery needs edition/scope/refresh validation and separately tested ingestion, client routing, identity and BI. Database replication alone is not full account failover. |
| AWS composition | Redshift snapshots are point-in-time cluster backups; snapshot restore creates a new cluster, which can serve queries while remaining data loads. Cross-region snapshot/restore is a documented DR path [5,6]. | Distinguish restored-cluster availability from complete reporting performance. Include source ingestion, endpoints, permissions, external/Spectrum data and BI; do not treat every snapshot as proof of a regional recovery point. |
| GCP composition | BigQuery managed DR uses replicated datasets and failover reservations, requires Enterprise Plus, and has dataset backfill/location and secondary-capacity prerequisites [7]. | Verify the actual paired locations, completed backfill, dataset/reservation attachment, slot quotas, identity and BI recovery. A multi-region name is not proof this managed DR configuration exists. |

These are different recovery compositions, not interchangeable availability guarantees. No region pair, account gate, edition entitlement, cloud recovery time or native RPO was tenant-tested.

## 4. What does the workbench calculate?

Enter whole seconds within the local bounded range `0..31536000`; the RTO exercise budget must be positive. A zero RPO target and a reported zero gap are valid explicit inputs, not proof of synchronous protection. Blank/null/missing is never zero.

`RPO headroom = target RPO − reported gap`; `RTO headroom = target RTO − reported business recovery duration`. Both headrooms must be nonnegative to be within the **reported** targets. Exact equality is within; one second beyond either budget is a miss. Failed evidence blocks review; unknown evidence leaves it incomplete. Even complete, within-budget inputs yield owner review, never failover permission, production readiness or vendor SLA certification.

The sealed fixture uses 600/900 seconds for reported gap/RPO target and 1,800/3,600 seconds for recovery/RTO target. All numbers are synthetic exercise inputs, not measured cloud performance.

## 5. What belongs in continuity TCO?

Quote seven monthly USD subtotals: compute, storage, ingestion, networking, BI, AI and operations. Include the chosen primary-plus-DR steady-state scope consistently: replicated storage/transactions, secondary reservations/standby compute, regional transfer, separate external backups, licenses/edition uplift, secrets/identity/connection maintenance and realistic drill/restore labor. Fabric documents BCDR storage and operation line items [1]; do not assume replication is free.

`TCO = R × (H + D) + M`. Extra dual-run months conservatively duplicate the full recurring subtotal, including whatever DR scope was quoted; they are not a native replication multiplier. Migration/validation is one-off. Tax, FX, discounts, growth and probabilistic outage losses are excluded. Blank cost blocks comparison; explicit zero is accepted but cannot repair missing exercise evidence. No prices or platform ranking were measured.

## 6. What evidence permits an owner decision?

Require the signed business acceptance/cutoff contract; regional and item-scope inventory; source/commit witnesses; approved replica/backup configuration; protected identity/secrets and working connections; authorized report reconciliation; actual failover/failback and correction drills; secondary capacity evidence; and operational responsibilities. Test a readable but stale report, missing external data, revoked users, stalled replication, exact/one-second budget edges and unavailable secondary compute.

Finance/report owners, continuity/SRE, security and platform/procurement owners sign their respective boundaries. The application owner decides whether degraded service is acceptable; this page never starts a failover or changes sharing.

**Sources — accessed 2026-12-07:** [1] [Fabric reliability](https://learn.microsoft.com/fabric/security/reliability-fabric), full fetch; [2] [Azure Databricks DR](https://learn.microsoft.com/azure/databricks/admin/disaster-recovery), full fetch; [3] [Managed Databricks DR](https://learn.microsoft.com/azure/databricks/admin/managed-disaster-recovery), full fetch with access gate, coverage, paused/stopped assets and exclusions; [4] [Snowflake replication/failover](https://docs.snowflake.com/en/en/user-guide/account-replication-intro), fetched edition matrix and primary/secondary behavior; [5] [Redshift snapshots](https://docs.aws.amazon.com/redshift/latest/mgmt/working-with-snapshots.html), fetched point-in-time/restore behavior; [6] [AWS multi-region Redshift DR](https://aws.amazon.com/blogs/big-data/amazon-redshift-multi-region-disaster-recovery/), official search excerpts; [7] [BigQuery managed DR](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery), official search excerpts only: full fetch failed at transport level, so implementation detail is not verified here.

**Confidence:** High for local arithmetic and fetched scope/edition boundaries; medium for cross-platform implementation and GCP search-only evidence. **Verified on 2026-12-07:** confirm current service eligibility, regions, licenses and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment. Native RPO/RTO and live cloud latency remain null.
