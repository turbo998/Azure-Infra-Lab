# R460 — Enterprise approval analytics: 100% timely decisions can coexist with 60% completion

## 1. What business decision does this support?

Invoice, work-order and quotation approval owners need a governed view of pending work, not an analytical shortcut that approves transactions. Separate one eligible request, its individual response events, its final decision and the cloud-flow run. This reference compares Microsoft Fabric, Azure Databricks, Snowflake, AWS and GCP analytical paths over an authoritative approval workflow. It does not replace that workflow, grant approver rights or evaluate individual employees.

## 2. Which native semantics change the design?

Power Automate **Start and wait for an approval** creates Dataverse records and notifications, then blocks until criteria are met or the action times out. **Create an approval** creates records and notifications without blocking; response outputs require **Wait for an approval** [S1]. A created request is therefore not evidence of a final decision.

**Approve/Reject - Everyone must approve** completes after everyone approves **or one person rejects**; **First to respond** completes after any approver decides. **Custom responses - Wait for all responses** really requires all responses [S2]. Do not count response rows as decided requests or assume every approval type waits for all people. Microsoft describes a Dataverse/two-flow design for approvals longer than 30 days [S3]; an original flow timeout must not be silently treated as rejection or an approval-record deadline. Reconcile actual source states.

## 3. What is the end-to-end reference architecture?

Control plane: process owner → approval type/version, eligible cohort, snapshot time, target calendar, cancellation/timeout exclusions, request identity, authorization and release. Data plane: SharePoint/Dynamics/source request → Power Automate/Dataverse authoritative approval → request and response facts → deduplicated final request state → authorized BI. Keep response-event keys separate from request IDs and retain decision, cancellation and flow-timeout lineage.

Fabric is a candidate when OneLake/Power BI integration and Microsoft governance dominate. Databricks is a candidate for an existing engineering-led event/quality pipeline. Snowflake is a candidate for governed SQL analytics and sharing. AWS/Redshift and GCP/BigQuery are candidates when the enterprise already owns the corresponding ingestion, IAM, operations and billing paths. These are architectural fit hypotheses, not measured rankings, automatic approval connectors or licensing guarantees. Validate each connector, region, entitlement, identity path and approved export.

## 4. What does the offline workbench actually calculate?

Declare one snapshot cohort containing only active eligible requests and final approved/rejected eligible requests; cancelled, withdrawn, timed-out and other states must be separately classified/excluded by the owner before aggregation. `requested=R`, `decided=D`, `timely=T` are request counts, not approver responses; `0 <= T <= D <= R`. Timely means the **final approval or rejection** meets the owner's declared target/calendar, not that the transaction was approved.

`pending=R-D`; completion is `D/R`; timely among decided is `T/D`; timely decided requests among all requested is `T/R`. Display percentages are rounded. For R=10, D=6, T=5: pending=4, completion=60%, timely among decided≈83.33%, timely among requested=50%. For T=6: 100% decided timely still means only 60% completion. Pending is not automatically late, rejected or a policy miss: aging/deadline evidence is not supplied here. A zero denominator yields `null`, never an invented 0% or 100%. Blank/missing/fractional/incoherent counts block.

## 5. How should five-platform TCO and applicability be reviewed?

Use separately quoted monthly compute, storage, ingestion, networking, BI, AI and operations subtotals. The shared synthetic scenario is `TCO=sum(monthly)×(H+D)+M`, H=1–120 whole months, D=0–H duplicate-running months, M=one-time migration. Explicit zero is valid; absent quotes are blocked; money requires plain decimal cents. Charge workflow licenses, approved connectors, identity, retention and support to the appropriate categories without double counting. The model duplicates the full recurring subtotal during D; it is not a cloud quote, forecast, cost optimum or native SKU comparison.

Failed cohort/release evidence blocks review; unknown is incomplete, even with zero counts or zero TCO. Otherwise the output is **owner review only**. Neither a low cost nor a timely rate authorizes an approval, rejects a request or changes access.

## 6. What is the evidence and readiness boundary?

Six sealed synthetic cases and count-scaling checks reproduce local arithmetic only. No live workflow, native lifecycle reproduction, cloud latency, throughput, savings or model score is measured. `independently_reproduced=false`. Preserve the cohort/version and exclusions; reconcile source approval type and final states before publication.

- [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [2400×1500 architecture](architecture.svg) · [Sealed report](report.json)
- S1: [Differences between flow approval actions](https://learn.microsoft.com/troubleshoot/power-platform/power-automate/approvals/differences-between-flow-approval-actions)
- S2: [Everyone must approve — explicit any-rejection semantics and type table](https://learn.microsoft.com/power-automate/all-assigned-must-approve)
- S3: [Modern approvals — long-running Dataverse/two-flow design and cancellation](https://learn.microsoft.com/power-automate/modern-approvals)

Official sources searched and fetched 2026-12-07. Recheck native behavior and current quotes before commitments. The proposed five analytical paths are design hypotheses, not source-certified integrations.
