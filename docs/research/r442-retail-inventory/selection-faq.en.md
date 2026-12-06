# R442 — Retail inventory promises and forecasting: five-platform architecture FAQ

[中文](selection-faq.zh-CN.md) · [Snapshot and TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg)

Reference design for omnichannel retailers aligning POS, warehouse, e-commerce and planning data. Checked 2026-12-07 BJT. **Synthetic examples only; no fulfillment, forecast-accuracy or cloud-performance measurements.** AI-assisted; merchandising, fulfillment, security and procurement owners must approve implementation.

## 1. Executive summary: analytics cannot reserve the last unit

Separate the transactional reservation authority from the analytical stock view and demand forecast. Two channels can read the same fresh snapshot and both attempt to sell the last unit. Faster analytics does not solve this race. An authoritative reservation service must arbitrate concurrent requests and return a reservation identifier [S1].

Fabric, Databricks, Snowflake and AWS/GCP analytical compositions are candidates for stock reconciliation, exception analysis and forecast pipelines. Choose them based on existing BI/engineering skills, data location, operating model and full-stack TCO. None is approved here as the order-reservation authority.

The demo computes a **single-snapshot indication**, not date-aware ATP. Even “sufficient” returns `reservation-api-check-required`, never “order accepted.” A forecast is a planning signal, not physically available inventory.

## 2. What business contract prevents double counting?

Use an approved grain: `sku × location × inventory_status × unit_of_measure × source_revision`. Identify one owner for on-hand, hard reservations, soft reservations and allocation. Avoid adding the same stock from POS and warehouse copies, or subtracting both a soft reservation and its converted hard reservation.

Preserve event IDs, revisions, source commit times and ingestion watermarks. Specify out-of-order event handling, replay idempotency, expired holds, cancellation and return disposition. Quarantined or damaged goods cannot become sellable by changing a BI filter. Safety stock and channel allocation are policy choices, not invented model parameters.

Production ATP must also model dated supply and demand. Microsoft Inventory Visibility describes ATP as the minimum projected availability from the chosen date through the schedule horizon, not merely today's on-hand minus reservations [S2]. Receipt posting and schedule reversal must avoid counting a planned receipt twice.

## 3. How do five analytical paths meet one reservation boundary?

![Five analytical candidates feed human-reviewed plans, while a separate reservation API arbitrates sales](architecture.svg)

| Candidate | Proposed analytical path | Fit and boundary |
| --- | --- | --- |
| Microsoft Fabric | Stock events → optional Eventhouse analysis → governed inventory tables → Power BI/forecast workflow | Candidate for Power BI-led operations. Eventhouse is an event-analysis engine [S3]; its snapshot is not a transactional reservation. |
| Azure Databricks | Governed inventory tables → engineering/forecast training → SQL/selected BI | Candidate for engineering/ML-led estates; a forecast pipeline does not replace the OMS. |
| Snowflake | Reconciled inventory tables → SQL/selected forecasting → BI | Candidate for warehouse-centered inventory reporting; include feature-specific compute costs [S4]. |
| AWS composition | Governed ingestion/storage → selected warehouse/forecast components → BI | Candidate when identity, data and operations are AWS-centered; price the entire composition. |
| GCP composition | Governed ingestion → selected warehouse/forecast components → BI | Candidate for GCP-centered estates; validate the selected serving and planning services independently. |

These are architectural recommendations, not verified feature parity or model-quality rankings. Cross-cloud arrows are proposed integrations, not zero-copy or connector guarantees. The SVG uses text-labeled boxes, not substitute vendor icons.

At checkout, submit an authorized, idempotent reservation request to the existing OMS/ERP authority. Preserve the returned ID and explicitly model release/expiry. No lakehouse write, forecast output or AI explanation directly creates an order promise.

## 4. What does the workbench actually calculate, and what is its TCO?

The [workbench](workbench.en.html) uses whole-unit **synthetic snapshot** inputs:

```text
net = confirmed on-hand − committed quantity − safety stock
indicative = max(0, net); deficit = max(0, −net)
age > approved freshness policy → refresh required
order > indicative → review required
otherwise → reservation API check required, NOT approval
```

Inbound schedules, future demand, forecasts, lot expiration and multi-location substitution are deliberately excluded. This limitation is prominent in the UI. A negative net retains the deficit instead of silently presenting healthy zero stock. The illustrative 60-second freshness policy is user-editable and is **not** a vendor SLA.

For each analytical candidate enter seven quoted monthly subtotals: compute, storage, ingestion, networking, BI, AI and operations; include replay/reconciliation, forecast retraining, event retention, DR and labor. Add migration/validation and extra dual-run months using the [R440 TCO formula](../r440-revenue-close/selection-faq.en.md). Missing inputs are unknown, not zero. Currency is USD in the simplified tool; taxes, FX, discounting and growth are excluded.

## 5. What pilot proves correctness rather than just speed?

Test simultaneous sales of the last unit across channels, reservation expiry, duplicate events, soft-to-hard conversion, receipt/schedule offsets, damaged stock, stale events and late returns. Prove inventory at the approved grain and validate the reservation authority's denial, idempotency and replay behavior.

Use rolling-origin forecast evaluation with seasonal/promotional periods, stockout censoring and no future leakage. Compare approved forecast metrics and service-level outcomes on the same SKU/location scope. No percentage improvement is claimed here.

Measure source-to-query freshness separately from reservation API latency. Disclose region, topology, dataset size, concurrent order/query mix, cold/warm conditions and repeated-run p50/p95. Capture throttling, failover and billable usage. **This round contains none of these cloud measurements.** The latency card stays explicit about null observations.

## 6. How do architects reproduce and govern this round?

From the repository root:

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r442-retail-inventory\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r441-support-rag\readiness.test.cjs .\docs\research\r442-retail-inventory\snapshot.test.cjs
git diff --check
```

The generator validates four independent expected snapshot outputs before sealing `report.json`; each 900×1125 card includes its digest. The shared renderer embeds tested arithmetic and inline styles into offline HTML. No tenant API is called, no stock is reserved and no order is placed.

**Sources:** [S1: Inventory Visibility reservations](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/inventory-visibility-reservations) and [S2: on-hand schedules/ATP](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/inventory-visibility-available-to-promise), full pages fetched 2026-12-07 BJT; [S3: Eventhouse overview](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse), full page fetched the same date; [S4: Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall), fetched 2026-12-06.

High confidence in the retrieved reservation/ATP distinctions. Five-platform fit is judgment pending a tenant pilot, not product certification. Recheck region, licensing and current quotes in the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and selected vendor calculators before committing spend.
