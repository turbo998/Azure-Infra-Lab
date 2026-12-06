# R457 — Receivables aging: two as-of controls are not collection authority

**Scope:** enterprise AR operations and finance reporting. Verified sources accessed 2026-12-07. All examples are **synthetic**, not live receivables, cloud benchmarks or vendor prices. AI-assisted reference design; finance, credit/collections and security owners must accept production use.

## 1. What decision does this architecture support?

Show how a declared receivable balance moves across a **due-date aging** definition without confusing balance selection, snapshot freshness and collections actions. The native Customer aging report separates **Balance as of** (transaction cutoff) from **Aging as of** (aging-bucket date), and permits transaction, due or document date criteria [S1]. A current invoice amount cannot reconstruct a prior-cutoff open balance without settlement history and an approved accounting contract.

Architecture recommendations, not rankings: consider Fabric for a Power BI-led reporting estate; Databricks for established data engineering/ML workflows; Snowflake for SQL-led warehouse operations; AWS/Redshift or GCP/BigQuery when the corresponding cloud owns data, identity and operations. Contract reproducibility and the existing skills/licensing estate matter more than a synthetic query cost.

## 2. What is the minimum business data contract?

Retain `legal_entity, customer_party_id, transaction_id, posting_date, due_date, document_date, balance_as_of, aging_as_of, aging_basis, aging_definition_version, open_minor_units_as_of_cutoff, currency, settlement_revision, snapshot_revision, dispute_status, release_scope`. Separate transaction and accounting currencies, gross invoice amounts, settled amounts, unapplied payments, credit balances, fees and disputed items. Do not net currencies or legal entities by display name.

Native aging snapshots are point-in-time records. Company-range selection is limited to entities configured for centralized payments; selected transactions are combined for the same party ID and converted to the currency of the entity signed into during snapshot creation [S2]. This is not a generic cross-company/cross-currency sum. The report has explicit options for negative balances, zero-balance exclusion, transaction currency and unsettled-payment positioning [S1].

## 3. How do five reference paths preserve that contract?

![Five alternative analytics paths preserve settlement and cutoff versions before authorized AR reporting; collections actions remain native](architecture.svg)

| Path | Proposed data plane | Control-plane ownership / fit |
| --- | --- | --- |
| Microsoft Fabric | Approved ERP extracts → cutoff/open-item facts → semantic model → authorized AR BI | Finance owns definitions and scope; candidate for an existing Power BI estate. |
| Azure Databricks | Approved extracts → versioned settlement/open-item tables → SQL/BI | Candidate for engineering-heavy transformations; preserve deterministic cutoff replay and access. |
| Snowflake | Approved open-item/settlement facts → governed SQL → BI | Candidate for SQL-led reporting; pin entity/currency/cutoff contracts. |
| AWS / Redshift | Approved extracts → warehouse facts → SQL/BI | Candidate for AWS-centered operations; include ingestion, orchestration and BI ownership. |
| GCP / BigQuery | Approved extracts → cutoff facts → SQL/BI | Candidate for GCP-centered operations; retain source revisions and analytical authorization. |

These are proposed alternative architectures, not deployed feature/performance comparisons. An AI explanation may cite authorized invoice/settlement evidence; it must not contact debtors, post journals, settle transactions, waive fees or authorize write-offs.

## 4. What TCO should procurement compare?

The [offline workbench](workbench.en.html) takes quoted monthly **compute, storage, ingestion, networking, BI, AI and operations** subtotals, horizon H, extra dual-run D and one-off migration/validation M. `TCO = sum(monthly subtotals) × (H + D) + M`; H is 1–120 whole months, D is 0–H. The complete recurring subtotal is duplicated during dual run; do not duplicate the same transition cost in M.

Include settlement-history retention, periodic snapshot rebuilds, reconciliation, FX/version evidence, tenant/role testing, operational support and owner review in the quotes. Missing costs remain unknown; explicit zero is valid. Money uses plain nonnegative decimal inputs with at most two fractional digits and integer cents. Tax, FX, discounting and growth are outside this simplified TCO. No vendor is assigned a fabricated price, capacity, savings or measured latency.

## 5. What does the local calculator establish—and not establish?

For **one nonnegative declared open item**, posting date ≤ balance cutoff determines local inclusion; due-date age is `aging date − due date` in whole **civil calendar days**, not elapsed hours or business-calendar SLA minutes. Valid `YYYY-MM-DD` dates are interpreted as business-date labels via UTC arithmetic, not timestamp conversions. Due day belongs to `current`; then 1–30, 31–60, 61–90 and 91+ are the local definition. Both as-of controls are independent; no implicit equality/order constraint is imposed.

The caller must supply the open amount **as of the selected cutoff**. The tool does not reconstruct settlements or reproduce native aging periods, negative customer net balances, unapplied-payment placement or FX. A zero/excluded item is explicitly distinguished from unknown balance evidence. Failed release/balance evidence or a known dispute blocks review; unknown evidence/dispute is incomplete. Even a past-due item with complete reported evidence goes only to owner review.

Native snapshots can be stale; an optional bypass skips recalculation of packing-slip subtotal, open-order subtotal and credit available [S2]. Do not change production parameters blindly or assume those credit fields refreshed with the aging result. Customer pools organize/filter collections work; native page defaults and agent/pool options are not a substitute for independently verified analytical authorization [S3].

## 6. What acceptance evidence and source boundaries are required?

Replay due-day, 30/31, 60/61, 90/91, leap-date, posting-cutoff equality, late posting, partial settlement, unapplied cash, credit balance, disputed item, cross-entity party/currency and denied-user cases against an approved native report/snapshot. Record both as-of dates, basis, period-definition version, currency options, entity scope, settlement revision and generation time. Compare item-level and net totals; equal aggregates alone do not prove correct allocation.

Native collections include consequential actions. For example, write-off marks customer transactions for settlement and creates journal lines based on marked net amounts and currency/dimension/posting-profile combinations [S3]. This calculator performs none of those actions and does not classify debt as collectible, impaired or legally enforceable.

**Sources — fetched 2026-12-07:**

- **S1:** [Customer aging report](https://learn.microsoft.com/dynamics365/finance/accounts-receivable/customer-aging) — separate as-of fields, criteria and currency/payment/negative-balance parameters.
- **S2:** [Customer aging snapshots](https://learn.microsoft.com/dynamics365/finance/accounts-receivable/customer-aging-snapshot) — point-in-time scope, centralized-payment entity range, same-party conversion and credit-calculation bypass.
- **S3:** [Collections management key concepts](https://learn.microsoft.com/dynamics365/finance/accounts-receivable/cm-collections-concepts) — snapshot display, customer pools, agent access options and write-off journal consequences.

**Confidence:** high for the cited native parameter boundaries; production contract and cloud suitability remain unverified architecture recommendations. Product behavior/licensing changes; confirm current documentation and procurement quotes before commitments.
