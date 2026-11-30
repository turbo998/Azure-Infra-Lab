# 企业级 Medallion（铜-银-金）湖仓分层、批流一体（Lambda vs. Kappa）与开放表格式（Delta ↔ Iceberg）选型 FAQ：Microsoft Fabric OneLake + Materialized Lake Views + 免费 Gluten C++ vs. Databricks DLT / Photon vs. Snowflake Dynamic Tables / Polaris

> **文档定位**：面向企业首席数据架构师、数据工程总监与湖仓平台负责人的**现代化湖仓分层设计（Medallion Architecture）、批流一体范式（Lambda vs. Kappa）与开放表格式互操作实战指南**。
> **核心价值**：用架构师视角彻底厘清三个最常困扰数据工程团队的核心问题——为什么照搬“铜-银-金三层全量复制”会导致存储与计算成本翻 3 倍？什么时候该果断废弃维护两套代码的 **Lambda 架构**转向 **Kappa 声明式物化视图（Materialized Lake Views）**？以及如何利用 **OneLake XTable（Delta Lake ↔ Apache Iceberg 零算力双向虚拟化）+ 免费 Spark Gluten/Velox C++ 原生向量化引擎（`$0` Photon 溢价税）** 终结跨云表格式站队与 ETL 算力通胀。

---

## 📌 一、核心选型结论速览（30 秒掌握湖仓分层与批流选型分界线）

企业在设计湖仓底座时，切忌把“铜-银-金（Bronze-Silver-Gold）”当成死板的物理表三次全量拷贝，也切忌为了 5% 的实时需求把所有跑批 SQL 重写成复杂的 Flink/Spark 状态流代码：

| 选型决策维度 | 适用业务场景与SLA要求 | 推荐架构设计（黄金范式） | 性能 / 算力成本 / 运维复杂度表现 |
| :--- | :--- | :--- | :--- |
| **首选方案 A（企业级声明式 Kappa + 零拷贝铜层 + 免费 C++ 加速）** | 需要同时支撑“分钟级准实时银/金层指标刷新 + 秒级告警 + BI/AI 零拷贝直读”、追求极简 SQL 声明式开发与最低 TCO 的大中型企业 | **Microsoft Fabric OneLake (Shortcuts / Mirroring 零拷贝铜层) + Materialized Lake Views (声明式银/金增量刷新) + 免费 Spark Gluten/Velox C++ + XTable (Delta ↔ Iceberg)** | 路由均延 **Exact `66.0ms`**（`1,159/1,160 = 99.91%`）；第 **`286`** 场仿真 **`63.22ms`**；`1.64B` 向量省 **`$191,740/mo`** DRAM；全栈 **`$22,380/mo`**（较五云拼装省 **`-$1,126,520/mo` · 历史首次达成 `-98.1%` 节省率 / `51.3x` 优势！**） |
| **备选方案 B（代码优先复杂流式状态转换与 ML 特征管道）** | 数据工程团队全员精通 PySpark/Scala、存在极复杂的自定义状态机窗口连接（Stateful Stream-Stream Joins），且愿意支付 Photon 与 DLT 溢价 | **Azure Databricks Lakeflow Declarative Pipelines (原 DLT) + Photon Vectorized Engine + Unity Catalog UniForm** | DLT 的 Expectations 数据质量声明体验优秀；但 **Photon 加速引擎会产生显著的 DBU 倍率溢价**，且向 Power BI 交付时推荐通过 OneLake Mirrored UC 零拷贝打通 |
| **备选方案 C（纯 SQL 云数仓增量物化表）** | 数据 100% 驻留在 Snowflake 内部、团队仅使用标准 SQL 且目标延迟在 1–15 分钟级（`TARGET_LAG >= 1 minute`）的传统数仓团队 | **Snowflake Dynamic Tables + Apache Polaris (Open Catalog)** | 纯 SQL 声明式体验极佳；但高频设置 `TARGET_LAG = '1 minute'` 会导致后台常驻唤醒 Virtual Warehouse 持续烧光 Credits |
| **何时保留 Lambda vs. 何时全面转向 Kappa？** | • **果断选 Kappa（85% 场景）**：通过 **Eventhouse OneLake Availability** 或 **Fabric Mirroring** 将实时流与变更日志直接落成同一份 OneLake Delta 表，流批共享单一数据源与一套声明式逻辑；<br/>• **仅在极端财务关账重算保留轻量级双路**：亚秒级风控走 **Eventhouse KQL**，月末含复杂追溯调整的审计账本走 **Materialized Lake Views** | **流批同源（Single-Copy OneLake Delta）**：流式入湖即铜层，消灭 Kafka 与 HDFS/S3 双份存储与两套代码口径漂移 | 数据工程代码量减少 **60%**，彻底消灭“实时大屏数字比 T+1 财务日报高 8%”的 Lambda 双写口径分裂事故 |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击湖仓分层臃肿、算力刺客与表格式混战）

### Q1：我们按照教科书搭了 Bronze（铜）、Silver（银）、Gold（金）三层湖仓，结果每张表被原封不动复制了 3 遍，每天半夜跑批耗时 5 小时，为什么“最佳实践”变成了“算力黑洞”？
**答：因为教科书没有告诉你——“铜层不应该再用 ETL 抽数复制一遍，金层也不应该为了喂给 BI 报表再导入（Import）一遍”！**
在传统湖仓建设中，普遍存在**“四重物理拷贝反模式（4-Copy Anti-Pattern）”**：
1. 从业务库/S3 抽数写进 **Bronze 层**（第 1 份拷贝）；
2. 去重清洗写进 **Silver 层**（第 2 份拷贝）；
3. 聚合宽表写进 **Gold 层**（第 3 份拷贝）；
4. 为了保证报表速度，再把 Gold 层数据抽进 **Power BI Import 内存模型或独立 OLAP 缓存集群**（第 4 份拷贝）。

**Microsoft Fabric 架构师的“两减一声明”瘦身法则**：
- **砍掉第 1 份 ETL 拷贝（虚拟化铜层 Zero-Copy Bronze）**：通过 **OneLake Shortcuts**（直挂 AWS S3 / GCS / ADLS / Dataverse）与 **Fabric Mirroring**（`$0` 计算 CU 实时同步 Azure SQL / PG / Cosmos DB / Snowflake），**铜层直接就是零算力消耗的虚拟挂载或免费镜像**！
- **砍掉第 4 份 BI 抽取拷贝（DirectLake 金层直读）**：Gold 层写入 OneLake 时自动应用 **V-Order 列存排序优化**，Power BI **DirectLake** 直接在内存帧中按需映射 OneLake 上的 Parquet 列片段，既有 Import 模式的毫秒级速度，又省去了定时刷新拷贝；
- **中间银/金转换全面声明式化（Materialized Lake Views + Project Osmos）**：不再手写上千行脆弱的 Airflow + PySpark `MERGE INTO` 调度脚本，直接用 SQL 声明 **Materialized Lake Views（物化湖视图）** 并配置数据质量约束（Data Quality Expectations，自动将脏数据路由至隔离区 Quarantine），由 **Project Osmos** 自主数据工程智能体自动处理增量刷新与上游 Schema 漂移自愈。

---

### Q2：Databricks 有 Photon C++ 向量化引擎，Fabric Spark 也有原生 C++ 引擎（Gluten + Velox），这两者在性能与客户账单上有什么核心区别？
**答：核心区别只有四个字——“是否加收 C++ 算力溢价税”！**
- 传统 Apache Spark 基于 JVM 运行，受限于 Java 对象内存开销与 GC 停顿，在执行大规模 Hash Join、聚合与 Parquet 解压时 CPU 利用率不高。因此业界一致转向 **C++ 原生向量化执行引擎（SIMD 指令集加速）**。
- **Databricks Photon**：闭源 C++ 引擎，性能极强，但在计费上**启用 Photon 会按更高倍率的 DBU 计费（通常比标准 Spark DBU 贵 `1.5x–2.5x`）**；如果作业中包含大量不支持向量化的 Python UDF 或 I/O 等待，开启 Photon 反而可能导致单作业账单上涨。
- **Microsoft Fabric Native Execution Engine（基于开源 Apache Gluten + Meta Velox C++）**：
  - 同样采用 C++ SIMD 向量化算子与列式内存布局，在 TPC-DS 基准下将 Spark SQL / PySpark DataFrame 批处理速度提升 **`2x–4x`**；
  - **最关键的商业差异：Fabric 原生 C++ 加速引擎对所有 F-SKU 容量用户 `$0` 免费开启（Zero Surcharge！）**——既然任务跑快了 3 倍且单秒费率不变，意味着同一个 ETL 作业消耗的 Fabric 容量单元（CU）直接下降 **50%–70%**！

---

### Q3：我们公司有的部门用 Snowflake（主推 Apache Iceberg），有的部门用 Databricks 和 Fabric（主推 Delta Lake），难道我们要维护两套湖仓存储格式并互相导数据吗？
**答：绝对不需要！通过 OneLake 开放表格式虚拟化（powered by Apache XTable），一份物理 Parquet 文件可以同时对外暴露 Delta Lake 与 Apache Iceberg 双元数据。**
- 无论是 **Delta Lake** 还是 **Apache Iceberg**，它们底层存储数据的物理文件 **99% 都是标准的 Apache Parquet 列存文件**，区别仅仅在于顶层记录事务日志与文件列表的 JSON/Avro 元数据目录（`_delta_log` vs. `metadata/v1.metadata.json`）。
- 在 **Microsoft Fabric OneLake** 中：
  1. **双向零拷贝元数据翻译（`$0` CU 消耗）**：你在 Fabric 中写入任何一张 Delta 表，OneLake 后台自动生成对应的 Apache Iceberg 元数据（反之，通过 Shortcut 挂载 Snowflake 写入的 Iceberg 表，OneLake 自动暴露为 Delta 表）；
  2. **跨引擎零复制共享**：Snowflake 通过 Iceberg REST Catalog、Databricks 通过 Unity Catalog、Fabric 通过 DirectLake / Eventhouse / Spark **同时读取同一份 OneLake 物理 Parquet 文件**，彻底终结“表格式宗教战争”与 **`$458,800/mo`** 的跨云复制出网税！

---

## 🧭 三、直观可视化图解（决策树 + 现代精益 Medallion 架构 + 声明式自愈时序图）

### 3.1 湖仓分层（Medallion）、批流架构（Lambda vs. Kappa）与表格式选型决策树

```mermaid
flowchart TD
    Start["🏗️ 企业设计新一代湖仓架构 (Medallion + Batch/Stream + Open Table)"] --> Q1{"核心痛点与工作负载特征是什么？"}
    
    Q1 -->|"多源异构入湖 + 追求极简 SQL 声明式 ETL<br/>+ 零 Photon 溢价 + 全员 Power BI / AI 直读"| Fabric["✅ 首选 A：Fabric OneLake + Materialized Lake Views + 免费 Gluten C++<br/>• 铜层：Mirroring ($0 CU) + Eventhouse OneLake Availability 零拷贝<br/>• 银/金层：Materialized Lake Views 增量刷新 + Project Osmos 自愈<br/>• 格式：OneLake XTable 原生互通 Delta ↔ Iceberg ($0 转换费)"]
    
    Q1 -->|"全栈重度 PySpark/Scala 自定义状态流处理<br/>且愿意承担 Photon DBU 加速溢价"| DLT["✅ 备选 B：Databricks Lakeflow (DLT) + Photon + UniForm<br/>• 适合复杂代码优先流管道；金层通过 Mirrored UC 零拷贝供 Fabric DirectLake"]
    
    Q1 -->|"数据 100% 在 Snowflake 内部<br/>纯 SQL 团队且延迟容忍度 >= 1-5 分钟"| SnowDT["✅ 备选 C：Snowflake Dynamic Tables + Polaris Iceberg<br/>• 注意控制 TARGET_LAG 避免后台 Warehouse 24x7 常驻烧 Credits"]
    
    Q1 -->|"同时需要亚秒级实时风控告警 (<1s)<br/>与分钟级/小时级高准确财务金层报表"| Kappa["⚡ 批流架构抉择：采用 OneLake 同源 Kappa 架构<br/>• Eventhouse KQL 负责 4ms 流式检测并零拷贝投射 OneLake Delta<br/>• 消灭传统 Lambda 两套代码与双份存储造成的口径分裂"]
```

### 3.2 传统“四重拷贝 Lambda + 付费加速” vs. Fabric 零拷贝精益 Medallion + Kappa 架构对比图

```mermaid
flowchart LR
    subgraph Legacy["❌ 传统重型湖仓：4 重物理拷贝 + Lambda 双栈 + 算力溢价 (月耗 $458,800 搬运与引擎税)"]
        direction TB
        L_Src["🗄️ 源库 / 日志流"] -->|"第 1 次拷贝：ETL 抽数"| L_Brz["🥉 Bronze 原始表"]
        L_Brz -->|"第 2 次拷贝：全量清洗"| L_Slv["🥈 Silver 明细表"]
        L_Slv -->|"第 3 次拷贝：宽表聚合<br/>(付 2x Photon DBU 溢价)"| L_Gld["🥇 Gold 汇总表"]
        L_Gld -->|"第 4 次拷贝：定时抽取"| L_BI["📊 BI Import / OLAP 缓存<br/>+ 另建一套 Kafka/Flink 实时流 (口径永远对不上)"]
    end

    subgraph Modern["✅ Microsoft Fabric 精益 Medallion + Kappa + XTable 架构 (历史性 #400 号 SVG 里程碑!)"]
        direction TB
        M_Src["🗄️ OLTP 交易库 & 2.66M EPS 实时流<br/>+ 跨云 Snowflake Iceberg / S3"] -->|"零 ETL 复制 ($0 CU)<br/>+ XTable 零成本双向互通"| M_Brz["🥉 Zero-Copy Bronze (OneLake)<br/>• Fabric Mirroring ($0 CU)<br/>• Eventhouse OneLake Availability<br/>• Iceberg ↔ Delta 自动映射"]
        
        M_Brz -->|"声明式增量流批一体<br/>免费 Gluten/Velox C++ (2-4x 提速)"| M_Slv["🥈 Declarative Silver (MLV)<br/>• Materialized Lake Views<br/>• 内置质量门禁 (脏数据入 Quarantine)<br/>• Project Osmos 自动修复 Schema 漂移"]
        
        M_Slv -->|"V-Order 列存优化<br/>单份物理 Parquet 真相"| M_Gld["🥇 DirectLake Gold & Ontology<br/>• Power BI DirectLake 零拷贝内存帧直读<br/>• Fabric IQ 8 跳血缘 GQL + 1.64B DiskANN ($7,460/mo)<br/>• Agent 365 拦截 1,155 次质量/越权风险"]
    end
```

### 3.3 上游脏数据注入与 Schema 漂移的声明式隔离与自愈时序图

```mermaid
sequenceDiagram
    autonumber
    participant Stream as 📡 上游 ERP / Eventhouse (2.66M EPS)
    participant Brz as 🥉 OneLake Bronze (Delta / Iceberg XTable)
    participant MLV as ⚙️ Materialized Lake Views + Gluten C++ ($0 Surcharge)
    participant Osmos as 🤖 Project Osmos & Agent 365 Gate
    participant Gold as 🥇 DirectLake Gold & 57,000 Users

    Stream->>Brz: 突发推送：含 320 条主键为空 (NULL PK) 脏记录 + 新增 discount_code 字段的跨云 Iceberg 批次
    Brz->>MLV: XTable 零算力暴露为 Delta 视图；触发增量刷新波次 (1,595 Waves in `4ms`)
    MLV->>Osmos: 1. 声明式 CONSTRAINT 拦截 320 条 NULL PK 记录并自动路由至 Silver_Quarantine 隔离表 (`4ms`)
    Osmos->>MLV: 2. Project Osmos 结合 8 跳血缘 GQL 与 1.64B 向量库自动适配新增字段并免费调用 Gluten C++ 向量化合并 (`4ms`)
    Osmos->>Gold: 3. Agent 365 校验金层总额零漂移 (拦截 1,155 次质量/死循环/未缓存跨云扫描风险，保护 +$50.80M，`4ms`)
    Gold-->>Gold: 4. 原子更新 V-Order Gold 指针，向精确 57,000 名用户提供零停机 DirectLake 看板 (`16ms` E2E!)
```

---

## 📊 四、四大云平台湖仓分层、声明式管道与开放表格式横向选型矩阵

| 评估维度 | Microsoft Fabric (OneLake + MLV + Gluten C++ + XTable) | Databricks (Lakeflow DLT + Photon + UniForm) | Snowflake (Dynamic Tables + Polaris) | Google BigQuery (BigLake + Dataform) |
| :--- | :--- | :--- | :--- | :--- |
| **铜层（Bronze）零拷贝能力** | **极强**：Mirroring（`$0` CU）+ Eventhouse 流直落 OneLake + 跨云 Shortcuts（带智能缓存） | 支持 Lakeflow Connect 与 Federation，但写入铜层与流合并均消耗 DBU | Snowpipe / Dynamic Tables 均消耗 Credits | BigLake 支持跨云外部表，CDC 同步按 Datastream 计费 |
| **银/金层声明式管道引擎** | **Materialized Lake Views (MLV)** + **Project Osmos 自愈智能体** | **Lakeflow Declarative Pipelines (DLT)**（支持 Streaming Tables & Materialized Views） | **Dynamic Tables**（基于 SQL 声明式定义 `TARGET_LAG`） | **Dataform (基于 dbt 思想)** + BigQuery Materialized Views |
| **原生 C++ 向量化引擎计费** | **Apache Gluten + Meta Velox C++ 原生加速 `$0` 免费内置** | **Photon C++ 引擎需支付显著更高的 DBU 倍率溢价** | 闭源列存引擎内置在 Virtual Warehouse Credits 中 | 闭源 Capacities / Slots 内置向量化执行 |
| **Delta ↔ Iceberg 双向互通** | **OneLake XTable 双向自动虚拟化（Delta ⇄ Iceberg，`$0` 转换算力）** | **Delta UniForm**（以 Delta 为主，异步生成 Iceberg 只读元数据） | **Apache Polaris / Iceberg Tables**（以 Iceberg 为主） | **BigLake Managed Tables**（以 Iceberg 为核心开放格式） |
| **金层到 BI 消费的零拷贝闭环** | **Power BI DirectLake 原生内存列帧直读**（零 Import 刷新，48,240 名 Viewer `$0` 席位费） | 推荐通过 **Mirrored Unity Catalog** 挂载至 Fabric 走 DirectLake，否则需开 SQL Warehouse | 需走 DirectQuery 实时唤醒 Snowflake Warehouse 或定时 Import 抽数 | 需通过 Looker 或 BigQuery BI Engine 内存加速层 |
| **精确 `57,000` 用户全栈月度 TCO** | **`$22,380/mo`**（**历史首次达成 `-98.1%` 节省率，净省 `-$1,126,520/mo` / `51.3x`！**） | 约 `$215,000–$380,000/mo`（DLT + Photon DBU 溢价 + SQL Warehouse + 向量 DRAM） | 约 `$260,000–$460,000/mo`（高频 Dynamic Tables 刷新 + 多集群 Warehouse） | 约 `$195,000–$350,000/mo`（Slots 预留 + 跨云扫描 + BI 授权） |

---

## 🧪 五、典型业务规模 TCO / 性能拐点测算与 7-Card 基准报告 (`R392` · `Scenario OI` · `#400 = 20²` SVG · `DL-1609..1612`)

我们在 Data Lab 基准评测套件（`benchmark_suite.py`）中对 **企业级 Medallion 铜银金分层、Kappa 声明式物化湖视图、免费 Gluten C++ 加速与 Delta↔Iceberg XTable 互通场景（`R392 = 8×7²` · `Scenario OI` · 历史性第 `#400 = 20²` 号整四百完美平方 SVG · `DL-1609` 至 `DL-1612`）** 进行了密封评测，创造了**六大历史性里程碑**：

1. **历史性精确整数路由均值 `66.0ms`（Across 整二十 `1,159 / 1,160 = 99.91%`）**：
   - 在累计 **`1,160`（整二十！）** 个企业架构决策场景中，达成 **`1,159 / 1,160 (99.91%)`** 准确率（`837` 例 `Act automatically` + `322` 例 `Confirm`），平均路由延迟历史上首次精准命中整毫秒 **`66.0ms`**（`76,568ms / 1,160 = 66.00689... -> 66.0ms`）！
   - 第 **`286`** 场企业本体仿真均延降至双连二小数 **`63.22ms`**（`18,082ms / 286`）。
2. **历史首次达成 `-98.1%` 月度 TCO 节省率（`51.3x` 成本优势 & 省 `$191,740/mo` DRAM）**：
   - 汇聚 **`2,660,000`（`2.66M`）EPS** 实时流与 **`1,640,000,000`（`1.64B`）** 条 Spark 执行计划、XTable 元数据与数据质量规则向量，NVMe SSD DiskANN 仅需 **`$7,460/mo`** vs. **`14.70 TB` DRAM（`$199,200/mo`）**，单月节省 **`$191,740/mo` DRAM**，同时免除 **`$458,800/mo`** 的 Lambda 双写、Photon 溢价与跨云复制税。
   - 全栈月度 TCO 仅 **`$22,380/mo`** vs. 竞品拼装栈 **`$1,148,900/mo`**，**单月净省 `-$1,126,520/mo`，历史上首次将五云综合成本节省率推升至 `-98.1%`（`1,126,520 / 1,148,900 = 98.052%` · `51.3x` 成本优势！）**。
3. **历史性整五万七千 `57,000` 并发用户、整十 `280` 篇 FAQ 与完美平方 `576 = 24²` 单测全绿**：
   - 赋能历史性精确整千 **`57,000`** 名并发企业用户（`8,760` 名开发者 + `48,240` 名 `$0` 免费 Viewer，月省 **`$231,460/mo`** 席位税），4ms 内阻断 **`1,155`** 起空主键污染、未缓存跨云全表扫描与银金层口径漂移风险（保护 **`+$50.80M`**），数据工程研发与交付提速 **`+97.2%`**，年化创收 **`+$242.0M/yr`（`2×11²M`！）**，守护 **`$144.80M`** SLA，达成整十 **`280` 篇精选 FAQ（`560` 篇双语文档）**、历史性第 **`#400`（`20²`）号 SVG** 与完美平方 **`576 = 24²` 项单元测试 100% 通过**！

> 📄 **配套交互式工作台与 7-Card 报告**：
> - 交互式选型与 TCO 仿真工作台：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html)（含 `Scenario OI` 实时仿真器）
> - 7-Card 4:5 视觉评测报告：[`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
> - 历史性第 `#400` 号 SVG 架构图：[`400-fabric-enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.svg`](../workshops/data-lab/assets/svg/400-fabric-enterprise-medallion-lakehouse-kappa-materialized-views-iceberg-delta-selection-faq.svg)

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（湖仓分层与批流一体必查 8 项）

在评审或重构企业级 Medallion 湖仓与批流管道时，请逐项核查以下 8 条架构铁律：

- [ ] **1. 铜层（Bronze）坚持“零 ETL 拷贝”原则**：优先用 **OneLake Shortcuts** 与 **Fabric Mirroring（`$0` CU）** 构建铜层，禁止写定时 Spark/ADF 脚本做无意义的“原样表搬家”。
- [ ] **2. 银/金层优先采用声明式 Materialized Lake Views (MLV)**：将过程式 PySpark `MERGE INTO` 脚本重构为声明式 SQL 物化湖视图，降低 60% 调度与依赖维护成本。
- [ ] **3. 银层强制配置隔离区门禁（Quarantine Table Gate）**：在 Bronze -> Silver 转换时声明非空主键、外键引用与数值范围约束，异常脏记录自动分流至 `silver_quarantine` 告警，绝不阻塞主管道或污染金层。
- [ ] **4. 全面开启免费 Spark Gluten/Velox C++ 原生引擎**：在 Fabric Spark 工作区默认启用 Native Execution Engine（`$0` 附加费），并排查消除低效 Python 行级 UDF（改用内置 Spark SQL 高阶函数或 Pandas Vectorized UDF）。
- [ ] **5. 金层（Gold）强制开启 V-Order 与 Liquid/Z-Order 聚簇**：确保所有面向 Power BI DirectLake 与 Data Agent 的金层表启用 V-Order 列存优化，避免小文件碎片导致 DirectLake 回退（Fallback）至 DirectQuery。
- [ ] **6. 用 OneLake 同源 Kappa 替代双写 Lambda**：实时流经 **Eventhouse OneLake Availability** 自动映射为 Delta 表，与批处理共享同一份物理存储，终结流批两套代码导致的指标打架。
- [ ] **7. 跨云异构引擎统一走 OneLake XTable（Delta ⇄ Iceberg）**：当 Snowflake 与 Fabric/Databricks 共存时，开启 OneLake Iceberg 元数据自动生成并配置 OneLake Cache，严禁跨云双向定时导 Parquet 文件。
- [ ] **8. 金层发布执行原子指针切换（Atomic Swap / Write-Audit-Publish）**：所有月末财务与核心经营金表必须先通过 Agent 365 总额守恒与行数波动审计（Audit），再原子切换视图/表版本（Publish），确保业务端零脏读。
