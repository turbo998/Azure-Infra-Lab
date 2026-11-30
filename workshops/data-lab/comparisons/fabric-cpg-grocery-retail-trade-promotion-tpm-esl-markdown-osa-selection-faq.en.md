# CPG & Grocery Retail Trade Promotion Management (TPM), IoT Electronic Shelf Label (ESL) Perishable Markdown & On-Shelf Availability (OSA) Rescue Comparison (`R397` · `Scenario ON` · `#405` SVG)

> **Companion Reference**: This comparison brief in `workshops/data-lab/comparisons/` pairs with the full architectural guide [`docs/cpg-grocery-retail-trade-promotion-tpm-esl-markdown-osa-selection-faq.en.md`](../../../docs/cpg-grocery-retail-trade-promotion-tpm-esl-markdown-osa-selection-faq.en.md), benchmarking **Microsoft Fabric + Fabric IQ + Foundry IQ + Agent 365** against **Databricks, Snowflake, Google BigQuery, and AWS Lakehouse** across CPG trade promotion causal lift, IoT ESL dynamic markdowns, store OSA phantom-inventory rescue, and EDI 812 bill-back deduction RAG.

![CPG & Grocery Retail TPM, IoT ESL Dynamic Markdown & OSA Rescue Architecture Comparison](../assets/svg/405-fabric-cpg-grocery-retail-trade-promotion-tpm-esl-markdown-osa-selection-faq.svg)

---

## 1. Architectural Comparison Across the 4 Core CPG & Grocery Workflows

| Workflow Pillar | Legacy CPG & Grocery Bottleneck | Microsoft Fabric + IQ + Agent 365 Unified Loop | Sealed Benchmark Result (`R397`) |
| :--- | :--- | :--- | :--- |
| **1. TPM Baseline Lift & Cannibalization Graph (`DL-1629`)** | >65% of trade promotions lose net margin due to unmeasured pantry loading and sibling-SKU cannibalization | OneLake zero-copy joins SAP shipments + EDI 852 POS + Circana panels + Fabric IQ 8-Hop Cannibalization Ontology | **`16 ms`** routing (`Act automatically`, conf `0.988`), isolating true net incremental ROI and lifting trade spend efficiency by **+22.4%** |
| **2. IoT ESL Perishable Markdown & OSA Rescue (`DL-1630`)** | 3%–6% perishable shrink from late manual stickers; 8%–12% empty-shelf OSA gaps from backroom phantom inventory | Eventstream (`2.71M EPS`) + KQL scan-velocity anomaly detection + 8-Hop Store-DC OSA Ontology + Activator auto ESL markdown & associate PDA alert | **`16 ms`** routing (`Act automatically`, conf `0.985`), cutting perishable waste by **38%** and protecting **`$1.42M`** in margin & OSA revenue |
| **3. EDI 812 Trade Deduction & Display Audit RAG (`DL-1631`)** | 8%–12% of retailer off-invoice bill-back deductions are post-window or non-compliant but slip past manual finance checks | Foundry IQ SSD DiskANN (`1.665B` vectors at `$7,560/mo`) indexes JBP contracts & endcap photos + DirectLake POS verification + Agent 365 dispute gate | **`16 ms`** gate (`Confirm`, conf `0.876`), freezing **`$185K`** in invalid bill-back claims pending Category Director sign-off |
| **4. 58,000 Store Manager & Category Buyer BI (`DL-1632`)** | 8 AM 4,200-store morning huddles spike cloud warehouse bills and cost `$235,760/mo` in frontline BI Viewer seats | Fabric F64 includes `49,140` free store Viewers + DirectLake V-Order zero-copy framing + live Excel cubes for HQ buyers | **`$22,480/mo`** vs. **`$1,169,900/mo`** fragmented 5-cloud stack (**`-$1,147,420/mo` saved · exact `52.0x` lower TCO!**) |

---

## 2. `R397` Sealed Ontology Simulation Trace (`cpg_grocery_retail_tpm_esl_markdown_osa_1629` · `291st` Simulation)

```json
{
  "scenario_key": "cpg_grocery_retail_tpm_esl_markdown_osa_1629",
  "event_type": "CPG & Grocery Trade Promotion TPM Lift, IoT ESL Perishable Markdown & 8-Hop OSA Phantom-Inventory Rescue",
  "entity_id": "SKU-GROCERY-88412-ORGANIC-BERRIES / STORE-1104 / ESL-TAG-9941 / PROMO-TPM-BOGO-2026Q4",
  "ontology_hops": [
    "Hop 1: Store #1104 POS T-Log Stream & Shelf Edge-CV Camera (Zero Scans for 45m vs. 28 Packs ERP On-Hand)",
    "Hop 2: Backroom Walk-In Cooler RFID & Receiving Pallet Twin (Pallet #PL-904 Unpacked in Cooler Bay B3)",
    "Hop 3: Perishable Lot Shelf-Life Tracker (48,000 Organic Berry Packs Across 4,200 Stores <18h to Expiry)",
    "Hop 4: IoT Electronic Shelf Label (ESL) Gateway & Price Elasticity Curve (Optimal 35% Markdown Window)",
    "Hop 5: CPG Joint Business Plan (JBP) Trade Ledger & Sibling SKU Cannibalization Graph (DoubleML Lift)",
    "Hop 6: Retailer EDI 812 Off-Invoice Bill-Back Claim ($185K Deduction vs. Contracted Promo Dates)",
    "Hop 7: Regional Cold-Chain DC Cross-Dock & Inbound Reefer Fleet ETA (Safety Stock Reallocation)",
    "Hop 8: Agent 365 Store Execution & Trade Finance Guardrail (Auto ESL + Associate Alert; Confirm Claim Dispute)"
  ],
  "blast_radius": "4,200 Grocery Stores + 18.5M ESL Digital Price Tags + $4.2B Annual Trade Promotion Budget ($1.42M Perishable Waste & OOS Risk Protected)",
  "guardrail_action": "Auto-trigger 35% ESL dynamic markdown on 48,000 expiring organic berry packs, dispatch store-associate OSA restock alert for 1,140 phantom-inventory aisles, and freeze $185K invalid off-invoice trade deduction claim pending Category Director sign-off",
  "routing_latency_ms": 16
}
```
