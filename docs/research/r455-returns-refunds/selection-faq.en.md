# R455 · Returns and refunds: a credit-only return does not require physical receipt

**Finding:** The synthetic paid cap leaves $60.00 after $40.00 consumed/reserved refunds. A $60.00 request fits exactly; $60.01 misses by one cent. A reviewed credit-only category does not require physical return, but neither category nor arithmetic executes a refund.

Provenance: **synthetic**, `independently_reproduced=false`. [Return/refund-cap and TCO workbench](workbench.en.html) · [Seven cards](cards.en.html) · [HD architecture](architecture.svg) · [Report](report.json). No customer/payment details, inventory posting, credit note, processor call, bank file or refund reservation were used.

## 1. What business decision does this support?

A retail/service finance and returns team wants a traceable refund-request preflight across order, RMA, inventory disposition, eligible paid funds and previous refund exposure. Return authorization, acceptance, restocking/scrapping, customer credit and payment processing are different decisions.

Dynamics 365 Supply Chain Management distinguishes physical returns and **Credit only**. A physical return order does not itself require acceptance or a customer credit. Credit only explicitly permits credit without physical return [1]. Do not force every credit through a warehouse receipt or assume every returned item goes back into inventory.

## 2. What is the funds and return-policy contract?

Define one original eligible captured/settled funds scope, currency, payment rail, customer/order/RMA identity, refund-request ID and cutoff. `usedAmount` includes nonoverlapping completed refunds **and active reserved refund exposure**, without counting the same refund twice. The local bounded paid-cap policy excludes other entitlements, goodwill credits, tax recalculation and FX; a native credit balance can have a different basis.

Funds evidence covers the reviewed paid/currency/exposure source. Policy evidence covers the approved return category, refund scope and applicable processor/workflow. The local categories are an **ordinary receipt-required physical review** and a reviewed **credit-only** review. Unknown physical receipt does not block credit-only, but a known failed receipt/dispute remains a conservative review blocker in either local category.

This is not the complete native policy engine. Approved Commerce advance-credit and other exceptions are not modeled. No input selection grants an operational return or payment permission.

## 3. What native effects must remain in the operational system?

Disposition actions have different stock and financial effects: Credit, Credit only, Scrap, replacement actions and Return to customer are not interchangeable [1]. A packing-slip/invoice update can commit inventory/financial consequences. Keep originating lines, units, disposition and invoice/settlement evidence separate in analytics.

Finance customer-payment journals support configured credit-note, prepayment and manual refund scenarios [2]. Commerce behavior is payment-method dependent: configured credit-card return invoicing can call the processor, while other methods use different vouchers/flows. **Advance credit** can issue the refund after successful return submission before return invoicing when the documented options are enabled [3]. Therefore “refund always waits for received inventory/invoice” is false.

Commerce **Apply credit** can offset a linked replacement order rather than issue an external refund; option ordering matters, and setting it after Complete does not automatically recalculate the already applied refund [3]. Do not toggle production parameters or recreate documents to repair an analytical discrepancy. Cash discounts can also make a credit note's settlement amount differ from face value [4].

## 4. How do the five analytics paths compare?

| Candidate | Reference return/refund path | Fit / boundary |
|---|---|---|
| Microsoft Fabric | Approved order/RMA/AR/payment events → reconciled return facts → semantic BI | Microsoft-centered retail/finance reporting; preserve disposition, settlement and separate downstream access. |
| Azure Databricks | Approved multi-channel event histories → temporal return/payment reconciliation → BI | Complex event ordering, partial returns and duplicate exposure; maintain request identity and source versions. |
| Snowflake | Approved merchant/ERP/processor extracts → governed returns/refund warehouse → BI | Warehouse-centered cross-channel reconciliation; distinguish inventory events, credit balances and paid-funds scope. |
| AWS composition | Approved commerce exports → lake/warehouse refund evidence → approved BI | AWS-centered commerce estate; quote processor/source movement, identity, semantic and operations responsibilities. |
| GCP composition | Approved commerce exports → analytical return/payment facts → approved BI | GCP-centered estate; verify transfers, payment-data boundaries, scoped serving and separate BI/operations costs. |

These are candidate compositions, not equivalent native connectors, source-table guarantees, payment connectors or verified regions. Optional AI explanations can cite the source facts; they cannot authorize a refund, restock, scrap, replacement or customer message.

## 5. What does the calculator verify and what belongs in TCO?

Amounts are same-scope USD inputs parsed as exact cents, at most two decimals. `remaining = paid − consumed/reserved refunds`; `after request = remaining − request`. Previously consumed/reserved exposure cannot exceed this declared paid cap. Exact zero remaining after the request is within; a negative result is a paid-cap miss. Blank/null is not zero, while explicit all-zero values are valid arithmetic and still require owner review.

Failed funds/policy/receipt-dispute evidence blocks; unknown funds/policy or a required unknown physical receipt leaves review incomplete. A reviewed credit-only case can proceed to owner review without physical receipt, never execution. The calculator does not acquire a reservation, check concurrent writes or provide idempotency: the operational payment authority must atomically reserve/revalidate exposure and reconcile outcomes.

Quote compute, storage, ingestion, networking, BI, AI and operations monthly subtotals, including ERP/processor exports, event history, tax/settlement reconciliation, payment-data access, duplicate-request controls and review labor. `TCO = R × (H + D) + M`; dual run duplicates the full recurring subtotal. Tax, FX, discounting and growth are excluded from this model. Zero cost cannot repair failed policy evidence. No prices, refund losses or vendor rankings were measured.

## 6. What acceptance evidence is required?

Require the signed original-funds/currency/rail/exposure contract; approved RMA/disposition and refund workflow; consumed-versus-reserved reconciliation; exact-cent and overcap tests; duplicate/concurrent request handling; payment/credit/stock reconciliation; access evidence; and operational exception handling. Test credit-only without receipt, disputed receipt, advance-credit exclusions, replacement credits and mixed payment methods separately.

Returns/warehouse, AR/treasury/payments, security and analytics/procurement owners sign their boundaries. Native credit-note amount, payment execution and cloud latency remain null.

**Sources — accessed 2026-12-07:** [1] [Sales returns](https://learn.microsoft.com/dynamics365/supply-chain/sales-marketing/sales-returns), full fetch for physical/credit-only processes and disposition/invoicing; [2] [Customer-payment-journal refunds](https://learn.microsoft.com/dynamics365/finance/accounts-receivable/refund-customers), full fetch for configured credit-note/prepayment/manual scenarios; [3] [Commerce call-center refunds](https://learn.microsoft.com/dynamics365/commerce/call-center-refund-payments), fetched processor-trigger, advance-credit and replacement-credit sections; [4] [Customer partial payments](https://learn.microsoft.com/dynamics365/finance/accounts-receivable/customer-payments-partial-amount), fetched credit-note cash-discount section.

**Confidence:** High for local cents arithmetic and cited native boundaries; medium for proposed platform composition pending source/region/payment-scope verification. **Verified on 2026-12-07:** confirm current contracts, service eligibility, licenses and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before commitment.
