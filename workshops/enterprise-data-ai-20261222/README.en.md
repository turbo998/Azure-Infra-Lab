# Enterprise Data+AI workshop: business contracts before platform comparisons

> [中文](README.md) · Shift: 2026-12-22 · Public sources checked: 2026-12-22/23

The [canonical bilingual Data Lab package](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261222)
owns six-section FAQs, Mermaid, official-icon SVGs, interactive H5 workbenches and seven-card architecture briefs.
This repository owns workshop orchestration, not copied implementations or historical simulation claims.

## Start from a customer question

| Customer question | Learning entry | Boundary to explain |
| --- | --- | --- |
| Why does $200 become $300 after joining campaign touches? | [Retail order/touch grain](https://github.com/turbo998/data-lab/blob/main/docs/retail-order-grain-fanout-selection-faq.en.md) | Distinct money is not transaction deduplication; overlapping membership is not additive |
| Why can one inventory column trigger reseeding? | [Manufacturing CDC schema/recovery](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-cdc-schema-reseed-selection-faq.en.md) | Source/connector contracts differ; reset, re-sync and restart are not interchangeable |
| May a transferred analyst reopen old summaries and citations? | [Financial retrieval/revocation](https://github.com/turbo998/data-lab/blob/main/docs/financial-research-retrieval-revocation-selection-faq.en.md) | SQL rights, retrieval ACLs and saved-artifact audiences need separate acceptance |
| Why do serverless services have different billable units? | [SaaS scan/capacity pricing](https://github.com/turbo998/data-lab/blob/main/docs/saas-analytics-scan-capacity-pricing-selection-faq.en.md) | Name engine/mode/region; public rates do not establish matched-workload TCO |
| Should a store's past sales move after a territory change? | [Effective and previously known history](https://github.com/turbo998/data-lab/blob/main/docs/retail-territory-history-bitemporal-selection-faq.en.md) | Restatement, SCD2, bitemporal history and storage time travel differ |
| Do HTTP 200 and successful SQL prove a full total? | [Native result/pagination completeness](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-data-agent-result-completeness-selection-faq.en.md) | Execution, complete retrieval and business scope require separate checks |
| Why does zero-copy ERP federation still need a source budget? | [Federation, read topology and analytical replicas](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-erp-federation-source-budget-selection-faq.en.md) | Zero-copy is not zero source work; CPU seconds are not response time |
| Does displaying euros as dollars perform conversion? | [Financial FX grain and policy revisions](https://github.com/turbo998/data-lab/blob/main/docs/finance-fx-rate-grain-reporting-policy-selection-faq.en.md) | Separate values, rate contracts, rounding and formatting from Finance signoff |
| Do open tables make five-platform application moves free? | [Platform profiles and migration horizons](https://github.com/turbo998/data-lab/blob/main/docs/retail-five-platform-open-table-migration-selection-faq.en.md) | Data, catalogs/identity, metrics and agents differ; lower monthly is not payback |
| Native or custom financial Data Agents? | [Semantic and execution contracts](https://github.com/turbo998/data-lab/blob/main/docs/finance-data-agent-semantic-execution-selection-selection-faq.en.md) | Templates, VQR, ontology, generation/execution/coverage are not one mechanism |
| Can Mirror replace an operational event bus? | [Analytical replicas and CDC events](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-cdc-replica-event-bus-selection-selection-faq.en.md) | Separate current tables, changes, domain intent and consumer effects |
| Do fewer than top-k hits prove no answer? | [Hybrid retrieval and candidate budgets](https://github.com/turbo998/data-lab/blob/main/docs/retail-hybrid-retrieval-filter-budget-selection-faq.en.md) | Lexical/semantic/filter/revision/access contracts never relax for recall |
| Why do RLS-isolated customers still compete for compute? | [SaaS data versus workload isolation](https://github.com/turbo998/data-lab/blob/main/docs/saas-embedded-analytics-workload-isolation-selection-faq.en.md) | Data, compute and chargeback differ; this model has no nonnegative savings intersection |

The package index includes later independent studies; this is a selected teaching order, not a final round count.

## A 90-minute architecture review exercise

1. **Business contract**: fix objects, grain, currency, time, watermark, audience and allowed actions.
2. **End-to-end architecture**: separate OLTP, Bronze/Silver/Gold, native semantics, document retrieval, identity control and business execution.
3. **Five-platform selection**: compare Fabric, Databricks, Snowflake, GCP and AWS under the same contract; assess pgvector, Milvus or Qdrant where justified.
4. **Failure and recovery**: discuss fanout, schema reseeding, revocation failure, saved output, queuing and billing minima.
5. **PoC contract**: specify values, rights, recall, P95, concurrency and recovery evidence; missing measurements are not zero.

## Offline synthetic exercises

Run in a Data Lab checkout:

```powershell
node --test docs\enterprise-data-ai-20261222\order-grain.test.cjs docs\enterprise-data-ai-20261222\reseed-budget.test.cjs docs\enterprise-data-ai-20261222\territory-history.test.cjs docs\enterprise-data-ai-20261222\result-coverage.test.cjs docs\enterprise-data-ai-20261222\source-budget.test.cjs docs\enterprise-data-ai-20261222\fx-translation.test.cjs
```

The order exercise preserves tenant/order and currency boundaries while exposing naive-join and distinct-value errors.
Recovery uses **net processing headroom**; apply rates no faster than arrivals do not yield an invented finite catchup time.
History selection distinguishes effective/system-known time, half-open boundaries, conflicts and unknowns.
Result coverage distinguishes success, partial pages, truncation, unknown totals and exact large counts using normalized declared metadata, not real provider-response parsing.
Source budgeting models explicit logical-demand/CPU assumptions; cache loss can make assumed headroom negative, without predicting transaction SLOs.
FX uses assigned rate keys and restricted integer arithmetic, blocking totals on missing/ambiguous rates without selecting accounting policies or approving market quotes.
None executes cloud queries, production authorization, CDC or inference.

## Current capabilities worth validating

Separate base Fabric Data Agent GA from Preview Ontology Agent and semantic-source templates/configuration.
Qualify F0/category billing by current workload and feature scope.
Some Azure Search native ACL capabilities are GA for a specified API, not every source or feature.
Databricks one-to-many metrics, Openflow valid replication-key changes and Athena DuckDB Preview
need current official text and runtime-specific acceptance.
The FAQs record sources, dates and limitations without claiming every feature launched today.

## Delivery gates

- [ ] Owners exist for sources, grain, semantics, watermarks, rights and revisions
- [ ] Query, replication or indexing success is not business/production approval
- [ ] Cold/warm, queues, deletes, unknowns, partial results and rollback have explicit behavior
- [ ] Compare matched data/audiences/load, not supposedly equivalent CU/DBU/credit/slot/DPU
- [ ] Separate synthetic budgets, public price observations and cloud measurements
- [ ] Exclude internal slides, customer data, machine paths and credentials
