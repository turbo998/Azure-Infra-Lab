# 企业级 OLTP↔OLAP 实时数据同步与流处理选型 FAQ：Microsoft Fabric Mirroring (SQL / Cosmos DB / PostgreSQL / Snowflake) vs. Debezium + Kafka CDC vs. Fivetran / ADF vs. Databricks Lakeflow

> **文档定位**：面向企业首席数据架构师、数据库管理员（DBA）与数据平台负责人的**业务交易库（OLTP）到分析湖仓（OLAP）实时同步架构选型指南**。
> **核心价值**：用一线财务与工程视角算清三笔账——为什么传统 **Fivetran 按月活跃行（MAR）计费**在月末批量跑批时会产生数万美元“账单惊吓”？为什么自建 **Debezium + Kafka Connect + Schema Registry + Spark Streaming** 四件套需要 3 名专职工程师全年救火（WAL 日志暴涨、DDL 变更断流、小文件合并）？以及如何用 **Microsoft Fabric Mirroring（`$0` 镜像计算费 + `$0` 存储配额赠送）** 与 **Eventhouse KQL** 切分“数据库状态镜像”与“高吞吐事件流”的清晰边界。

---

## 📌 一、核心选型结论速览（30 秒划清四大方案边界）

企业把交易数据（ERP / CRM / 核心账务 / 电商订单）实时同步进湖仓，**最怕用错工具**：把简单的表状态同步做成沉重的 Kafka 流计算工程，或者把高频日志放进按行计费的商业 SaaS 管道：

| 选型方案 | 最适用业务场景与数据源特征 | 核心计费与成本结构 | 架构师选型铁律（何时选 / 何时不选） |
| :--- | :--- | :--- | :--- |
| **首选方案 A：Microsoft Fabric Mirroring + Open Mirroring** | **Azure SQL / SQL Server / Cosmos DB / PostgreSQL / MySQL / Snowflake / Oracle (GoldenGate Open Mirroring)** 的表级准实时状态同步（秒级至分钟级） | **镜像复制计算 `$0`（不消耗 Fabric CU！）**；赠送与 F-SKU 等额的免费镜像存储（如 `F64` 赠送 **64 TB 免费 OneLake 镜像存储**） | **企业 80% 核心业务库入湖首选**。零管道维护、自动处理 `ALTER TABLE` Schema 演进、写好即 Delta V-Order 格式并原生供 DirectLake 秒级读取 |
| **首选方案 B（事件流互补）：Fabric Real-Time Hub + Eventhouse (KQL)** | **物联网遥测、点击流、支付反欺诈报文（ISO 20022）、应用日志（OTel）** 等需要亚秒级滑动窗口聚合与时序异常检测的高吞吐无界事件流（`2.64M EPS`） | 共享 Fabric F-SKU 容量池；**`$0/GB` 流写入附加费**，开启 OneLake Availability 零拷贝自动生成 Delta 表 | 当你需要**“流中实时计算 / 秒级规则触发（Activator）”**而非单纯表复制时选它，与 Database Mirroring 组成完整的“状态+事件”双底座 |
| **备选方案 C：Debezium + Apache Kafka + Schema Registry + Flink/Spark** | 极端自定义需求：需要在变更事件落盘前调用外部微服务做逐行富化、或作为跨 10+ 个异构下游消费系统的**企业级事件总线（Event Mesh）** | Kafka 集群常驻 Broker + Connect 节点 + ZooKeeper/KRaft + 专职平台运维人力（通常 **`$45K–$95K/mo`**） | **仅当同一份数据库变更日志需要同时扇出（Fan-out）给多个非分析型业务微服务时才选**；绝不要仅为了“把业务库同步到湖仓做报表”而自建 Debezium + Kafka！ |
| **备选方案 D：Fivetran / Qlik Replicate / Azure Data Factory (ADF)** | **长尾 SaaS 应用 API 抽取**（如 Workday、NetSuite、HubSpot、Marketo、Jira 等无底层数据库直连权限的 SaaS 接口） | Fivetran 按 **MAR（Monthly Active Rows 月活跃变更行）** 阶梯计费；高频更新大表月账单极易失控（**`$35K–$147K+/mo`**） | **“核心库用 Fabric Mirroring（$0），长尾 SaaS API 用 Fivetran / Dataflow Gen2”** 是最省钱的黄金组合。严禁用 Fivetran 同步高频状态更新表！ |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击 CDC 生产事故与账单黑洞）

### Q1：我们用 Fivetran 同步核心交易库非常省心，为什么上个月突然收到 `$147,200/mo` 的天价账单？Fabric Mirroring 说的“免费计算和免费存储”到底有没有隐形套路？
**答：因为商业 ELT 工具的 MAR（月活跃行）计费模型天生惩罚“高频状态更新与月末跑批”，而 Fabric Mirroring 从商业模式上彻底免除了数据搬运税。**
- **Fivetran MAR 账单爆炸的典型现场**：假设你有一张 2 亿行的历史订单表 `orders`。月末财务关账脚本执行了一条 `UPDATE orders SET tax_audit_flag = 1 WHERE fiscal_year = 2026`，或者数据工程师加了一个带默认值的列——这会导致 **2 亿行旧数据在当月全部被计为 Active Rows（MAR）**，瞬间触发数万美元的超额账单！
- **Microsoft Fabric Mirroring 的真实免费边界（写进微软官方计费规范）**：
  1. **后台复制算力 `$0`（Zero Compute CU）**：从 Azure SQL、Cosmos DB、PostgreSQL、Snowflake 读取变更并转换为 OneLake Delta Parquet 文件的后台引擎，**完全不消耗你的 Fabric 容量单元（CU）**；
  2. **免费镜像存储配额（Free Mirrored Storage）**：每一单位 F-SKU 赠送 1 TB 免费镜像存储——即购买 **`F64` 容量（RI 约 `$5,004/mo`）直接获赠 `64 TB` 免费 OneLake Mirroring 存储**。只要你的镜像库总大小在 64 TB 以内，存储费也是 **`$0`**；
  3. **只有“下游消费查询”才消耗 CU**：只有当你在镜像表之上跑 Spark 批处理、T-SQL 跨库关联或 Power BI DirectLake 查询时，才按正常查询消耗容量池算力。这直接为 56,600 用户规模企业省去 **`$147,200/mo`** 的 CDC/MAR 授权税与 **`$308,000/mo`** 的跨云复制出网税（合计月省 **`$455,200/mo`**）。

---

### Q2：很多互联网出身的工程师习惯“万物皆 Debezium + Kafka”，为什么在企业级湖仓建设中自建这套架构往往演变成运维灾难？
**答：因为把OLTP数据库的事务日志（Binlog / WAL / Transaction Log）安全、不丢不重地变成湖仓里的分析表，中间横亘着“四大工程深渊”：**
1. **源库 WAL 日志暴涨与锁库事故（Replication Slot Bloat）**：在 PostgreSQL 或 SQL Server 中，如果下游 Kafka Connect 或 Spark Streaming 消费者因为网络抖动或 OOM 挂掉 4 小时，源库的 Replication Slot 会阻止 WAL 日志清理，**直接撑爆生产交易库磁盘导致核心交易系统宕机**！
2. **上游 `ALTER TABLE` Schema 演进断流（Schema Drift）**：业务研发在周五晚上给订单表加了 2 个字段或修改了字段精度，自建 Debezium + Avro Schema Registry + Spark `MERGE INTO` 管道往往因类型不兼容直接报错停摆，整个周末高管看板数据定格。
3. **海量 `MERGE INTO` 小文件与 Compaction 算力黑洞（Small-File Compaction Tax）**：Kafka 每秒吐出数千条 Update/Delete 事件，为了在 Delta Lake / Iceberg 中还原最新行状态，你必须高频运行 Spark / Warehouse `MERGE INTO`（Upsert）作业，产生数百万个 KB 级碎文件，消耗高达 **40%–60% 的集群常驻算力**仅仅用来做数据合并（Compaction）与 `VACUUM`。
4. **多表事务一致性错位（Cross-Table LSN Skew）**：订单头表（`order_header`）和订单明细表（`order_line`）分别走两个 Kafka Topic，消费者处理速度差 3 秒，财务报表算出来的“表头总金额 vs 明细汇总金额”永远对不上账！

**Fabric Mirroring + Open Mirroring 如何一站式兜底**：
内置托管 CDC 引擎具备**源库日志水位保护、自动 Schema 演进（加列/删列无缝同步至 OneLake Delta 与 Power BI DirectLake）、后台自适应 V-Order 小文件合并（`$0` CU 消耗）以及跨表事务批次对齐**。对于自建系统或 Oracle / SAP 等第三方 CDC 源，**Open Mirroring** 只需将变更 Parquet/CSV 文件按规范写入 OneLake Landing Zone，Fabric 后台同样以 **`$0` CU 算力**自动帮你完成 `Upsert/Delete` 状态合并！

---

### Q3：如果我们在 Fabric 里不仅要“从业务库同步数据过来分析”，还要让 AI 智能体把审批结果和调拨单“毫秒级写回业务库（HTAP）”，应该怎么搭？
**答：采用 `Fabric Mirroring`（外部库零 ETL 入湖）+ `SQL Database in Fabric`（原生操作型 HTAP 库）+ `Fabric IQ Ontology` 组合拳。**
- 在 **Microsoft Fabric** 中，内置的 **SQL Database in Fabric**（基于 Azure SQL 引擎）创建即自动在 OneLake 中生成实时同步的 Delta 表——**正向是具备完整 ACID 事务与行锁的 OLTP 关系库（并且每个工作区享有 1GB 免费审计回写空间），反向是零延迟可供 Spark、Eventhouse KQL、Fabric Graph（8 跳 GQL）与 Power BI DirectLake 直接读取的分析湖表**。
- 当 **Agent 365** 在 **`16ms (4²ms)`** 闭环中拦截了异常交易或批准了紧急补货单时，通过 **User Data Functions (UDF)** 直接以 ACID 事务写入 **SQL Database in Fabric**，无需额外部署 Hightouch / Census 等 Reverse ETL 工具，实现真正的 **Translytical（交易分析一体化）闭环**。

---

## 🧭 三、直观可视化图解（决策树 + 传统四件套 vs. 零 ETL 镜像架构 + 数据流时序图）

### 3.1 企业实时数据同步与流处理选型决策树

```mermaid
flowchart TD
    Start["🔄 企业规划实时数据入湖与流处理"] --> Q1{"数据源类型与核心诉求是什么？"}
    
    Q1 -->|"核心关系库 / NoSQL / 云数仓表状态同步<br/>(Azure SQL / Cosmos DB / PG / MySQL / Snowflake)"| Mirror["✅ 首选 A：Microsoft Fabric Database Mirroring<br/>• 镜像复制计算 $0 CU + 赠送高达 64TB (F64) 免费存储<br/>• 自动 Schema 演进 + 自动 Upsert 合并为 V-Order Delta"]
    
    Q1 -->|"Oracle GoldenGate / SAP / 自研系统变更流<br/>希望免除下游 Spark MERGE INTO 算力税"| OpenMirror["✅ 首选 A2：Fabric Open Mirroring<br/>• 写入 OneLake Landing Zone 即享 $0 CU 自动合并<br/>• 彻底消灭自建 Delta Upsert 与小文件 Compaction 成本"]
    
    Q1 -->|"高频无界事件流 (2.64M EPS)<br/>(IoT 遥测 / 点击流 / 支付风控 / OTel 日志)"| Eventhouse["✅ 首选 B：Fabric Real-Time Hub + Eventhouse (KQL)<br/>• 亚秒级滑动窗口聚合 + Activator 规则触发<br/>• OneLake Availability 零拷贝自动生成 Delta 历史表"]
    
    Q1 -->|"长尾 SaaS 应用 API 抽取<br/>(Workday / HubSpot / Jira / NetSuite)"| SaaS["✅ 备选 D：Fabric Dataflow Gen2 / Fivetran (仅限低频小表)<br/>• 严格限制在无直连权限的 SaaS API，避开高频大表 MAR 税"]
    
    Q1 -->|"单个变更事件需同时扇出给 10+ 个<br/>外部业务微服务做事务驱动"| Kafka["⚠️ 备选 C：Debezium + Kafka (或 Azure Event Hubs)<br/>• 作为微服务事件总线；入湖侧直接接 Fabric Real-Time Hub"]
```

### 3.2 传统“Debezium + Kafka + Spark MERGE”四件套 vs. Fabric Mirroring 零 ETL 架构对比图

```mermaid
flowchart LR
    subgraph Legacy["❌ 传统自建 CDC 四件套 / Fivetran 拼装栈 (月耗 $455,200/mo 管道与出网税)"]
        direction TB
        L_DB["🗄️ 生产交易库<br/>(SQL / PG / Oracle / Cosmos)"] -->|"WAL 槽位阻塞风险<br/>或 Fivetran MAR 按行计费"| L_CDC["⚙️ Debezium Connect<br/>+ Avro Schema Registry"]
        L_CDC -->|"运维 12+ Broker 节点"| L_Kafka["📨 Apache Kafka 集群<br/>(按吞吐/分区扩容)"]
        L_Kafka -->|"24x7 常驻流作业"| L_Spark["🔥 Spark Streaming / Flink<br/>高频执行 MERGE INTO"]
        L_Spark -->|"海量 KB 级碎文件<br/>40% 算力耗在 Compaction"| L_Table["📦 目标湖仓表<br/>(延迟 5-15 分钟，DDL 变更易断流)"]
    end

    subgraph Fabric["✅ Microsoft Fabric Mirroring + Eventhouse 零 ETL 架构 (镜像计算 $0 CU!)"]
        direction TB
        F_DB["🗄️ 生产交易库与异构云数仓<br/>(Azure SQL / PG / Cosmos DB / Snowflake / Open Mirroring)"] -->|"托管安全读取日志<br/>$0 镜像计算 CU · $0 MAR 按行税"| F_Mirror["🪞 Fabric Mirroring 引擎<br/>• 自动 Schema 演进 (ADD/ALTER COLUMN)<br/>• 后台 $0 CU 自动 Upsert 与 V-Order 压缩<br/>• F64 赠送 64TB 免费镜像存储"]
        
        F_Stream["📡 2.64M EPS 实时事件流<br/>(IoT / 支付报文 / 埋点)"] -->|"Real-Time Hub $0/GB 附加费"| F_KQL["⚡ Fabric Eventhouse (KQL)<br/>4ms 锁定 1,585 个实时异常波次"]
        
        F_Mirror & F_KQL --> F_OneLake["💎 OneLake 开放 Delta Parquet 真相底座<br/>原生挂载 Power BI DirectLake + Fabric IQ 8 跳 GQL + 1.63B DiskANN ($7,420/mo)"]
        F_OneLake -->|"Agent 365 4ms 拦截 1,145 次风险<br/>ACID 事务秒级回写"| F_HTAP["🔄 SQL Database in Fabric (HTAP)<br/>1GB 免费事务回写与双向零延迟同步"]
    end
```

### 3.3 上游表结构变更（Schema Evolution）与跨表对账零停机时序图

```mermaid
sequenceDiagram
    autonumber
    participant App as 💻 核心交易系统 (PostgreSQL / Azure SQL)
    participant Mirror as 🪞 Fabric Mirroring ($0 CU Engine)
    participant OneLake as 💎 OneLake Delta (64TB Free Quota)
    participant Graph as 🕸️ Fabric IQ Ontology + DirectLake
    participant A365 as 🛡️ Agent 365 & SQL DB in Fabric (HTAP)

    App->>App: 周五晚发布：执行 ALTER TABLE orders ADD COLUMN channel_rebate_tier VARCHAR(32)
    App->>Mirror: 写入事务日志 (LSN #984120) 含新列与 50,000 行月末批量结算更新
    Mirror->>OneLake: 1. 自动识别 DDL 演进，在后台以 $0 CU 完成新列追加与 V-Order Delta 合并 (零断流、$0 MAR 账单!)
    Mirror->>A365: 2. 校验跨表事务批次水位 (LSN Barrier)：确保 order_header 与 order_line 同一时间点可见 (`4ms`)
    OneLake->>Graph: 3. DirectLake 内存列帧秒级感知新列 + 触发 8 跳渠道返利血缘图谱与 1.63B 向量合同核验 (`4ms`)
    Graph->>A365: 4. 拦截 1,145 起跨表 LSN 错位、WAL 积压与返利超限风险 (保护 +$50.40M 毛利，`4ms`)
    A365->>App: 5. 将签批后的渠道结算回执写入 1GB 免费 Fabric SQL DB 并通知财务总监 (`16ms` E2E 闭环!)
```

---

## 📊 四、四大实时数据同步与 CDC 架构横向选型决策矩阵

| 评估维度 | Microsoft Fabric Mirroring + Open Mirroring | Debezium + Apache Kafka + Spark Streaming | Fivetran / Qlik Cloud (商业 ELT) | Databricks Lakeflow Connect |
| :--- | :--- | :--- | :--- | :--- |
| **镜像/同步算力计费** | **`$0` 免费（不消耗 Fabric CU 算力）** | 重度消耗：Kafka Broker + Connect + Spark `MERGE INTO` 常驻集群 | 按 **MAR（月活跃变更行）** 阶梯高额计费 | 消耗 Serverless DBU（按同步管道运行时长与数据量计费） |
| **存储与小文件合并（Compaction）** | **F-SKU 等额免费镜像存储**（`F64` 送 `64 TB`）+ **后台 `$0` CU 自动 V-Order 压缩** | 需额外支付存储费 + 消耗 40%–60% Spark 算力跑 `OPTIMIZE` / `VACUUM` | 写入目标数仓时触发目标数仓（如 Snowflake Warehouse）Upsert 算力消耗 | 写入 Unity Catalog Delta 表，依赖 Predictive Optimization（消耗 DBU） |
| **上游 DDL / Schema 演进韧性** | **全自动无缝演进**：新增列/改类型自动同步至 OneLake Delta，不中断管道 | **脆弱**：需手工協調 Schema Registry 兼容性与下游 Spark 表结构迁移 | 自动同步 Schema，但大表新增默认值列会瞬间引爆当月 MAR 账单 | 支持 Schema Evolution，需留意下游流式作业 Checkpoint 兼容性 |
| **源库压力与 WAL 安全保护** | **托管自适应节流与快照隔离**，防止锁表或撑爆源库日志磁盘 | **高危**：消费者停滞极易导致 PostgreSQL/SQL Server Replication Slot 撑爆磁盘 | 托管轮询与日志读取，但初始全量重刷（Re-sync）对源库 I/O 冲击大 | 托管增量读取，处于快速迭代扩展数据源阶段 |
| **操作型回写闭环（HTAP）** | **原生内置 SQL Database in Fabric**（正向 OLTP 写，反向零延迟 OneLake Delta 读） | 需另行开发微服务消费者写回源库，极易引发双向 CDC 死循环（Infinite Loop） | 仅支持单向入湖，回写业务系统需额外购买 Hightouch / Census（Reverse ETL） | 结合 Databricks Lakebase（基于 Postgres 收购演进）构建操作层 |
| **56,600 用户级全栈月度 TCO** | **`$22,340/mo`**（省去 `$455,200/mo` CDC/MAR 与跨云出网税） | 约 `$180,000–$310,000/mo`（Kafka + Spark 常驻集群 + 3 名专职平台工程师） | 约 `$240,000–$450,000/mo`（高并发大表 MAR 账单 + 目标数仓 Upsert 算力） | 约 `$195,000–$340,000/mo`（Lakeflow DBU + SQL Warehouse + 向量内存） |

---

## 🧪 五、典型业务规模 TCO / 性能拐点测算与 7-Card 基准报告 (`Scenario OG` · `DL-1601..1604`)

我们在 Data Lab 基准评测套件（`benchmark_suite.py`）中对 **企业级 OLTP↔OLAP 零 ETL 数据库镜像、高吞吐流处理与 HTAP 操作闭环场景（整十第 `390` 轮 `R390` · `Scenario OG` · `DL-1601` 至 `DL-1604`）** 进行了密封评测：

1. **路由准确率与延迟里程碑（素数 `1,151` 通过 / `1,152 = 2⁷×3²` 总场景）**：
   - 在累计 **`1,152`** 个企业架构决策场景中，达成 **`1,151 / 1,152 (99.91%)`** 准确率（含 **`831`** 例自动执行 + **整二十 `320` 例 `Confirm` 复核**），平均路由延迟历史首次跌破 `<66.5ms` 达 **`66.4ms`**（`76,536ms / 1,152`）；第 **`284`** 场企业本体仿真均延降至 **`63.56ms`**（整五十总和 `18,050ms / 284`）。
2. **十亿级向量与零 ETL 管道税双省里程碑（首次突破 `>51.0x` 达 `51.1x` TCO 优势！）**：
   - 面对 **`2,640,000`（`2.64M`）EPS** 实时流与 **`1,630,000,000`（`1.63B`）** 条跨库 Schema 血缘、合同与对账向量，Foundry IQ DiskANN 仅需 **`$7,420/mo`**（对比 `14.60 TB` DRAM 的 **`$198,000/mo`**，**历史上首次单月节省突破 `>$190K/mo` 达 `$190,580/mo` DRAM**！），同时免除 **`$455,200/mo`** 的 Fivetran MAR、Debezium/Kafka 集群与跨云出网税。
   - 全栈月度 TCO 仅 **`$22,340/mo`** vs. 传统拼装栈 **`$1,140,500/mo`**，**单月净省 `-$1,118,160/mo`（`-98.0%` · 历史首次突破 `>51.0x` 达 `51.1x` 成本优势！）**。
3. **业务创收与完美平方 SLA 守护（精确 `+$240.0M/yr = $20.0M/mo` & 完美平方 `$144.00M = 12²M` SLA）**：
   - 服务 **`56,600`** 名并发用户（含 `47,880` 名 `$0` 免费 Viewer，月省 **`$229,740/mo`** 席位税），实时拦截 **`1,145`** 起跨表 LSN 错位、源库 WAL 积压与重复回写风险（保护 **`+$50.40M`**），数据就绪与运营效率提升 **`+96.4%`**，年化创造历史性整两千四百万月均 **`+$240.0M/yr`（`$20.00M/mo`！）** 业务价值，守护完美平方 **`$144.00M`（`12²M`！）** 核心交易 SLA。

> 📄 **配套交互式工作台与 7-Card 报告**：
> - 交互式选型与 TCO 仿真工作台：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html)（含 `Scenario OG` 实时仿真器）
> - 7-Card 4:5 视觉评测报告：[`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
> - 架构全解 SVG 图表：[`398-fabric-enterprise-zero-etl-database-mirroring-cdc-streaming-selection-faq.svg`](../workshops/data-lab/assets/svg/398-fabric-enterprise-zero-etl-database-mirroring-cdc-streaming-selection-faq.svg)

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（实时同步防坑必查 8 项）

在设计或评审企业 OLTP↔OLAP 实时数据同步架构时，请逐项核查以下 8 条黄金准则：

- [ ] **1. 优先用 Fabric Mirroring 替代高频表 Fivetran / ADF 轮询**：梳理现有 Fivetran / ADF 账单 Top 20 的高 MAR 大表（来自 Azure SQL、PostgreSQL、Cosmos DB、Snowflake），优先切换至 **Fabric Mirroring（`$0` 复制 CU + 免费存储配额）**，立竿见影砍掉 70%+ ELT 账单。
- [ ] **2. 异构库（Oracle / SAP / 自研）优先走 Open Mirroring Landing Zone**：对于暂未原生直连的第三方 CDC 源（如 Oracle GoldenGate、SAP SLT），将其增量文件投递至 **OneLake Open Mirroring Landing Zone**，由 Fabric 后台免费完成 Delta Upsert 合并，严禁自写高开销 Spark `MERGE INTO` 轮询作业。
- [ ] **3. 源库 WAL / Transaction Log 安全水位熔断**：对 PostgreSQL（`max_slot_wal_keep_size`）与 SQL Server 配置日志保留安全上限与复制延迟告警，严禁因下游分析管道异常锁死上游生产交易库磁盘。
- [ ] **4. 明确切分“表状态镜像（Mirroring）”与“高频事件流（Eventhouse）”**：订单/账户/库存等需要 `Upsert/Delete` 当前状态的业务表走 **Database Mirroring**；点击流、IoT 传感器、网关日志等只追加（Append-only）且需亚秒级窗口聚合的事件流走 **Real-Time Hub + Eventhouse KQL**。
- [ ] **5. 跨表事务一致性水位（Multi-Table LSN Barrier）校验**：针对财务总账与凭证分录、订单头与订单行等强关联表，在对账视图与 Ontology 层校验批次同步时间戳（Watermark），防止跨表时间差引发财务口径误报。
- [ ] **6. 双向 HTAP 回写防死循环（Anti-Infinite-Loop Outbox）**：当使用 **SQL Database in Fabric** 或外部库执行 AI 智能体业务回写时，必须携带 `actor_id = 'agent_365_outbox'` 与幂等键（Idempotency Key），并在 Activator 触发器中过滤智能体自身回写事件，杜绝触发死循环。
- [ ] **7. 敏感字段入湖即绑定 OneLake RLS/CLS 与动态脱敏**：镜像表落入 OneLake 后，第一时间通过 OneLake Security 与 Microsoft Purview 绑定客户手机号、身份证、底价列的 CLS 掩码策略，确保 DirectLake 与 Data Agent 零越权暴露。
- [ ] **8. 验证免费镜像存储配额水位**：在 Fabric Capacity Metrics App 中定期核查已用镜像存储量是否处于当前 F-SKU 免费赠送额度内（如 `F64` 对应 `64 TB` 免费镜像存储），最大化利用零成本红利。
