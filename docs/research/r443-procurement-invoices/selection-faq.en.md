# R443 — Purchase-to-pay invoice exceptions: five-platform data and AI selection FAQ

[中文](selection-faq.zh-CN.md) · [Precheck and TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg)

Reference architecture for supplier invoices, purchase orders and goods receipts. Verified 2026-12-07 BJT. **Synthetic policy-precheck fixtures only, not invoice-extraction or straight-through-processing benchmarks.** AI-assisted; AP, procurement, security and treasury owners must approve real operations.

## 1. Executive summary: extraction is not payment authorization

Separate document intake/extraction, governed matching evidence, AP exception review and ERP/payment execution. A legible invoice, high extraction confidence or an LLM explanation cannot authorize payment. Duplicate detection and vendor-master/bank-detail controls belong to authoritative business processes.

Consider Fabric when AP reporting is Power BI-led, Databricks when document preparation and engineering/ML dominate, Snowflake when AP analytics is warehouse-centered, and AWS/GCP compositions when data and operating skills already reside there. These are architectural judgments, not native-feature or quality rankings.

The proposed Microsoft path combines separately governed Document Intelligence extraction with Fabric analytics. Document Intelligence can extract invoice fields and line items [S1]; neither service is assumed to replace the ERP matching policy or payment authority.

## 2. What contract makes invoice evidence auditable?

Define `legal_entity, vendor_id, invoice_id, invoice_revision, po_line_id, receipt_line_id, currency, unit_of_measure, policy_version`. Preserve original document hash, page/field evidence, extraction model version, source revisions and reviewer decisions. Normalize invoice identity within the approved vendor/legal-entity scope; a document hash alone cannot identify semantic duplicates.

Allocation matters: a receipt already invoiced must not be reused for a new invoice. Partial invoices, reversals and credit notes require versioned allocation history. Validate quantity units and net unit-price semantics before comparing; gross price can differ because of discounts, charges and taxes.

Supplier text is untrusted input. AI can explain discrepancies with source references but cannot change tolerances, supplier bank details, receipt quantities or approval status. Segregate requester, approver, vendor-master administrator and payment operator.

## 3. How should five candidate stacks divide responsibilities?

![Five analytical paths produce evidence for AP review; ERP and treasury retain posting/payment authority](architecture.svg)

| Candidate | Proposed analytical / AI path | Fit and boundary |
| --- | --- | --- |
| Microsoft | Quarantined invoice → Document Intelligence → governed Fabric evidence → AP dashboard | Power BI-led AP reporting; extraction and analytical capacity are separate cost/security boundaries [S1]. |
| Databricks | Selected extraction service → governed document/PO/receipt tables → engineering/ML → selected BI | Engineering-led preparation; compare matched evidence, not unsupported claims of equal OCR quality. |
| Snowflake | Selected extraction service → governed AP tables → SQL/selected AI → BI | Warehouse-centered AP analytics; include serverless/feature compute, storage and transfer [S3]. |
| AWS composition | Selected extraction service → governed storage/warehouse → selected AI/BI | Candidate for AWS-centered estates; validate the actual selected document service and integrations. |
| GCP composition | Selected extraction service → governed warehouse → selected AI/BI | Candidate for GCP-centered estates; validate the actual selected document service and integrations. |

Three-way matching compares invoice/PO price and invoice/selected receipt quantity under configured policy [S2]. This design preserves that ERP control rather than reinventing it in a lakehouse.

The SVG uses text labels, not substitute vendor icons. Arrows are proposed integration flows, not native connector or feature-parity guarantees. No automatic bank change, payment or journal posting is implemented.

## 4. What does the illustrative precheck do, and what is its TCO?

The [workbench](workbench.en.html) performs a **single-line receipt-capacity and unit-price precheck**, not complete ERP three-way matching:

```text
receipt balance = received units − previously invoiced units
price within policy:
  abs(invoice unit cents − PO unit cents) × 10000 <= PO unit cents × tolerance bps
duplicate unknown/suspected → evidence/review
invoice units > receipt balance → receipt exception
price outside policy → price exception
otherwise → AP review required, NOT payment approved
```

Inputs are whole units and integer cents; PO price must be positive. Credits, free goods, tax, discounts, charges, currencies, receipt-line selection and multi-line allocation are excluded. The synthetic 100-bps policy is editable, not a universal accounting rule. A negative receipt balance remains visible.

Seven monthly quoted subtotals cover compute, storage, ingestion, networking, BI, AI and operations. Include document pages, retries, model validation, manual exception review, audit retention, DR and fully loaded labor. Add migration/validation and extra dual run via the [R440 formula](../r440-revenue-close/selection-faq.en.md). Unknown is not zero; the USD calculator excludes tax, FX, discounting and growth.

## 5. What pilot evidence is required before AP rollout?

Use an approved bilingual invoice set spanning poor scans, rotated/multi-page documents, partial receipts, duplicate resubmission, changed bank instructions, credit notes and tax/discount variations. Evaluate extraction correctness and missing fields separately from matching/approval outcomes. Do not interpret an extraction confidence score as calibrated payment safety.

Validate exact receipt allocations, cumulative invoice history, tolerance boundaries and authorized overrides in the ERP. Replay duplicate submissions, race concurrent approvals, and verify posting idempotency and audit trails. Retain rollback to the existing AP process.

Disclose region, service/model version, page count, query load, repeats, reviewer time and total billable usage. Measure intake-to-review and review-to-post separately. **This round has no extraction accuracy, cloud latency, payment-loss reduction or straight-through-processing measurements.** Missing values remain null.

## 6. How do architects reproduce and govern this round?

From the repository root:

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r443-procurement-invoices\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r443-procurement-invoices\precheck.test.cjs
git diff --check
```

The generator validates four independent expected prechecks and seals `report.json`; each of seven 900×1125 cards displays its digest. Offline HTML embeds the shared cost arithmetic and styles. No invoice is uploaded and no tenant/payment API is called.

**Sources:** [S1: Document Intelligence invoice model](https://learn.microsoft.com/azure/ai-services/document-intelligence/prebuilt/invoice?view=doc-intel-4.0.0) and [S2: AP invoice matching overview](https://learn.microsoft.com/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching), full pages retrieved 2026-12-07 BJT; [S3: Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall), retrieved 2026-12-06.

High confidence in the retrieved extraction/matching distinctions; platform recommendations remain tenant-dependent. Verify current region, licensing and quotes in the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and selected vendor calculators. This is not accounting, procurement-policy or payment authorization advice.
