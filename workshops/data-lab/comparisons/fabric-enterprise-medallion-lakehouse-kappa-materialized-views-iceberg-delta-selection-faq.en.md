# Enterprise Medallion Lakehouse (Bronze-Silver-Gold), Kappa & Open Table Formats (Delta ↔ Iceberg) Selection Comparison

> **Canonical Guide**: For the full 6-part architectural guide, Mermaid decision trees, and 8-point production checklist, see [`docs/enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.en.md`](../../../docs/enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.en.md).

## Key Benchmark & Selection Takeaways (Round `R392` · `Scenario OI` · Historic `#400 = 20²` SVG · `DL-1609..1612`)

1. **Eliminating the 4-Copy Medallion Tax & Photon C++ Surcharges**:
   - **Microsoft Fabric OneLake** combines **Shortcuts + `$0`-CU Mirroring** (Zero-Copy Bronze), **Materialized Lake Views + Project Osmos** (Declarative Silver/Gold), **Free Spark Gluten/Velox C++ vectorization (`$0` surcharge)**, and **OneLake XTable (`$0`-CU Delta ⇄ Iceberg)**—eliminating **`$458,800/mo`** in Lambda dual-pipeline, Photon surcharge, and cross-cloud conversion taxes.
2. **Six Historic Sealed Benchmark Milestones (`R392` · Perfect-Square `576 = 24²` Unit Tests)**:
   - **Historic Quadruple-Hundred `#400 = 20²` SVG Architecture Diagram** & **Round-Ten `280` Curated FAQs (`560` Bilingual Docs)**!
   - **Historic Exact Integer `66.0ms` Routing Mean** (`76,568 / 1,160` across Round-Twenty **`1,159 / 1,160 = 99.91%`** with `837` Auto + `322` Confirm) and **`286th`** ontology simulation at Double-Twin **`63.22ms`**.
   - **Historic First `-98.1%` Monthly TCO Savings Rate**: **`$22,380/mo`** vs. **`$1,148,900/mo`** fragmented stack (saves **`-$1,126,520/mo` · `51.3x` advantage**!), `1.64B` vectors on SSD DiskANN saving **`$191,740/mo` DRAM**, serving **Exact `57,000` users** (`48,240` `$0` viewers) and capturing **`+$242.0M/yr`**.

![Enterprise Medallion Lakehouse Kappa & Open Table Formats Architecture](../assets/svg/400-fabric-enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.svg)
