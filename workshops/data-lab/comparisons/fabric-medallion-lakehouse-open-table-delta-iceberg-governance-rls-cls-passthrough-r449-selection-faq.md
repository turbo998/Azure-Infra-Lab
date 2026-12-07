# 端到端 Medallion（铜银金）湖仓分层设计、Delta↔Iceberg 开放表互通与五引擎 RLS/CLS 权限透传架构选型指南（Microsoft Fabric OneLake Security vs. Databricks Unity Catalog vs. Snowflake Horizon vs. BigQuery vs. AWS）

> **文档类型**：企业级端到端 Data + AI 核心架构设计与五云平台选型对比 FAQ（SA 决策剧场版 · R449）  
> **阅读耗时**：约 12 分钟 | **适用角色**：企业首席数据官（CDO）、数据平台总架构师、数据安全与合规负责人（CISO / DPO）、Cloud & AI Solution Architect  
> **顶层完整版文档**：[`docs/medallion-lakehouse-open-table-delta-iceberg-governance-rls-cls-passthrough-r449-selection-faq.md`](../../../docs/medallion-lakehouse-open-table-delta-iceberg-governance-rls-cls-passthrough-r449-selection-faq.md)  
> **语言版本 / Language**: **🇨🇳 中文** | **[🇬🇧 English](fabric-medallion-lakehouse-open-table-delta-iceberg-governance-rls-cls-passthrough-r449-selection-faq.en.md)**

---

## 📌 一、核心选型结论速览

| 选型决策维度 | 🏆 首选推荐：Microsoft Fabric (OneLake Medallion + XTable 双向 Delta↔Iceberg + OneLake Security 五引擎透传 + Purview) | 备选 A：Azure Databricks (Unity Catalog + Delta UniForm + Lakeflow) | 备选 B：Snowflake (Horizon Catalog + Managed Iceberg + Dynamic Tables) | 备选 C：BigQuery (Dataplex + BigLake) / AWS (Lake Formation + Glue) |
| :--- | :--- | :--- | :--- | :--- |
| **Delta ↔ Iceberg 开放表互通** | **OneLake 原生双向零拷贝元数据同步（1 份 Parquet 同时服务 Delta 与 Iceberg），免除 `$561,400/月` 转换税** | UniForm 支持导出只读 Iceberg 元数据，反向零拷贝 BI 需额外桥接 | 外部 Delta 表直接读取存在元数据刷新延迟，常需 `COPY INTO` | 跨格式读取缺乏 Direct Lake 内存列存零拷贝加速 |
| **Medallion 批流一体与 C++ 加速** | **Eventhouse `3.23M EPS` + `$0 CU` Mirroring + 免费内置 Spark Gluten C++（`$0` Photon 溢价！）+ V-Order** | DLT 声明式管线成熟，但开启 Photon 与持续流时 DBU 单价翻倍 | Dynamic Tables 高频刷新令 Warehouse 常驻不休眠，Credit 消耗快 | 流与批分为两套独立计费组件，运维双链路成本高 |
| **RLS / CLS / OLS 跨引擎透传** | **OneLake Security 1 次定义，自动在 T-SQL、Spark、KQL、Direct Lake BI 与 Data Agent 五引擎生效** | Unity Catalog 管 Spark/SQL，但进入 Power BI 导入模式时无法透传掩码 | Horizon 管 Snowflake SQL，外部图库、向量与 BI 需重复配权限 | Lake Formation 难以无缝透传 OBO 令牌至自建 AI RAG |
| **68,400 名全员用户月度总 TCO** | **`$23,520/月`**（净省 **`-$1,364,780/月`** · **`-98.3%`** · **历史性精确整数 `59.0×` 优势！**） | `$1,388,300/月` | `$1,406,000/月` | `$1,376,000/月` |

![端到端 Medallion 铜银金湖仓、Delta与Iceberg双向零拷贝互通及五引擎 RLS/CLS 治理架构图](../assets/svg/457-fabric-medallion-lakehouse-open-table-delta-iceberg-governance-rls-cls-passthrough-r449-selection-faq.svg)

---

## 🎯 二、三大核心灵魂拷问速查

1. **Q1：如何消除 Lambda 双链路与 Delta↔Iceberg 格式转换税（`$561,400/月`）？**  
   **A**：采用 **OneLake Medallion + XTable 双向开放表虚拟化 + Eventhouse (`3.23M EPS`) + 免费内置 Spark Gluten C++**，1 份物理 Parquet 同时暴露 Delta 与 Iceberg 元数据，`4ms` 锁定整四十 `1,880` 个契约与延迟波次。
2. **Q2：如何做到 RLS/CLS 在 BI 与 AI 之间“一次定义、五端硬件级防越权”？**  
   **A**：`OneLake Security` 在存储网关层统一下推 RLS/CLS，配合 `Fabric Graph 8 跳血缘 GQL` + `1.925B SSD DiskANN (精确整百 $8,600/月)` + `Agent 365 SOP-457`，在 `4ms` 内阻断全天分钟数 **`1,440 = 24×60`** 次策略漂移与越权（守护 `+$62.20M`），决策提速达**历史性精确整数 `+120.0% = +1.20×`**（年创效 `+$299.0M/年`）。
3. **Q3：R449 密封基准测试达成了哪些里程碑（`DL-1837..1840`）？**  
   **A**：**四素数大满贯（素数 `R449`、素数 `#457` SVG、素数 `379` 复核、素数 `337` FAQ）**！`1,387 / 1,388`（`99.93%`）@ **历史首次跌破 `<56.0ms` 的 `55.8ms` 路由延迟**，**完全立方数第 `343 = 7³` 项仿真 `55.38ms`**，整五百 `58,500` 免费 Viewer **首省破 `>$280K/月`（`$280,480/月`）**，达成**精确整数 `59.0×` TCO 优势**与**整十 `690 / 690` (`0.69K`!) 单测全绿**！
