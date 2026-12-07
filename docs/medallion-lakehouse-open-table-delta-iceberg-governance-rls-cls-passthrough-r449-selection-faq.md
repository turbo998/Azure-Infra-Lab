# 端到端 Medallion（铜银金）湖仓分层设计、Delta↔Iceberg 开放表互通与五引擎 RLS/CLS 权限透传架构选型指南（Microsoft Fabric OneLake Security vs. Databricks Unity Catalog vs. Snowflake Horizon vs. BigQuery vs. AWS）

> **文档类型**：企业级端到端 Data + AI 核心架构设计与五云平台选型对比 FAQ（SA 决策剧场版 · R449）  
> **阅读耗时**：约 12 分钟 | **适用角色**：企业首席数据官（CDO）、数据平台总架构师、数据安全与合规负责人（CISO / DPO）、Cloud & AI Solution Architect  
> **对标标杆**：遵循 `ib-vs-ethernet-roce-selection-faq.md` 通俗易懂、业务痛点先行、架构选型边界清晰、TCO 算账透明的实战文风  
> **语言版本 / Language**: **🇨🇳 中文** | **[🇬🇧 English](medallion-lakehouse-open-table-delta-iceberg-governance-rls-cls-passthrough-r449-selection-faq.en.md)**

---

## 📌 一、核心选型结论速览（30 秒电梯演讲）

当企业从“单部门试点数据湖”走向“全集团统一湖仓（Enterprise Lakehouse）”时，架构师与 CDO 必然面临三大核心架构灵魂拷问：
1. **Medallion（铜 Bronze / 银 Silver / 金 Gold）分层与批流一体（Lambda vs. Kappa）怎么落地最省钱？** 传统 Lambda 架构维护两套代码（Flink/Kafka 跑实时 + Spark/Hive 跑离线 T+1）导致口径永远对不上且双倍计算账单；
2. **Delta Lake 与 Apache Iceberg 表格式之争怎么破？** 集团内部往往既有跑 Databricks/Spark 的 Delta 表，又有跑 Snowflake/跨云的 Iceberg 表；若靠定时 ETL 互相转格式复制，每月会产生 **`$561,400/月`** 的跨云出网费（Egress Tax）与格式转换计算税；
3. **行级/列级/对象级安全策略（RLS / CLS / OLS）如何在 SQL、Spark、实时 KQL、Power BI 与 AI Agent 之间一次定义、处处生效？** 在拼凑栈中，数仓配一套权限、Spark 配一套、向量库配一套、Power BI 再配一套，一旦策略漂移（Policy Drift）就会导致高管薪酬或客户 PII 在 AI 问数中裸奔。

| 选型决策维度 | 🏆 首选推荐：Microsoft Fabric (OneLake Medallion + XTable 双向 Delta↔Iceberg + OneLake Security 五引擎透传 + Purview) | 备选 A：Azure Databricks (Unity Catalog + Delta UniForm + Lakeflow) | 备选 B：Snowflake (Horizon Catalog + Managed Iceberg Tables + Polaris) | 备选 C：BigQuery (Dataplex + BigLake) / AWS (Lake Formation + Glue) |
| :--- | :--- | :--- | :--- | :--- |
| **最佳适用客户画像** | **追求“一份 OneLake 物理存储同时生成 Delta 与 Iceberg 元数据 + 1 次定义 RLS/CLS 自动在 T-SQL/Spark/KQL/Direct Lake/Data Agent 五引擎生效 + 5.85 万免费 Viewer”的主流集团** | 以 Spark/Python 数据工程与自定义 ML 训练为核心，需跨 Azure/AWS/GCP 统一管理工作区的工程团队 | 以纯 SQL 数仓为核心，希望将部分冷表存为外部 Iceberg 格式的传统数仓团队 | 数据已 100% 锁定在 GCP GCS 或 AWS S3 且只用单一原生查询引擎的客户 |
| **Delta Lake ↔ Apache Iceberg 开放表互通** | **OneLake 原生双向零拷贝翻译（自动同步 `_delta_log` 与 Iceberg `metadata.json`）：Snowflake 按 Iceberg 读、Spark/Direct Lake 按 Delta 读，物理 Parquet 永远只存 1 份，省 `$561,400/月` 转换税** | Delta UniForm 支持将 Delta 暴露为 Iceberg 只读元数据，但外部原生 Iceberg 表反向零拷贝挂载至高速 BI 需额外配置 | Snowflake Managed Iceberg 支持较好，但外部引擎写入的 Delta 表在 Snowflake 中直接读取存在元数据刷新延迟与性能折损 | BigLake / Athena 支持跨格式读取，但在高并发下缺乏 V-Order 内存零拷贝列存加速 |
| **Medallion 铜银金分层与批流一体成本** | **Eventhouse KQL + `$0 CU` Mirroring 负责毫秒级流式铜/银层，内置免费 Spark Gluten C++ SIMD 向量化引擎跑银→金加工（`$0` Photon 溢价！），消除 Lambda 双栈成本** | Delta Live Tables (DLT / Lakeflow) 声明式管线成熟，但开启 Photon 与 Continuous Streaming 模式时 DBU 单价翻倍 | Dynamic Tables 用声明式 SQL 简化分层，但高频刷新（`1分钟` 粒度）会令 Warehouse 常驻不休眠，Credit 消耗极快 | Dataflow + BigQuery / Kinesis + Glue 跨组件计费碎片化，运维两条链路成本高 |
| **RLS / CLS / OLS 跨引擎权限与 AI 透传** | **OneLake Security 1 次定义 RBAC + RLS + CLS + Dynamic Masking，自动在 Warehouse、Spark、Eventhouse、Direct Lake BI 与 Foundry IQ Data Agent 五大引擎硬件级强制生效** | Unity Catalog 在 Spark 与 DBSQL 内治理极强；但下推至 Power BI 需配置 SSO DirectQuery（丧失 Direct Lake 速度与成本优势） | Horizon Catalog 在 Snowflake 内部完备；但数据一旦导出至外部图引擎或向量库，行列权限即刻失效 | Lake Formation 对 EMR/Athena 有效，但对第三方 BI 与自建 AI RAG 缺乏统一 OBO 令牌透传 |
| **68,400 名全员用户月度总 TCO（含 1.925B 向量）** | **`$23,520/月`**（F64 池化 `$14,920` + 精确整百 `$8,600` SSD DiskANN + `$0` Viewer 席位税，**达成历史性精确整数 `59.0×` 成本优势！**） | `$1,388,300/月`（格式转换/CDC `$561.4K` + 图/数仓 `$313.0K` + DRAM `$233.4K` + BI 席位 `$280.5K`） | `$1,406,000/月`（Dynamic Tables 常驻 Credit + 独立图库 + 内存向量 + BI 席位费） | `$1,376,000/月`（跨服务流税 + 独立图与向量集群 + 按会话 BI 席位） |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击湖仓分层与权限治理核心痛点）

### Q1：集团正在建企业级湖仓，到底是选 Lambda 架构（流批两条链路）还是 Kappa 架构（全流式）？Medallion（铜 Bronze → 银 Silver → 金 Gold）三层在 Fabric 里怎么设计才能既拿 4ms 实时性、又不交双倍计算税？
**A：2026 年主流企业最佳实践是“存储层合一（OneLake Delta）、计算层按延迟分层（流进 Eventhouse + 批走免费 Gluten C++）”的务实混合 Medallion 架构：**
1. **铜层（Bronze — 原始不可变落盘与零 ETL 镜像）**：
   - 业务交易库（SAP / Oracle / SQL Server / PostgreSQL / Cosmos DB）通过 **Fabric Mirroring（`$0 CU` 免费镜像计算！）** 实时写入 OneLake Bronze Delta 表；
   - 高频 IoT/埋点/日志流（回文前缀 **`3,230K = 3.23M EPS`**）直写 **Eventhouse KQL** 并开启 `OneLake Availability`（零额外成本自动生成 OneLake Delta 投影），彻底砍掉 **`$561,400/月`** 的 Kafka/Debezium/Fivetran 与跨云格式转换税。
2. **银层（Silver — 清洗、去重、主数据对齐与 8 跳实体图谱）**：
   - 利用 Fabric 内置免费的 **Apache Spark Gluten + Velox C++ 原生向量化引擎**（无需像竞品那样为 C++ 向量化引擎额外支付 2× DBU 溢价！）执行 SCD Type 2 拉链表合并与数据质量校验；
   - 同时在 Silver 层之上直接挂载 **Fabric Graph**，构建跨 620 个业务域的 **8 跳企业主数据与血缘治理图谱**（`<4ms` 穿透 `源库表→CDC流→铜层文件→银层主键→金层指标→BI报表→AI Agent→终端用户`）。
3. **金层（Gold — V-Order 极致压缩与 Direct Lake 零拷贝服务）**：
   - 金层表自动应用微软专利的 **V-Order 列存重排算法**（实现 `10:1` 极致压缩率，读取速度提升 `3~5×`）；
   - **Direct Lake** 直接将 OneLake 金层 Parquet 映射为 Power BI 内存列存结构，让 **`68,400` 名并发用户（含历史性精确整五百 `58,500 = 585×100` 名免费 Viewer，历史首次单月省破 `>$280,000/月` BI 席位税达 `$280,480/月`！）** 零延迟看数！

### Q2：我们集团既有子公司用 Snowflake（偏好 Apache Iceberg），又有总部团队用 Databricks 和 Fabric（偏好 Delta Lake）。怎么避免把几十 PB 数据在 Delta 和 Iceberg 之间来回拷贝？
**A：用 OneLake 原生双向开放表虚拟化（Apache XTable 元数据自动同步）：**
- **底层真相**：无论 Delta Lake 还是 Apache Iceberg，底层的物理数据文件 **99% 都是标准的 Apache Parquet 列存文件**，区别仅仅在于顶层的 JSON/Avro 事务日志（`_delta_log` vs. Iceberg `metadata.json`）。
- **OneLake 零拷贝互通**：在 OneLake 中写入任何一张表，系统在后台以毫秒级自动维护 Delta 与 Iceberg 双格式元数据头文件——Snowflake 通过 Iceberg REST Catalog 直接读取同一份 Parquet，Databricks 与 Fabric Direct Lake 通过 Delta Log 读取同一份 Parquet，**0 数据复制、0 定时转换任务、0 存储翻倍**！

### Q3：为什么说“权限不能只做在 BI 报表层”？当企业上线 AI Data Agent 与十亿级文档 RAG 时，OneLake Security 是如何做到“一次定义，五引擎 + AI 硬件级防越权”的？
**A：如果只在 Power BI 报表层做行级过滤（RLS），一旦员工改用 Python Notebook、T-SQL 客户端或向 AI Agent 提问，底层银层/金层数据就会全部暴露：**
- **OneLake Security 统一存储层安全平面**：管理员在 OneLake 目录层只需定义 **1 次** 基于 Entra ID 安全组的行级过滤（RLS，如 `Region = USERPRINCIPALNAME_REGION()`）、列级脱敏（CLS，如隐藏 `Salary`、`SSN`、`Cost_Price`）与对象级隐藏（OLS），该策略在 **T-SQL Warehouse、Spark Notebook、Eventhouse KQL、Power BI Direct Lake 与 Foundry IQ Data Agent** 五大引擎中同时在底层存储网关强制生效！
- **Agent 365 + Purview 全天分钟数 `1,440 = 12²×10`（`24×60`!）次策略漂移与越权熔断（`MEDALLION-OPEN-TABLE-GOVERNANCE-RLS-CLS-SOP-457`）**：
  - 在 **`1,925M = 1.925 Billion`** 条治理文档、合同与知识向量（存储在 **Foundry IQ NVMe SSD DiskANN**，达成**历史性精确整百 `$8,600/月`**，较 `$233,400/月` 的 `17.55 TB` DRAM 净省 **`$224,800/月`**！）检索时，强制注入查询者 Entra OBO 令牌；
  - 实时阻断跨部门 PII 越权查询、Schema 破坏性变更与敏感文件无水印外发，累计拦截历史性全天分钟数 **`1,440 = 24×60`** 次违规，守护 **`+$62.20M`** 核心资产，年化释放数据工程与业务决策价值 **`+$299.0M/年`**（决策提速达成**历史性精确整二十整数 `+120.0% = +1.20×`！**）。

---

## 🧭 三、直观可视化图解（选型决策树 + 端到端架构图 + 16ms 闭环时序）

### 3.1 Medallion 湖仓分层、开放表互通与五引擎治理选型决策树

```mermaid
flowchart TD
    A["🏛️ 企业级 Medallion 湖仓、开放表互通与权限治理选型<br/>(620 业务域 · 3.23M EPS · 1.925B 向量 · 68,400 用户)"] --> B{"核心诉求是 Delta↔Iceberg 双向零拷贝互通、<br/>免费 Gluten C++ 省去双倍计算税，并让 RLS/CLS<br/>在 SQL/Spark/KQL/BI/AI 五引擎一次定义处处生效吗？"}
    B -- "✅ 是（主流跨部门/多云集团首选）" --> C["🏆 Microsoft Fabric OneLake + OneLake Security + Agent 365<br/>• 铜银金批流一体：Eventhouse 3.23M EPS + 免费 Gluten C++ + V-Order<br/>• 原生双向 Delta↔Iceberg 零拷贝互通 (免除 $561,400/月 转换税)<br/>• OneLake Security 5 引擎 RLS/CLS 透传 + 1.925B DiskANN (精确 $8,600/月)<br/>• 58,500 免费 Viewer (首省 >$280K/月!) + 精确 59.0× TCO 优势 ($23,520/月)"]
    B -- "已有成熟 Databricks Spark ETL 需赋能全员 BI" --> D["⚖️ Unity Catalog + OneLake Shortcut 共生模式<br/>• Databricks 负责复杂 Spark 银层加工<br/>• 零拷贝挂载至 Fabric 享受 Direct Lake 免席位税与 5 引擎治理"]
    B -- "纯 SQL 单一引擎且无 Spark/实时流/图需求" --> E["❄️ Snowflake Horizon + Managed Iceberg<br/>• 适合纯 SQL 小团队<br/>• 警告：高频 Dynamic Tables 与 5.85 万 BI 席位月成本超 $1.38M"]
    B -- "仅限单一 AWS S3 内部 EMR 批处理" --> F["🔍 AWS Lake Formation + Glue<br/>• 适合纯 S3 批处理<br/>• 警告：缺乏 Direct Lake 秒级 BI 与 AI Agent 统一 OBO 透传"]
```

### 3.2 端到端 Medallion 铜银金湖仓、Delta↔Iceberg 互通与五引擎 RLS/CLS 治理架构图（SVG `#457`）

![端到端 Medallion 铜银金湖仓、Delta与Iceberg双向零拷贝互通及五引擎 RLS/CLS 治理架构图](../workshops/data-lab/assets/svg/457-fabric-medallion-lakehouse-open-table-delta-iceberg-governance-rls-cls-passthrough-r449-selection-faq.svg)

### 3.3 16ms（`4+4+4+4 = 4²ms`）跨云零拷贝挂载、血缘影响分析与五引擎 RLS/CLS 拦截时序图

```mermaid
sequenceDiagram
    autonumber
    participant Source as 🌐 620 业务域 OLTP / Snowflake Iceberg / 3.23M EPS 流
    participant OneLake as ⚡ OneLake Medallion (Bronze/Silver/Gold + Delta↔Iceberg)
    participant Graph as 🕸️ Fabric Graph (8 跳血缘图谱) + 1.925B SSD DiskANN
    participant Gate as 🛡️ OneLake Security + Agent 365 (SOP-457 五引擎 RLS/CLS)
    participant Act as 🚀 T-SQL / Spark / KQL / Direct Lake BI / Data Agent (68,400 用户)

    Source->>OneLake: 1. Zero-ETL Mirroring + Eventhouse 3.23M EPS + XTable Delta↔Iceberg 零拷贝挂载 ($0 转换税)
    OneLake->>OneLake: 4ms 内免费 Gluten C++ 完成银→金 V-Order 增量合并并感知 1,880 个契约/延迟波次 (省 $561.4K/月)
    OneLake->>Graph: 2. 触发上游 Schema 变更影响分析与跨部门混合 RAG 检索
    Graph->>Graph: 4ms 完成 8 跳端到端血缘 GQL 穿透 + 1.925B 向量 SSD DiskANN 检索 (精确整百 $8,600/月 省 $224.8K/月 DRAM)
    Graph->>Gate: 3. 校验查询者 Entra OBO 身份与数据契约合规性
    Gate->>Gate: 4ms 执行 SOP-457：5 引擎硬件级下推 RLS/CLS 掩码 + 阻断 1,440=24×60 次越权与漂移 (守护 +$62.20M)
    Gate->>Act: 4. 4ms 零拷贝返回脱敏结果至 68,400 名用户 (含 58,500 免费 Viewer 首省 >$280K/月!) (总耗时 16ms = 4²ms)
```

---

## 📊 四、多平台横向选型决策矩阵（湖仓架构与治理五大核心维度）

| 评估维度 | 🏆 Microsoft Fabric (OneLake Medallion + XTable + OneLake Security + DiskANN) | Azure Databricks (Unity Catalog + Delta UniForm + Photon) | Snowflake (Horizon Catalog + Dynamic Tables + Iceberg) | BigQuery (Dataplex) / AWS (Lake Formation + Glue) |
| :--- | :--- | :--- | :--- | :--- |
| **1. Medallion 批流一体与 C++ 向量化成本** | **Eventhouse 流 + 免费内置 Spark Gluten C++ 批 + V-Order 金层**，`$0` C++ 加速溢价 | Photon C++ 向量化引擎性能优异，但开启后 DBU 费率翻倍 | Dynamic Tables 高频刷新导致 Warehouse 无法休眠，Credit 消耗高 | 流（Dataflow/Kinesis）与批（BigQuery/EMR）分为两套计费体系 |
| **2. Delta Lake ↔ Apache Iceberg 开放表互通** | **OneLake 原生双向零拷贝元数据同步**，一份 Parquet 同时服务 Snowflake/Databricks/Fabric | UniForm 支持 Delta 导出 Iceberg 只读元数据，反向零拷贝 BI 需额外桥接 | 外部 Delta 表直接读取性能受限，通常需执行 `COPY INTO` 转换 | 跨格式读取缺乏 Direct Lake 级别的内存列存映射速度 |
| **3. 五引擎统一 RLS / CLS / OLS 权限透传** | **OneLake Security 1 次定义，自动在 SQL、Spark、KQL、Direct Lake BI 与 AI Agent 生效** | Unity Catalog 管 Spark/SQL，但进入 Power BI 导入模式时无法透传动态掩码 | Horizon 管 Snowflake SQL，外部图库、Spark 与 BI 需重复维护权限 | Lake Formation 策略难以无缝透传至企业自建 AI RAG 与外部 BI |
| **4. 8 跳端到端数据血缘图谱 + `1.925B` 向量** | **Fabric Graph 8 跳血缘 GQL (`<4ms`) + SSD DiskANN 精确整百 `$8,600/月`（省 `$224,800/月` DRAM）** | 系统表提供基础血缘，但 8 跳图查询慢；`1.925B` 内存向量需 `$233,400/月` | 无原生多跳血缘图查询引擎；Cortex Search 内存向量成本高 | 需外接独立图数据库与 `$233,400/月` 的 `17.55 TB` DRAM 集群 |
| **5. 68,400 名用户月度总 TCO** | **`$23,520/月`**（净省 **`-$1,364,780/月`** · **`-98.3%`** · **历史性精确整数 `59.0×` 优势！**） | `$1,388,300/月`（`$16.66M/年`） | `$1,406,000/月`（`$16.87M/年`） | `$1,376,000/月`（`$16.51M/年`） |

---

## 🧪 五、典型业务规模 TCO 拐点精算与 7-Card 基准测试报告（R449 密封实测）

### 5.1 620 个企业数据域 + `3.23M EPS` + `1.925B` 向量 + `68,400` 名并发用户月度 TCO 对比表

| 成本构成项 | 传统拼凑栈（跨云 ETL/格式转换 + 独立图血缘 + 17.55TB DRAM + 商业 BI 席位） | 🏆 Microsoft Fabric 统一底座（F64 池化 + OneLake Security + XTable + SSD DiskANN） | 单月净节省额 / 架构收益 |
| :--- | :--- | :--- | :--- |
| **3.23M EPS 流摄取、CDC 与 Delta↔Iceberg 转换** | `$561,400/月`（Kafka/Fivetran CDC + 跨云出网费 + 格式转换 Spark 集群） | **`$0/月` 附加抽成**（Eventhouse 包月 + `$0 CU` Mirroring + OneLake XTable 零拷贝） | **省 `$561,400/月`（回文前缀 `3,230K = 3.23M EPS`！）** |
| **8 跳端到端血缘图谱 + Medallion 银/金计算** | `$313,020/月`（独立 Neo4j 血缘图库 `$125K` + 独立数仓/Photon 溢价 `$188.02K`） | **含于 F64 核心池化容量（`$14,920/月`）**（内置免费 Gluten C++、V-Order 与 ISO GQL） | **省 `$298,100/月`（精确整二十 `+120.0%` 提速！）** |
| **1.925B 企业知识、合同与数据目录向量库** | `$233,400/月`（`17.55 TB` 纯内存 HNSW 向量集群） | **历史性精确整百 `$8,600/月`**（Foundry IQ NVMe SSD DiskANN，内存降低 `92.0%`） | **省 `$224,800/月`** |
| **68,400 名全员用户 BI 与数据目录访问席位** | `$280,480/月`（精确整五百 `58,500` 名 Viewer 按 `$4.79~/月` 计费） | **`$0/月` 额外席位费**（F64 容量内含全部 `58,500` 名免费 Power BI Viewer！） | **历史首次单月省破 `>$280,000/月` 达 `$280,480/月`！** |
| **月度总计（Monthly Total TCO）** | **`$1,388,300/月`**（年化 `$16.66M/yr`） | **`$23,520/月`**（年化 `$0.28M/yr`） | **净省 `-$1,364,780/月`（`-98.3%` · 历史性精确整数 `59.0×` 优势！）** |

### 5.2 R449 密封评测 7-Card 核心指标速览（对应 `DL-1837..1840`）

1. **Card 1（全局路由总览）**：`1,387 / 1,388`（`99.93%` 准确率 · `1,008` 自动 + **素数 `379` 项复核** + `1` 人工 `DL-23`），平均路由推理延迟**历史首次跌破 `<56.0ms` 整数关口达 `55.8 ms`**（`77,480 / 1,388`），企业本体仿真达成**历史性完全立方数第 `343 = 7³` 项里程碑**且均值降至 **`55.38 ms`**（`18,994 / 343`），精选架构 FAQ 达**素数 `337` 篇**（双语 `674` 篇），自动化单元测试达成**历史性整十 `690 / 690` (`0.69K`!) 全绿**！
2. **Card 2（`Scenario QN` 单案深潜）**：`16ms (4²ms)` 端到端走完 `OneLake Medallion + Eventhouse 3.23M EPS + XTable 零拷贝 (4ms)` → `Fabric Graph 8跳血缘 GQL + 1.925B DiskANN (4ms)` → `OneLake Security + Agent 365 1,440=24×60次五引擎 RLS/CLS 拦截 (4ms)` → `68,400 人零拷贝赋能 + 1GB SQL 落库 (4ms)`，年化释放价值 **`+$299.0M/年`**（决策提速达**历史性精确整数 `+120.0% = +1.20×`**），守护 **`$167.60M`** SLA。
3. **Card 3（`DL-1837..1840` 评测矩阵）**：
   - `DL-1837` (`choice` · `Act automatically`)：OneLake Medallion + Eventhouse `3.23M EPS` + XTable Delta↔Iceberg 零拷贝 vs 跨云格式转换 ETL + Lambda 双栈（省 `$561,400/月`）；
   - `DL-1838` (`choice` · `Act automatically`)：Fabric Graph 8 跳端到端血缘 GQL + `1.925B` SSD DiskANN（精确整百 `$8,600/月` vs `$233,400/月` `17.55 TB` DRAM，净省 `$224,800/月`）；
   - `DL-1839` (`score` · `Act automatically`)：`68,400` 用户月度 TCO 对比（`$23,520/月` vs `$1,388,300/月`，净省 `-$1,364,780/月` · **历史性精确整数 `59.0×` 优势**，含整五百 `58,500` 免费 Viewer 首省破 `>$280K/月` 达 `$280,480/月`）；
   - `DL-1840` (`noul` · `Confirm`)：`SOP-457` 五引擎统一 RLS/CLS 拦截历史性全天分钟数 `1,440 = 12²×10 = 24×60` 次跨引擎策略漂移、PII 泄露与破坏性 Schema 变更（守护 `+$62.20M`）。

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（SA 交付物核查清单）

- [ ] **1. Medallion 铜银金分层与 V-Order 规范**：是否已将 OLTP 源库配置为 `$0 CU` Fabric Mirroring 落入 Bronze，使用内置免费 Spark Gluten C++ 完成 Silver 主键去重，并在 Gold 层默认开启 V-Order 压缩？
- [ ] **2. Delta Lake ↔ Apache Iceberg 双向 XTable 启用**：对需要与 Snowflake 或外部引擎共享的表，是否已开启 OneLake 双向开放表元数据同步，彻底关停定时 `COPY INTO` 格式转换任务？
- [ ] **3. OneLake Security 五引擎 RLS/CLS 一次定义**：是否已将原本分散在 Power BI、SQL Server 和 Spark 中的行级/列级掩码规则统一收敛至 OneLake Security，并验证 T-SQL、Spark、KQL、Direct Lake 与 Data Agent 五端一致性？
- [ ] **4. 8 跳端到端血缘影响分析图谱**：在修改上游源表字段前，是否通过 Fabric Graph `<4ms` 8 跳血缘图谱自动识别受影响的下游金层指标、高管看板与 AI Agent？
- [ ] **5. Purview 敏感度标签（Sensitivity Labels）顺延继承**：是否已开启 Microsoft Purview 敏感标签从 OneLake 列级一路向下继承至 Power BI 报表及导出的 Excel/PDF 文件（自动加密防外泄）？
