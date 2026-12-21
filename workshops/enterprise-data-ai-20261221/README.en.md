# Enterprise Data+AI workshop: from business data to approved application outcomes

> [中文](README.md) · Shift: 2026-12-21 · Public sources verified through 2026-12-22

Canonical studies and demos live in the [Data Lab bilingual collection](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261221).
This repository owns workshop orchestration, not a second implementation. Prior-shift outputs remain separately archived.

## Choose a customer question

| Customer question | Architecture review material |
| --- | --- |
| Why do claims ledgers and finance controls disagree? | [Two-clock close and local synthetic reconciliation](https://github.com/turbo998/data-lab/blob/main/docs/insurance-claims-close-reconciliation-selection-faq.en.md) |
| Why can matching prices still fail invoice matching? | [POs, receipts, invoices and CDC repairs](https://github.com/turbo998/data-lab/blob/main/docs/procurement-invoice-receipt-matching-selection-faq.en.md) |
| Do successful redaction jobs authorize text release? | [Languages, versions, errors and review](https://github.com/turbo998/data-lab/blob/main/docs/contact-center-transcript-release-gates-selection-faq.en.md) |
| Do similar product names authorize SKU merges? | [Packs, units, crosswalks and context](https://github.com/turbo998/data-lab/blob/main/docs/retail-product-master-context-crosswalk-selection-faq.en.md) |
| Can analytic usage counters charge customers? | [Allowances and metering submission ledgers](https://github.com/turbo998/data-lab/blob/main/docs/saas-billable-usage-submission-ledger-selection-faq.en.md) |
| Do better model scores justify a retail rollout? | [Assignments, actual exposure and orders](https://github.com/turbo998/data-lab/blob/main/docs/retail-experiment-exposure-evidence-selection-faq.en.md) |
| Can analytical replicas transact orders? | [OLTP, replication, federation and AI reads](https://github.com/turbo998/data-lab/blob/main/docs/saas-oltp-analytics-serving-boundary-selection-faq.en.md) |
| Does successful OCR prove a complete agreement? | [Original pages and local coverage checks](https://github.com/turbo998/data-lab/blob/main/docs/contract-document-page-evidence-ingestion-selection-faq.en.md) |
| Does a clean-room name guarantee aggregate output? | [Computation, outputs and activation](https://github.com/turbo998/data-lab/blob/main/docs/retail-media-clean-room-output-contracts-selection-faq.en.md) |
| Do green pipelines approve usable reports? | [Quality, completeness and release watermarks](https://github.com/turbo998/data-lab/blob/main/docs/supply-chain-data-product-release-readiness-selection-faq.en.md) |

These are learning entry points, not a round count. The canonical collection lists subsequent topics.
Each study includes paired six-section FAQs, Mermaid, official-icon SVGs, H5 workbenches and seven-card architecture reports.

## Workshop order

1. Define business objects, grain, users, time and authorized actions.
2. Draw authoritative sources, OLTP/OLAP, retrieval and action boundaries.
3. Compare Fabric, Databricks, Snowflake, GCP and AWS under matched data, access, versions and output contracts.
4. Separate product GA, feature Preview/Beta, documentation changes and actual tenant enablement.
5. Review full TCO assumptions, then define an owner-approved PoC.

## Five offline exercises

Run in a Data Lab checkout:

```powershell
node --test docs\enterprise-data-ai-20261221\close-reconciliation.test.cjs
node --test docs\enterprise-data-ai-20261221\document-page-coverage.test.cjs
node --test docs\enterprise-data-ai-20261221\release-promotion-gate.test.cjs
node --test docs\enterprise-data-ai-20261221\point-in-time-features.test.cjs
node --test docs\enterprise-data-ai-20261221\genie-response-events.test.cjs
```

The first separates effective/knowledge times, currencies, unknown amounts and controls.
The second validates missing pages, selected scopes and original coordinates; coverage does not verify OCR meaning or legal validity.
The third follows the [retail Data+AI release contract](https://github.com/turbo998/data-lab/blob/main/docs/retail-data-ai-release-promotion-selection-faq.en.md):
green compilation cannot replace data, rights and environment evidence; complete synthetic evidence only reaches owner review, not deployment approval.
The fourth follows [feature availability and online/offline contracts](https://github.com/turbo998/data-lab/blob/main/docs/retail-feature-availability-online-offline-selection-faq.en.md):
separate event/actual-availability times, tenant/entity/versions and zero/unknown/missing values. It trains no model and does not certify production serving.
The fifth follows [customer streaming and recovery contracts](https://github.com/turbo998/data-lab/blob/main/docs/saas-data-agent-stream-recovery-selection-faq.en.md):
snapshot replacement, terminal failures and unknown acceptance in a synthetic Genie JSON subset—not actual SSE, authentication or all-cloud SDK tests.
No exercise calls cloud services or uses actual customer records/documents.

## Delivery gates

- [ ] Owners approve sources, semantics, rights and versions
- [ ] Model/parser/pipeline states are not business approvals
- [ ] Errors, partial outputs, unknowns and stale versions remain explicit
- [ ] Matched-scope PoCs and recovery paths are specified
- [ ] Synthetic costs are not measured performance, rates, accuracy or business returns
- [ ] No internal slides, real identifiers, protected originals or credentials are published
