# Enterprise Data+AI architecture workshop · 2026-12-23

[中文](README.md) · [Canonical bilingual Data Lab package](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261223)

This repository owns workshop orchestration, not copied research implementations. Data Lab owns each FAQ, three Mermaid figures, official-icon SVG, interactive H5, seven-card brief and sealed inputs.

## Choose a business learning path

| Customer question | Canonical guide | Review focus |
| --- | --- | --- |
| Does local storage imply local AI? | [Residency and inference routing](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-data-ai-residency-inference-routing-selection-faq.en.md) | Qualify storage, processing, history, consumers, processors and retention separately |
| Can replay duplicate or resurrect orders? | [Backfill and corrections](https://github.com/turbo998/data-lab/blob/main/docs/retail-order-correction-idempotent-ingestion-selection-faq.en.md) | Event/file/batch/stream-offset/business-revision scopes; December 23 Zerobus Beta is bounded |
| Can extracted attributes publish products? | [Catalog and taxonomy](https://github.com/turbo998/data-lab/blob/main/docs/retail-catalog-taxonomy-review-selection-faq.en.md) | Single items/packs, evidence, three revisions, row errors and independent PIM approval |
| Does a declared PK reject duplicate suppliers? | [Master-key enforcement](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-master-data-key-enforcement-selection-faq.en.md) | Engine/table/constraint enforcement differs; RELY is not integrity validation |
| How often does a shared BOM component contribute? | [Gross-demand paths](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-multilevel-bom-demand-contract-selection-faq.en.md) | Multiply paths then aggregate; nested differs from recursive; no purchasing authority |
| What does a store's yesterday mean? | [Versioned business days](https://github.com/turbo998/data-lab/blob/main/docs/retail-business-calendar-close-selection-faq.en.md) | UTC, arrival partitions, cutoffs, native time zones and approved snapshots differ |
| Can daily distinct counts become MAU by addition? | [Mergeable aggregation](https://github.com/turbo998/data-lab/blob/main/docs/saas-active-users-merge-contract-selection-faq.en.md) | Exact sets, final scalars and native states differ; no sketch implementation or real-user certification |
| How should AI batches handle tenants and outcomes? | [Admission, quotas and reconciliation](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-multitenant-ai-batch-admission-budget-selection-faq.en.md) | Async GA/task Beta, queues/retries, PT overflow, row errors and business review |

## Follow-on architecture reviews

For inputs and evidence, read [number-presentation contracts](https://github.com/turbo998/data-lab/blob/main/docs/finance-number-presentation-selection-faq.en.md), [original/restated reporting releases](https://github.com/turbo998/data-lab/blob/main/docs/financial-research-reporting-release-history-selection-faq.en.md) and [RAG embedding migration](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-rag-embedding-space-migration-selection-faq.en.md).

For consumption and execution, read [follow-up conversations](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-data-agent-followup-selection-faq.en.md), [authoritative business writeback](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-transactional-writeback-authority-selection-faq.en.md) and [retail collaboration contracts](https://github.com/turbo998/data-lab/blob/main/docs/retail-clean-room-contract-selection-faq.en.md). History, query permissions, disclosure and commands are separate gates.

For operations metrics, read [ordered funnels](https://github.com/turbo998/data-lab/blob/main/docs/saas-onboarding-funnel-order-selection-faq.en.md), [counters and interval quantities](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-counter-quantity-selection-faq.en.md), [tenant versus request P95](https://github.com/turbo998/data-lab/blob/main/docs/saas-tenant-latency-percentile-aggregation-selection-faq.en.md) and [stream windows versus business finality](https://github.com/turbo998/data-lab/blob/main/docs/retail-stream-window-finality-selection-faq.en.md). The canonical index includes subsequent topics; a static website collection represents only its approved snapshot.

## Offline exercises

Run in a Data Lab checkout; no cloud or customer data:

```powershell
node --test docs\enterprise-data-ai-20261223\declared-route.test.cjs docs\enterprise-data-ai-20261223\order-replay.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261223\master-keys.test.cjs docs\enterprise-data-ai-20261223\bom-demand.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\batch-results.test.cjs docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\financial-number.test.cjs docs\enterprise-data-ai-20261223\production-counter.test.cjs
```

Explain states, not just passes: declared routing is not observed routing; per-item volume is not pack total; UTC windows do not execute DST rules; known identity union does not certify complete sources; batch completion does not approve business actions.

## Review deliverable

Record business units, identity/purpose, input/definition revisions, native feature stages, unknowns/failures, cost assumptions and approved release scope. Qualify Microsoft Fabric, Databricks, Snowflake, Google BigQuery and AWS paths before comparing complete TCO.

All budgets and local rows are **synthetic**. No cloud performance, model accuracy, native time-zone/routing/enforcement experiment or procurement, billing, close or PIM operation was performed.
