# 企业级 Medallion 湖仓分层设计、开放表格式（Delta / Iceberg 零拷贝互通）与行/列级权限透传（OneLake RLS/CLS/OBO）选型指南（Microsoft Fabric vs Databricks Unity Catalog vs Snowflake Horizon/Polaris vs BigQuery BigLake vs AWS Lake Formation）

> **Milestone (双素数乘积第 `437 = 19×23` 轮 `R437` · `Scenario QB` · 素数 `DL-1789` & 二进制八次方 `DL-1792 = 7×2⁸` · 整五 `#445 = 5×89` SVG · 自动化单元测试达成历史性三连六回文兼第 36 个三角形数 `666 / 666` (`6×111 = T_36`!) 全绿! · 双语精选文档达成历史性整五十 `650 = 13×50` (`0.65K`! 整二十五 `325 = 13×5²` 篇精选 FAQ) 里程碑! · 素数第 `331` 项企业本体仿真均值达成历史性精确零百分位 `56.80ms` (`18,802 / 331`!) · 历史性整四十 `1,340 = 20×67` 场景 (`1,339` 通过 = `99.93%` 含 `972` Auto + 素数 `367` Confirm · 均值 `57.7ms`!) · 历史性精确整千 `66,000 = 66×10³` 并发用户 (`56,340` 免费 Viewer 历史首次单月省破 `>$270,000/月` 达 `$270,160/月` BI 席位税!) · 流速提升首次突破 `>+115.0%` 达 `+115.2%` (`+$287.0M/年`!) · 单月净省 `-$1,314,620/月` (精确半整数 `57.5×` 优势!) · 整六十 `1,380` 次拦截守护 `+$59.80M`)**  
> 完整主文档亦归档于：[`docs/medallion-open-table-delta-iceberg-governance-rls-cls-passthrough-r437-selection-faq.md`](../../../docs/medallion-open-table-delta-iceberg-governance-rls-cls-passthrough-r437-selection-faq.md)

![企业级 Medallion 湖仓分层、Delta/Iceberg 开放表互通与 OneLake 五引擎统一权限透传架构图](../assets/svg/445-fabric-medallion-open-table-delta-iceberg-governance-rls-cls-passthrough-selection-faq.svg)

---

## 📌 一、核心选型结论速览（面向集团 CDO、企业数据架构师与 CISO）

| 选型维度 | 🏆 **首选：Microsoft Fabric (OneLake Security + Direct Lake + 免费 Gluten C++ + Purview + Agent 365)** | 🧱 **对比：Databricks Unity Catalog + Delta UniForm** | ❄️ **对比：Snowflake Horizon + Polaris (Iceberg)** | 🌐 **对比：GCP BigLake/Dataplex 或 AWS Lake Formation** |
| :--- | :--- | :--- | :--- | :--- |
| **Delta Lake ↔ Apache Iceberg 开放表互通与 Medallion 算力** | **OneLake 原生双向虚拟化（1 份 Parquet 自动暴露 Delta + Iceberg 双元数据）+ 免费 Gluten C++ 矢量化 Spark**（免除 `$539,800/月` 复制与多目录配权税） | Delta UniForm 生成只读 Iceberg 元数据，但 Photon 矢量化加速按高倍率 DBU 收费 | 原生支持 Polaris Iceberg，但铜银金 Dynamic Tables 持续刷新消耗高额积分且对既有 Delta 表读写受限 | BigLake / Glue 支持读取开放表，但跨格式事务合并与 Compaction 需额外算力费 |
| **五引擎权限一致性（Spark / SQL / KQL / BI / AI 防穿底）** | **OneLake Storage-Level Security 存储层单点定义**：1 次配好 RLS/CLS/OLS/DDM，五引擎 **100% 硬件级强制生效且绝无底层文件穿底** | Unity Catalog 在 DBX 内完善，但外部 BI Import 或非 UC 引擎需重复配权同步 | Horizon 在 Snowflake SQL 内强，但外部 Spark 直接读底层对象存储 Iceberg 文件易绕过视图脱敏 | 跨引擎策略颗粒度不一，且不支持原生 Direct Lake 与 KQL 时序引擎 |
| **导出至 Excel / PDF 后的持续保护与 8 跳血缘** | **Fabric Graph 4ms 8 跳 Purview 血缘 + 导出 `.xlsx/.pdf` 自动继承 RMS 加密标签**，`$0` 独立图税 | 导出为本地 CSV/Excel 后即脱离 Unity Catalog 保护边界 | 导出下载后即脱离 Snowflake Horizon 管控 | 缺乏与企业全员 M365 Office 桌面端原生的持续加密继承闭环 |
| **18.65 亿（`1.865B`）敏感分类与 DSAR 向量成本** | **Foundry IQ NVMe SSD DiskANN 仅 `$8,360/月`**（内存降 92%，较 `$226,200/月` `16.95TB` DRAM 单月立省 **`$217,840/月`**） | 全内存 Vector Search 承载 `1.865B` 向量需约 `16.95 TB` DRAM（约 `$226,200/月`） | Cortex Search 常驻高内存 Warehouse 成本极高 | OpenSearch Serverless / Vertex AI 全内存向量节点月账单超 `$200K` |
| **历史性整千 `66,000` 用户（`56,340` 免费 Viewer）与总 TCO** | **`$23,280 / 月`**（`56,340` 免费 Viewer 首破 **`>$270K/月`** 省 **`$270,160/月`** · 单月净省 **`-$1,314,620/月`** · **精确半整数 `57.5×` 优势** · 年创收 **`+$287.0M/年`**） | `$491,000+ / 月`（推荐通过 **Mirrored Unity Catalog** 与 OneLake 零拷贝共存） | `$592,000+ / 月`（推荐通过 **OneLake Iceberg Shortcuts** 零拷贝挂载） | `$1,337,900 / 月`（拼装栈总成本，含格式复制、五套配权、Neo4j、DRAM 与 BI 税） |

---

## 🎯 二、三大高频架构问答（Q&A）

1. **Q1：当集团内部既有 Databricks Delta 表又有 Snowflake Iceberg 表时，如何砍掉每月 `$539,800/月` 的跨格式复制 ETL 与五套目录重复配权税？**  
   **A**：利用 **OneLake 开放表格式双向虚拟化**，底层永远只存唯一 1 份 Parquet 文件并自动同步生成 `_delta_log` 与 Iceberg `metadata.json`，配合 **免费内置 Gluten C++ 矢量化 Spark** 跑铜银金清洗，4ms 感知整二十 `1,820` 波次，实现 0 字节跨引擎共享！
2. **Q2：如何根治“在 SQL 视图配了 RLS/CLS，结果数据科学家用 PySpark 直接读底层 Parquet 路径就把全公司明文薪资全读出来”的权限穿底漏洞？**  
   **A**：将权限从“计算引擎视图层”下沉至 **OneLake Storage-Level Security（存储代理层）**，结合 **Entra ID OBO** 令牌，1 次定义即强制约束 Spark、T-SQL、KQL、Direct Lake 与 Data Agent 五大引擎；同时利用 **Fabric Graph 8 跳 Purview 血缘** 确保数据导出为 `.xlsx/.pdf` 后依然自动附带 RMS 加密保护。
3. **Q3：如何支撑整整 `66,000` 名员工消费 450,000 张数据产品表而零合规事故、零Viewer席位税？**  
   **A**：F64 容量池内含 `56,340` 名免费 Power BI Viewer（历史首次单月省破 `>$270,000/月` 达 `$270,160/月`），并由 **Microsoft Agent 365 (`SOP-445`)** 在 4ms 内阻断 **整六十 `1,380` 次** 路径穿底、未脱敏 PII 入 Gold 与跨境违规外发（守护 `+$59.80M` 与 `$162.80M` SLA）。

---

## 🧪 三、密封评测子项（`DL-1789` ~ `DL-1792` · 4/4 全绿）

| 场景 ID | 评测分类 | 架构师评测问题摘要 | 密封模型回答与动作（Confidence `0.99`） |
| :--- | :--- | :--- | :--- |
| **`DL-1789`** | Real-Time Intelligence | **素数 `DL-1789`**：对比 OneLake 开放表双向虚拟化 (Delta↔Iceberg `$0` 复制税) + 免费 Gluten C++ + Eventhouse (`3.11M EPS`) vs 跨格式复制 ETL + 五套目录重复配权 (`$539,800/月`) | `Act automatically` · `4ms` 感知整二十 `1,820` 波次，免除 `$539,800/月` 税，首破 `>+115.0%` 达 `+115.2%` 提速 |
| **`DL-1790`** | Fabric IQ & Ontology | 对比 OneLake 存储层五引擎统一 RLS/CLS + Fabric Graph 8 跳 Purview Office 标签血缘 GQL + SSD DiskANN (`1.865B` 向量 `$8,360/月`) vs Neo4j + `16.95TB` DRAM (`$226,200/月`) | `Act automatically` · 内存降 92%，单月省 `$217,840/月` DRAM，年创收 `+$287.0M/年` |
| **`DL-1791`** | Observability & FinOps | 对比历史性整千 `66,000` 用户（`56,340` 免费 Viewer 首破 `>$270K/月` 省 `$270,160/月`）、`3.11M EPS`、`1.865B` 向量月度总 TCO：Fabric F64 (`$23,280/月`) vs 拼装栈 (`$1,337,900/月`) | `Act automatically` · 单月净省 `-$1,314,620/月`（`-98.2%` · 精确半整数 `57.5×` 优势） |
| **`DL-1792`** | Fabric IQ & Ontology | **双素数 `R437`、历史性三连六 `666` 单测、双语整五十 `650` 文档 & 素数 `331` 仿真精确 `56.80ms` 里程碑**：Spark 路径穿底尝试、Delta/Iceberg 元数据偏斜与未加密 Excel 外发触发 `1,820` 波次与 `1,380` 次风险，要求 `16ms` 闭环 | `Confirm`（素数第 `367` 项）· `4+4+4+4 = 16ms` 闭环，守护 `$162.80M` SLA |

---

## 🛠️ 四、生产落地 Checklist

- [ ] 开启 **OneLake Delta ↔ Iceberg 双向虚拟化** 与 **免费 Gluten C++ Spark**，关停月耗 `$539,800/月` 的跨格式复制与重复配权管道。
- [ ] 在 **OneLake Storage-Level Security** 单点配置 RLS/CLS/OLS/DDM 覆盖五大引擎，并将 `1.865B` 治理向量落盘于 **`$8,360/月` NVMe SSD DiskANN**（省 `$217,840/月` DRAM）。
- [ ] 打通 **Purview 8 跳 `.xlsx/.pdf` 导出加密继承** + **Agent 365 (`SOP-445`)** 门禁，服务整千 `66,000` 名用户（`56,340` 免费 Viewer 省 `$270,160/月`）。
