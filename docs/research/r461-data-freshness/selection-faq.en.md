# R461 — Enterprise BI freshness: zero pipeline lag can still deliver 30-minute-old data

## 1. What business decision does this support?

Operations dashboards and close/reporting owners need separate source freshness, pipeline catch-up and publication evidence. A successful job or refreshed visual is not proof that the upstream business data is current or complete. This is a five-platform reference selection guide and offline owner review, not a production freshness SLA, source-completeness certificate or refresh automation.

## 2. Which Power BI native distinctions matter?

Import semantic models copy source data; refreshing report visuals queries that imported copy, not necessarily the original source. DirectQuery forwards queries to the underlying source. Data refresh, file/OneDrive synchronization, query caches, dashboard tiles and report visuals are different refresh layers [S1]. File synchronization is not interchangeable with original-source data refresh.

Shared capacity allows eight scheduled daily semantic-model refreshes; that quota also covers REST-triggered refreshes, while manual UI **Refresh now** is outside that scheduled/API count. Premium/PPU/Fabric capacity settings allow up to 48 scheduled refreshes; API/XMLA paths remain subject to capacity resources and concurrency rather than a promise of immediate completion [S1]. These settings are not a business-data freshness guarantee. Do not generalize Import behavior to every storage mode or replace measured effective watermarks with job end times.

## 3. What is the reference architecture and platform fit?

Control plane: reporting owner → comparable effective-data watermark domain, source completeness/version, snapshot time, separate source/pipeline budgets, identity, lineage and release. Data plane: authoritative business snapshot → approved ingestion/CDC and quality gate → lake/warehouse data product → semantic/query layer → authorized business report. Collect source-effective and report-effective watermarks separately from ingestion/refresh/visual-event timestamps.

Fabric/OneLake/Power BI is a candidate when Microsoft integration dominates; Databricks when existing engineering pipelines own event/quality processing; Snowflake when governed SQL data products dominate; AWS/Redshift or GCP/BigQuery when enterprise ingestion/IAM/operations already reside there. These are proposed analytical paths, not measured ranks or certified connectors. Verify native query/storage mode, tenant/region, entitlement, gateway, identity and source contracts for each deployment.

## 4. What does the workbench calculate?

All timestamps are owner-reported **comparable effective business-data watermarks**, not refresh completion or latest-record timestamps. Use exact whole-second UTC `YYYY-MM-DDTHH:mm:ssZ`, year≥1900. Require `reportWatermark <= sourceWatermark <= asOf`; future/incoherent/missing/invalid values block, not clamp.

`sourceAge=asOf-source`; `pipelineLag=source-report`; `reportAge=asOf-report`, in exact seconds. Independent whole-minute budgets include equality. At 16:30Z, source=16:25Z and report=16:20Z yield 300-second source age, 300-second lag and 600-second report age. Source=report=16:00Z yields **zero pipeline lag but 1,800-second source/report age**: catch-up alone cannot establish freshness. A budget is an owner assumption, not a native SLA. Watermarks alone cannot establish missing-record completeness.

## 5. How should TCO and review gates be applied?

The shared local scenario uses monthly compute, storage, ingestion, networking, BI, AI and operations quotes: `TCO=sum(monthly)×(H+D)+M`, H=1–120 whole months, D=0–H full-subtotal duplicate-running months, M=one-time migration. Explicit zero is allowed; missing quotes and monetary values with more than two decimal places block. Include refresh/query concurrency, gateways, observability, retention and operations in approved categories without double counting. No prices, throughput, savings or optimum are measured.

Failed watermark/release evidence blocks; unknown is incomplete even at zero lag/budget/TCO. Passing age comparisons still yields **owner review only**. A missed budget calls for review, not automatic refresh, access change or business execution.

## 6. What evidence is available and what remains unverified?

Six sealed synthetic cases, exact-boundary tests, UTC shift invariance and leap-day tests validate local arithmetic. Native source completeness, Power BI lifecycle, capacity performance and live cloud latency are not reproduced. `independently_reproduced=false`. Preserve the source version and effective-watermark contract before release.

- [Workbench](workbench.en.html) · [Seven cards](cards.en.html) · [2400×1500 architecture](architecture.svg) · [Sealed report](report.json)
- S1: [Microsoft Learn: Data refresh in Power BI](https://learn.microsoft.com/power-bi/connect-data/refresh-data) — searched and fetched 2026-12-07; storage modes, refresh layers and scheduled/API scope.

Recheck native settings and quoted prices before commitments. Five-platform fit is an architectural hypothesis, not source-certified integration.
