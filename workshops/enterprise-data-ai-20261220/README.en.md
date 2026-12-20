# Enterprise Data+AI application and architecture selection workshop

> [中文](README.md) · Public baseline checked: 2026-12-20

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
Review the new IQ connection's preview status, identity and source support.

No internal PPTX, author details, customer data, account identifiers or credentials
are committed. Budget values are `synthetic`; no cloud platform benchmark was run.

## Production review

- [ ] Business/data owners approve metric definitions and contracts
- [ ] Users, service identities, revocations and tenants have positive/negative tests
- [ ] Query, retrieval, cache, export and transaction permissions are separate
- [ ] Release status, language, region and private-network support are verified
- [ ] TCO includes licensing, queries, storage, network, labor and recovery
- [ ] Diagrams, synthetic arithmetic and documented limits are not presented as measurements
