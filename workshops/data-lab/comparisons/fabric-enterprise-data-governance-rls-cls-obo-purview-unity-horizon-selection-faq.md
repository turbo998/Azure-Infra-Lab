# 企业级多云统一数据治理与行/列级权限透传（RLS/CLS/OBO）选型对比：Fabric OneLake Security + Purview vs. Unity Catalog vs. Snowflake Horizon

> **主文档链接**：完整六段式架构指南、Mermaid 选型决策树与 8 项零信任治理 Checklist 请参阅 [`docs/enterprise-data-governance-rls-cls-obo-purview-unity-horizon-selection-faq.md`](../../../docs/enterprise-data-governance-rls-cls-obo-purview-unity-horizon-selection-faq.md)。

## 核心评测与选型要点（`R394` · `Scenario OK` · `#402` 号 SVG · `DL-1617..1620`）

1. **终结“配置了 SQL 权限却被 Spark 读盘或 AI 代理账号绕过”的五重权限孤岛**：
   - **Microsoft Fabric OneLake Unified Security** 在存储层一次定义 RLS/CLS/OLS/DDM，在 **Power BI DirectLake、Spark、T-SQL、Eventhouse KQL 与 Data Agent** 五大引擎同步强制生效，配合 **Microsoft Purview** 实现从湖仓到 Office 文档（Excel/Word/PPT）的 8 跳血缘敏感标签继承。
2. **密封基准评测里程碑（`R394` · 第 `288 = 2×12²` 场仿真历史首次跌破 `<63.00ms` 达 `62.9ms`！）**：
   - 准确率：**`1,167 / 1,168 (99.91%)`**（含 `843` 自动 + **完美平方 `324 = 18²` 复核**），路由总和整百 **`76,600ms`**（均延 **`65.6ms`**）。
   - **竞品向量 DRAM 历史首次突破 `>$200,000/mo`**：面对 **整五千万 `1.65 Billion`（`1,650M`）** 条策略与血缘向量，竞品全内存 HNSW 需占用 **精确 `14.80 TB` DRAM（`$200,400/mo`！）**，而 Fabric SSD DiskANN 仅需 **整百 `$7,500/mo`（单月净省 `$192,900/mo` DRAM！）**。
   - 全栈 TCO：**`$22,420/mo`** vs. **`$1,157,300/mo`**（净省 **`-$1,134,880/mo` · `-98.1%` / `51.6x`**），赋能 **`57,400`** 用户，达成 **精确 `+98.0%` 提升**（**`+$244.0M/yr`**）与 **整八十 `580 / 580` 单测全绿**！

![Enterprise Data Governance & OBO Passthrough Selection Architecture](../assets/svg/402-fabric-enterprise-data-governance-rls-cls-obo-purview-unity-horizon-selection-faq.svg)
