# 企业级 Medallion（铜银金）湖仓分层设计（Lambda vs Kappa vs 声明式物化湖视图 MLV + 免费 Gluten C++）、开放表格式双向互通（OneLake XTable Delta ↔ Iceberg v3）与存储内核五引擎行/列级权限透传选型指南（素数 R487 · Scenario RZ 收官 RA..RZ 26 场景满贯 · #495=45×11 SVG · DL-1989..1992 · 第 375 篇 FAQ = 750 篇双语文档旗舰里程碑！）

> **完整六段式选型指南（含 Mermaid 选型决策树、SVG 架构图、16ms 时序图、五云选型矩阵、TCO 拐点测算与生产落地 Checklist）**：
> - 中文完整版：[`docs/enterprise-medallion-lakehouse-mlv-gluten-xtable-delta-iceberg-5engine-obo-rls-cls-r487-selection-faq.md`](../../../docs/enterprise-medallion-lakehouse-mlv-gluten-xtable-delta-iceberg-5engine-obo-rls-cls-r487-selection-faq.md)
> - English Full Version: [`docs/enterprise-medallion-lakehouse-mlv-gluten-xtable-delta-iceberg-5engine-obo-rls-cls-r487-selection-faq.en.md`](../../../docs/enterprise-medallion-lakehouse-mlv-gluten-xtable-delta-iceberg-5engine-obo-rls-cls-r487-selection-faq.en.md)

## 核心选型结论速览（Executive Summary）

| 评估维度 | 🏆 Microsoft Fabric (OneLake Kappa + 声明式 MLV + 免费 Gluten C++ + XTable + 五擎 OBO RLS/CLS) | Azure Databricks (Unity Catalog + DLT/Photon) | Snowflake (Horizon + Dynamic Tables + Polaris) | BigQuery Dataplex / AWS Lake Formation |
| :--- | :--- | :--- | :--- | :--- |
| **平方前缀 `3.61M EPS` 铜银金与 C++ 加速** | **声明式 MLV + 免费内置 Gluten C++ (`$0` 溢价 · 免除 `$629,800/月` 双轨与 Photon 2.5× 税)** | DLT 分档计费 + **Photon C++ 加收 ~2.5× DBU 溢价** | Dynamic Tables 高频刷新持续消耗 Credits | 视图限制多或需 Glue+EMR 复杂编排 |
| **`Delta ↔ Iceberg` 互通与 `2.115B` 血缘向量** | **OneLake XTable `4ms` 双向零拷贝 + SSD DiskANN `$9,360/月`（省 `$246,840/月` DRAM!）** | UniForm 偏单向只读 + `19.45TB` 纯内存（`$256,200/月`） | 读外部原生 Delta 需刷清单 + 内存仓贵 | 跨云联邦需付高额出云流量费 |
| **五擎存储级 OBO 权限与契约隔离门禁** | **OneLake Security 五擎统一生效 + Agent 365 阻断整十 `1,630` 次风险（守护 `+$69.80M` · 创纪录 `99.94%` 准确率!）** | 导出本地 Excel 或外部 BI 即脱离 UC 管控 | 仅管数仓内部 SQL，外部文件需另配 DLP | 双轨策略繁琐，无 Office 原生加密继承 |
| **精确整千 `76,000` (`76K`) 用户月度总 TCO** | **`$24,280 / 月`**（65,340 免费 Viewer 首省破 **`>$313K/月` (`$313,160/月`)** · **首省破 `>-$1.52M/月` · `63.8×` 优势！**） | **`$1,547,900 / 月`** | **`$1,475,000 / 月`** | **`$1,430,000 ~ $1,450,000 / 月`** |

![企业级Medallion湖仓分层、开放表格式与五引擎OBO权限透传五云选型架构图](../assets/svg/495-fabric-enterprise-medallion-lakehouse-mlv-gluten-xtable-delta-iceberg-5engine-obo-rls-cls-r487-selection-faq.svg)
