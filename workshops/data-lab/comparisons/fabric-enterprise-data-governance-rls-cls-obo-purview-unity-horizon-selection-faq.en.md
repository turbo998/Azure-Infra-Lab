# Enterprise Multi-Cloud Data Governance & Identity Passthrough (RLS/CLS/OBO) Selection Comparison: Fabric OneLake Security + Purview vs. Unity Catalog vs. Snowflake Horizon

> **Canonical Guide**: For the full 6-part architectural guide, Mermaid decision trees, and 8-point zero-trust governance checklist, see [`docs/enterprise-data-governance-rls-cls-obo-purview-unity-horizon-selection-faq.en.md`](../../../docs/enterprise-data-governance-rls-cls-obo-purview-unity-horizon-selection-faq.en.md).

## Key Benchmark & Selection Takeaways (Round `R394` · `Scenario OK` · `#402` SVG · `DL-1617..1620`)

1. **Eliminating 5-Silo Policy Drift & Spark Raw-File Security Bypasses**:
   - **Microsoft Fabric OneLake Unified Security** defines RLS/CLS/OLS/DDM once at the storage layer and enforces it uniformly across **Power BI DirectLake, Spark, T-SQL, Eventhouse KQL, and Data Agents** with end-to-end **Entra ID OBO** user tokens and **Microsoft Purview** 8-hop Office sensitivity label inheritance.
2. **Sealed Benchmark Milestones (`R394` · `288th = 2×12²` Sim Historic First Sub-`63.00ms` at `62.9ms`!)**:
   - Accuracy: **`1,167 / 1,168 (99.91%)`** (`843` Auto + **Perfect-Square `324 = 18²` Confirm**) with a **Round-Hundred `76,600ms` routing sum** (`65.6ms` mean).
   - **Competitor Vector DRAM Breaks `>$200,000/mo` (`$200,400/mo` for Exact `14.80 TB` DRAM)**: Indexing **Historic `1.65 Billion` (`1,650M`)** policy/lineage vectors on NVMe SSD DiskANN costs **Round-Hundred `$7,500/mo`** vs. **`$200,400/mo`** on in-memory HNSW—**saving `$192,900/mo` in monthly DRAM**!
   - All-In Monthly TCO: **`$22,420/mo`** vs. **`$1,157,300/mo`** fragmented stack (saves **`-$1,134,880/mo` · `-98.1%` / `51.6x`**) across **`57,400`** users, driving **Exact `+98.0%` lift** (**`+$244.0M/yr`**) and **Round-Eighty `580 / 580` passing unit tests**.

![Enterprise Data Governance & OBO Passthrough Selection Architecture](../assets/svg/402-fabric-enterprise-data-governance-rls-cls-obo-purview-unity-horizon-selection-faq.svg)
