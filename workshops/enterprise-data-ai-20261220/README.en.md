# Enterprise Data+AI application and architecture selection workshop

> [中文](README.md) · Night: 2026-12-20 · Public sources checked through: 2026-12-21

This workshop applies FabCon/Fabric IQ business semantics to mainstream retail,
manufacturing, insurance/finance and B2B SaaS architecture decisions.
The canonical studies live in
[`turbo998/data-lab`](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261220).
This repository owns workshop orchestration, not independently evolving copies.

## Choose the customer question

| Customer question | Architecture decision |
| --- | --- |
| Why do store chat and BI disagree? | [Retail metrics, store access and five-platform Q&A](https://github.com/turbo998/data-lab/blob/main/docs/retail-governed-data-agents-selection-faq.en.md) |
| Why can an updated WMS still yield wrong inventory? | [Mirroring/CDC deletes, DDL and watermarks](https://github.com/turbo998/data-lab/blob/main/docs/inventory-cdc-contracts-selection-faq.en.md) |
| How do report explanations combine with metrics? | [Insurance financial research: SQL and authorized documents](https://github.com/turbo998/data-lab/blob/main/docs/insurance-financial-hybrid-rag-selection-faq.en.md) |
| Why is a valid token insufficient for isolation? | [SaaS identity, data, compute and output boundaries](https://github.com/turbo998/data-lab/blob/main/docs/saas-embedded-tenant-isolation-selection-faq.en.md) |
| Why doesn't lower monthly spend guarantee first-year savings? | [Five-cloud migration and overlap costs](https://github.com/turbo998/data-lab/blob/main/docs/multi-cloud-migration-economics-selection-faq.en.md) |
| Does a merged profile authorize campaigns? | [Customer 360 identity, fields and purposes](https://github.com/turbo998/data-lab/blob/main/docs/customer360-identity-consent-selection-faq.en.md) |
| Is a lineage graph enough for reporting? | [Metrics, approval and immutable evidence](https://github.com/turbo998/data-lab/blob/main/docs/regulatory-report-evidence-selection-faq.en.md) |
| Does a supplier link imply free sharing or one reader? | [Details, aggregates and regional contracts](https://github.com/turbo998/data-lab/blob/main/docs/supplier-data-sharing-contracts-selection-faq.en.md) |
| Can usage tags directly produce customer invoices? | [Tenant FinOps and local synthetic reconciliation](https://github.com/turbo998/data-lab/blob/main/docs/tenant-analytics-chargeback-selection-faq.en.md) |
| Why can an application fail after table recovery? | [Five-platform Data+AI recovery contracts](https://github.com/turbo998/data-lab/blob/main/docs/multi-cloud-data-ai-recovery-contract-selection-faq.en.md) |
| How choose Azure Search, pgvector and specialized stores? | [Seven hybrid retrieval substrates](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-hybrid-retrieval-substrates-selection-faq.en.md) |

These are entry points, not a topic count. The [complete bilingual/H5 index](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261220)
also covers retail recommendations, gaming retention, manufacturing maintenance,
forecasting, connected vehicles and commercial governance. Each independent guide
includes six-section FAQs, Mermaid, official-icon SVGs, workbenches and seven cards.

## Review sequence

1. Define business metrics, users and allowed actions. Executable SQL is not a correct answer.
2. Separate OLTP transactions, gold analytics, retrieval and business execution.
3. Compare Fabric, Databricks, Snowflake, BigQuery and AWS against actual data
   residence, identity paths and team capability, not unverified rankings.
4. Design a matched-data/semantics/access/load PoC and obtain comparable regional quotes.
5. Adjust explicitly synthetic budgets in the H5 workbenches. Seven-card cloud
   latency stays `null`; it is not a measured SLA.

## Relationship to FabCon

Use the [FabCon/SQLCon 2026 baseline](../fabcon-sqlcon-2026/README.en.md)
for business semantics, OneLake and Data+AI context. Current public official
documentation determines the new guides' implementation boundaries.
Distinguish the Data Agent product, Fabric IQ and Foundry tool integration:
the legacy Foundry Data Agent tool notice does not deprecate the product.
Review Microsoft Foundry's Fabric IQ tool connection for preview, identity and
source support. It is distinct from the Foundry IQ (Azure AI Search) retrieval
service and does not share one universal permission contract.

No internal PPTX, author details, customer data, account identifiers or credentials
are committed. Budget values are `synthetic`; no cloud platform benchmark was run.

## Production review

- [ ] Business/data owners approve metric definitions and contracts
- [ ] Users, service identities, revocations and tenants have positive/negative tests
- [ ] Query, retrieval, cache, export and transaction permissions are separate
- [ ] Release status, language, region and private-network support are verified
- [ ] TCO includes licensing, queries, storage, network, labor and recovery
- [ ] Diagrams, synthetic arithmetic and documented limits are not presented as measurements
