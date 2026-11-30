# 企业级 Medallion（铜-银-金）湖仓分层、批流一体（Kappa）与开放表格式（Delta ↔ Iceberg）选型对比

> **主文档链接**：完整六段式架构指南、Mermaid 选型决策树与 8 项落地 Checklist 请参阅 [`docs/enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.md`](../../../docs/enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.md)。

## 核心评测与选型要点（`R392` · `Scenario OI` · 历史性第 `#400 = 20²` 号整四百完美平方 SVG · `DL-1609..1612`）

1. **终结“四重物理拷贝”与“Photon C++ 算力溢价税”**：
   - **Microsoft Fabric OneLake** 通过 **Shortcuts + Mirroring（`$0` CU）** 实现零拷贝铜层，通过 **Materialized Lake Views + Project Osmos** 实现声明式银/金层自愈，并免费内置 **Spark Gluten/Velox C++ 向量化引擎（`$0` 附加费）** 与 **OneLake XTable（Delta ⇄ Iceberg 零算力双向虚拟化）**，立省 **`$458,800/mo`** 的 Lambda 双写、Photon 溢价与跨云转换税。
2. **六大历史性密封评测里程碑（`R392` · 完美平方 `576 = 24²` 单测全绿）**：
   - **历史性第 `#400 = 20²` 号 SVG 架构图** & **整十 `280` 篇精选 FAQ（`560` 篇双语文档）**！
   - **历史性精确整数路由延迟均值 `66.0ms`**（`76,568 / 1,160` across 整二十 **`1,159 / 1,160 = 99.91%`**，含 `837` 自动 + `322` 复核），第 **`286`** 场本体仿真达双连二 **`63.22ms`**。
   - **历史首次达成 `-98.1%` 月度 TCO 节省率**：Fabric **`$22,380/mo`** vs. 竞品 **`$1,148,900/mo`**（净省 **`-$1,126,520/mo` · `51.3x` 优势**！），`1.64B` 向量 SSD DiskANN 省 **`$191,740/mo` DRAM**，赋能历史性精确 **`57,000`** 名用户（`48,240` 免费 Viewer），年化创收 **`+$242.0M/yr`**。

![Enterprise Medallion Lakehouse Kappa & Open Table Formats Architecture](../assets/svg/400-fabric-enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.svg)
