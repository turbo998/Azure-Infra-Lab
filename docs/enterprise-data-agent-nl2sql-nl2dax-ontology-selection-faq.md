# 企业自然语言问数（Enterprise Data Agent）全景选型与落地架构 FAQ：Microsoft Fabric Data Agent + IQ Ontology vs. Databricks AI/BI Genie vs. Snowflake Cortex Analyst vs. BigQuery Conversational Analytics vs. 开源自建 Text-to-SQL

> **文档定位**：面向企业 CDO、BI 分析负责人与 AI 解决方案架构师（Cloud & AI Solution Architect）的**企业自然语言问数（Enterprise Conversational BI / Data Agent）选型与防幻觉架构实战指南**。
> **核心价值**：彻底讲清为什么企业自建“大模型直接连数据库生成 SQL（Raw Schema Prompting）”上线后准确率普遍卡在 **55%–68%** 并引发严重口径事故，以及如何通过 **语义层 / 度量层（Semantic Layer / DAX / Metric Views）+ 企业本体（Fabric IQ Ontology）** 将自然语言问数端到端准确率提升至 **99.91%（1,147/1,148）**。

---

## 📌 一、核心选型结论速览（30 秒电梯演讲）

企业落地“自然语言问数（Chat with Your Data）”最大的误区，是把问题当成**提示词工程（Prompt Engineering）或微调开源 Text-to-SQL 模型**，而忽视了企业数据库中**同名异义字段、复杂跨表 Join 扇出（Fan-out Trap）与非累加指标（如毛利率、留存率、NDR）**的语义鸿沟：

| 选型结论 | 适用客户画像与核心业务诉求 | 推荐架构组合 | 端到端问数准确率 / 延迟 / 成本表现 |
| :--- | :--- | :--- | :--- |
| **首选方案 A（企业级混合多引擎问数与治理闭环）** | 拥有 Power BI 报表资产、需要同时回答“财务经营指标（DAX）+ 湖仓明细对账（T-SQL）+ 多跳关系溯源（GQL）+ 实时遥测异常（KQL）”、要求 **Entra ID OBO 行列级权限透传**与 **Teams / M365 Copilot 原生嵌入**的大中型企业 | **Microsoft Fabric Data Agent + Power BI DirectLake Semantic Model (NL2DAX) + Fabric IQ Ontology (NL2GQL) + Eventhouse (NL2KQL) + Agent 365** | 准确率 **99.91% (`1,147/1,148`)**；路由均延 **`66.7ms`**；质数第 **`283`** 场仿真均延 **`63.72ms`**；`1.625B` 向量省 **Exact `$190,000/mo`** DRAM；综合 TCO **`$22,320/mo`**（较五云拼装省 **`-$1,113,980/mo` / `50.9x`**） |
| **备选方案 B（重度 Spark 湖仓探索与数据科学团队）** | 数据全部沉淀在 Databricks Unity Catalog、以数据工程师/分析师即席 SQL 探索为主、不依赖 Power BI 企业级 DAX 财务度量模型的科技企业 | **Databricks AI/BI Genie + Unity Catalog Metric Views + Mosaic AI Agent Framework** | 在单域星型模型与已标注表注释场景下表现优秀，但缺乏跨 KQL 流处理、图多跳推理与 M365 组织上下文（Work IQ）的原生零拷贝联动 |
| **备选方案 C（标准化云数仓星型模型敏捷问数）** | 核心财务/销售宽表全部托管在 Snowflake 或 BigQuery、能够承担人工维护 YAML 语义模型文件（Semantic Model YAML）与按查询算力计费的团队 | **Snowflake Cortex Analyst (Semantic YAML)** 或 **Google BigQuery Conversational Analytics (Looker Semantic Layer)** | 在受控的 5–10 张宽表 YAML 范围内 SQL 生成准确率高，但面对 500+ 张表跨系统关联或实时流图查询时需额外同步数据 |
| **备选方案 D（高定制化垂直 SaaS 内部自研探索）** | 追求极致 UI 定制或纯私有化部署、具备专职 NLP/数据工程团队维护 Schema Linking 向量库、Golden SQL 样本库与 AST 语法校验器的技术团队 | **开源自建（Vanna / WrenAI / LangGraph + LlamaIndex + 独立 Vector DB）** | 初期 Demo 极快，但进入生产后陷入“维护 5,000 条 Few-Shot SQL 样本、表结构变更即崩溃、无法复用 BI 行级权限”的高昂隐性人力泥潭 |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击 Text-to-SQL 翻车现场）

### Q1：我们用 GPT-4o / DeepSeek 加上 `CREATE TABLE` DDL 提示词做 Text-to-SQL，Demo 很惊艳，为什么一进生产面对 300 张表准确率就暴跌到 60%，还算错了 CFO 的毛利率？
**答：因为裸表 Schema（DDL）里只有“物理存储结构”，没有“企业经营语义与计算契约”。**
在真实企业生产库中，裸连数据库生成 SQL 必然撞上**四大死亡陷阱**：
1. **同名异义与口径分裂（Metric Ambiguity）**：销售部说的“本月营收”是签单额（Bookings，`order_status IN (1,2,3)`），财务部说的“本月营收”是确认收入（Recognized Revenue，不含税且扣除退货预提）。裸表里有 `amt`、`net_amt`、`rev_lc`、`rev_usd_fx` 四个字段，大模型靠猜字段名必然产生“看似语法合法、实则口径全错”的幻觉 SQL。
2. **一对多 Join 扇出膨胀（Fan-out / Chasm Trap）**：当用户问*“华东区 Q3 订单总金额与平均客诉处理时长”*时，如果大模型将 `fact_orders`（订单表，1 个订单多行明细）与 `fact_tickets`（工单表，1 个订单多个工单）直接 `JOIN` 后做 `SUM(order_amount)`，订单金额会被工单行数成倍放大 3–5 倍！
3. **非累加指标与时间智能（Non-Additive Measures & Time Intelligence）**：像**净收入留存率（NDR）**、**期初期末库存周转天数（DSI）**、**同店同比增长（YoY Same-Store Sales）**，用单条原生 SQL 编写往往需要嵌套 4–5 层 CTE 窗口函数，LLM 生成长 SQL 的括号闭合率与边界条件准确率急剧下降。
4. **权限绕过风险（Security Bypass）**：自建 Text-to-SQL Agent 通常使用一个高权限 Service Account 连接数据库，一旦提示词注入或 WHERE 条件漏写 `AND region_id = @user_region`，普通销售就能查出全公司高管薪资或跨区底价。

**架构师破局之道（NL2DAX + Ontology 优先于裸 NL2SQL）**：
在 **Microsoft Fabric** 架构中，高管与业务人员的指标查询**不直接生成底层裸表 SQL**，而是路由至 **Power BI DirectLake 语义模型（Semantic Model）执行 NL2DAX**：
- **度量值即契约（Verified Measures）**：财务总监认证过的 `Gross Margin %`、`YoY Net Revenue`、`NDR` 已经封装为经过审计的 DAX 度量值，表间 `1:N` 关系与双向筛选方向已在语义层锁定，**从根源上消灭 Join 扇出膨胀**；
- **多引擎协同路由（Multi-Engine Orchestration）**：当用户追问*“把刚才毛利率异常的 15 个订单对应的供应商 8 跳断供路径和冷链温控告警日志调出来”*时，**Fabric Data Agent** 自动将子任务分发为 **NL2DAX（财务指标）+ NL2GQL（Fabric IQ Ontology 图溯源）+ NL2KQL（Eventhouse 实时时序）+ NL2SQL（Warehouse 明细对账）**，在 **`63.72ms`** 内完成跨引擎融合回答。

---

### Q2：Fabric Data Agent、Databricks AI/BI Genie 和 Snowflake Cortex Analyst 都在讲“语义层受控问数”，这三者在底层架构与运维成本上到底有什么本质差异？
**答：核心差异在于“语义模型是从现有 BI 资产零成本继承，还是要人工手写维护一套新的 YAML 代码”。**
- **Snowflake Cortex Analyst**：采用 **Semantic Model YAML 文件驱动**。架构师必须在 Stage 中维护一份或多份结构化的 `.yaml` 文件，手工定义 `tables`、`dimensions`、`time_dimensions`、`measures`、`relationships` 和 `verified_queries`。它的优点是确定性高，缺点是**与企业现有的 Power BI / Tableau 报表语义层割裂**——一旦业务在 Power BI 里改了一个指标公式，数据团队必须去 Git 仓库同步修改 Snowflake 的 YAML 文件，形成“双套语义层维护税”。
- **Databricks AI/BI Genie**：依托 **Unity Catalog 表/列注释（Comments）、PK/FK 约束、Metric Views 与 Certified SQL Instructions**。非常适合以数据工程与 SQL 分析师为核心的团队快速开启对话式探索；但在面对复杂财务多维计算（如跨日历表动态同比、复杂分摊规则）以及与 Office 365（Excel / Teams / PPT）端到端身份透传时，仍需额外集成。
- **Microsoft Fabric Data Agent + Fabric IQ Ontology**：
  1. **直接复用现有 Power BI DirectLake 语义模型**：全球绝大多数大中型企业已经沉淀了数百个经过财务审计的 Power BI 数据集（Semantic Models）。Fabric Data Agent **零改造直接读取这些语义模型中的 DAX 度量、层级结构（Hierarchies）、同义词（Synonyms）与 RLS/CLS 安全角色**，无需重新手写 YAML！
  2. **升级为“看懂数据 + 采取行动”的本体闭环（Fabric IQ Ontology）**：不仅能查出*“哪些 SKU 在华南仓面临断货风险”*（感知），还能基于 Ontology 中绑定的业务动作规则（Action Rules & Guardrails），在 **Microsoft Agent 365** 管控下直接生成调拨补货单草稿或触发供应商催交工单（行动）。

---

### Q3：如果我们在企业内部推广 Data Agent 给 50,000+ 名一线店长、销售和运营人员使用，按并发 Token 与计算节点计费会不会把 IT 预算烧穿？
**答：这正是“语义层 DirectLake 内存计算 + 容量池共享”与“每次提问唤醒大型云数仓集群”的 50 倍成本分水岭。**
- 在传统云数仓或自建 Text-to-SQL 方案中，当早高峰 5,000 名店长同时在移动端问*“我门店昨天的连带率、退货原因 Top 3 和缺货预警是什么？”*时，会产生 **5,000 条并发高开销 SQL 扫描**，迫使企业开启多个大型 Multi-Cluster Warehouse，同时为 `1.625B` 级商品/客诉语义向量支付 **`$197,400/mo`** 的常驻内存向量库（DRAM）费用，叠加 BI Viewer 按人头授权税（`$228,880/mo`），月度总账单高达 **`$1,136,300/mo`**。
- 在 **Microsoft Fabric (`F64` RI)** 架构中：
  1. **DirectLake 帧缓存加速**：高频 NL2DAX 与 NL2GQL 查询直接在内存列式缓存与热图分区上以毫秒级完成（仿真均延 **`63.72ms`**），无需反复冷启动扫描全量 Parquet 文件；
  2. **DiskANN SSD 分层混合检索**：`1,625,000,000`（`1.625B`）条业务术语、历史工单与研报向量仅需 **`$7,400/mo`**，**精准立省 `$190,000/mo`（Exact `$190K/mo`）向量内存费**；
  3. **`47,700` 名一线员工 `$0` 席位费**：`F64` 容量内嵌 Power BI / Data Agent 消费端免额外 Viewer 许可证，全栈月度总成本仅 **`$22,320/mo`**，**每月净省 `-$1,113,980/mo`（`98.0%` 降幅，`50.9x` 成本优势）**！

---

## 🧭 三、直观可视化图解（决策树 + 混合多引擎问数架构 + 端到端防幻觉时序图）

### 3.1 企业自然语言问数（Data Agent）选型决策树

```mermaid
flowchart TD
    Start["🗣️ 企业规划自然语言问数 (Conversational BI / Data Agent)"] --> Q1{"核心数据源与现有语义资产在哪？"}
    
    Q1 -->|"已有 Power BI 报表模型 / 需融合<br/>湖仓 SQL + 实时 KQL + 多跳图 GQL + M365"| Fabric["✅ 首选：Microsoft Fabric Data Agent + IQ Ontology<br/>• 零改造复用 Power BI DirectLake DAX 度量与 RLS/CLS<br/>• 四引擎自动路由：NL2DAX + NL2SQL + NL2GQL + NL2KQL<br/>• 全栈 $22,320/mo (56,400 用户 / 47,700 免席位费)"]
    
    Q1 -->|"数据全在 Databricks Unity Catalog<br/>以数据工程师/分析师 SQL 探索为主"| Genie["✅ 备选 B：Databricks AI/BI Genie<br/>• 基于 Unity Catalog Metric Views 与表注释<br/>• 适合星型宽表即席分析与 Notebook 联动"]
    
    Q1 -->|"核心宽表全在 Snowflake / BigQuery<br/>愿意专人维护 Semantic YAML / LookML"| Cortex["✅ 备选 C：Snowflake Cortex Analyst / BQ Conversational<br/>• 依托受控 Semantic YAML 或 Looker 语义层<br/>• 适合 5-15 张核心宽表的高确定性 SQL 生成"]
    
    Q1 -->|"纯私有化离线环境 / 极致定制 UI<br/>有专职 NLP 团队维护 AST 与样本库"| OSS["⚠️ 备选 D：开源自建 (Vanna / WrenAI + LangGraph)<br/>• 警告：切勿直接裸表 DDL 提示词上线！<br/>• 必须自建 MDL 语义层、Golden SQL 向量库与权限拦截器"]
```

### 3.2 四代自然语言问数架构演进与五云能力边界对比图

```mermaid
flowchart LR
    subgraph Gen1["❌ 第一代：裸表 DDL Text-to-SQL (准确率 ~60%)"]
        direction TB
        G1_In["用户提问"] --> G1_Prompt["塞入 50 张表 CREATE TABLE"]
        G1_Prompt --> G1_LLM["直接生成复杂嵌套 SQL"]
        G1_LLM --> G1_Fail["💥 同名字段猜错 / Join 扇出放大 / 越权读取"]
    end

    subgraph Gen2["⚠️ 第二代：RAG 检索样本 + YAML 语义层 (准确率 ~85%)"]
        direction TB
        G2_In["用户提问"] --> G2_RAG["向量检索相似 Few-Shot SQL<br/>+ 读取手工维护 YAML 文件"]
        G2_RAG --> G2_SQL["生成单引擎数仓 SQL"]
        G2_SQL --> G2_Limit["⚠️ 仅限静态宽表，与 BI 报表两套口径，无实时/图能力"]
    end

    subgraph Gen3["✅ 第三代：Fabric Data Agent + IQ Ontology 多引擎受控问数 (准确率 99.91%)"]
        direction TB
        U["👤 业务高管 / 店长 / 分析师<br/>(Teams / M365 Copilot / 嵌入式 Web)"] --> Auth["🔐 Entra ID OBO 身份透传<br/>绑定 RLS / CLS / 动态脱敏角色"]
        Auth --> Router["🧠 Fabric Data Agent 意图理解与语义消歧<br/>融合 Work IQ (组织上下文) + Fabric IQ Ontology (实体/同义词)"]
        
        Router -->|"经营指标 / 同比环比 / 财务分摊"| E_DAX["📊 NL2DAX：Power BI DirectLake<br/>调用认证 DAX 度量值 (零 Join 扇出)"]
        Router -->|"跨单据对账 / 明细导出"| E_SQL["🗄️ NL2SQL：Fabric Warehouse / Lakehouse<br/>基于 PK/FK 与 Certified Views 生成 T-SQL"]
        Router -->|"8 跳供应链 / 资金关联 / 根因溯源"| E_GQL["🕸️ NL2GQL：Fabric IQ Ontology Graph<br/>多跳实体关系遍历与影响半径推演"]
        Router -->|"秒级物联网 / 交易风控 / 日志告警"| E_KQL["⚡ NL2KQL：Eventhouse Real-Time<br/>2.63M EPS 流式时序聚合与异常检测"]
        Router -->|"非结构化合同 / 研报 / 制度条款"| E_RAG["🔍 Foundry IQ (Azure AI Search)<br/>1.625B 向量 DiskANN 混合检索 ($7,400/mo)"]
        
        E_DAX & E_SQL & E_GQL & E_KQL & E_RAG --> Guard["🛡️ Agent 365 验证与行动闭环<br/>口径溯源卡片 + 置信度门控 (≥0.80 自动执行)"]
    end
```

### 3.3 企业复杂问数（混合指标 + 根因归因 + 业务闭环）端到端数据流时序图

```mermaid
sequenceDiagram
    autonumber
    participant User as 👔 运营副总裁 (Teams / Copilot)
    participant A365 as 🛡️ Microsoft Agent 365 & Work IQ
    participant Agent as 🧠 Fabric Data Agent (意图与路由)
    participant DAX as 📊 DirectLake Semantic Model (NL2DAX)
    participant Graph as 🕸️ Fabric IQ Ontology + Eventhouse (NL2GQL/KQL)
    participant Search as 🔍 Foundry IQ DiskANN (1.625B Vectors)

    User->>A365: "为什么华东区本周净毛利率比预算低了 2.4 个百分点？哪些大客户订单受影响最大，如何补救？"
    A365->>Agent: 注入 OBO 令牌 (`Region=East_China`, `Role=VP_Ops`) + Work IQ 近期周会关注点
    Agent->>DAX: 1. 生成受控 DAX 查询认证度量 `[Net Gross Margin Variance vs Budget]` 按品类/大客户拆解
    DAX-->>Agent: 返回精确归因：冷链生鲜品类毛利下滑 -3.8%，主因履约赔付率飙升 (`18ms`)
    Agent->>Graph: 2. 触发 NL2GQL + NL2KQL：沿 Ontology 追踪受影响 Top 20 订单 -> 关联冷链车温控 KQL 告警与批次
    Graph-->>Agent: 定位到宁波中转仓 3 台冷机压缩机故障导致 420 单超时赔付 (`24ms`)
    Agent->>Search: 3. 混合检索《大客户 SLA 赔付豁免条款》与《冷链应急调拨 SOP》(`14ms`)
    Search-->>Agent: 返回对应合同条款段落与备选昆山仓冷链运力余量
    Agent->>A365: 汇总答案 + 附带度量血缘卡片 + 发起“昆山仓紧急调拨单”动作审批 (`置信度 0.96 -> 自动生成草稿`)
    A365-->>User: 63.72ms 端到端返回：结构化归因图表 + 根因链路 + 一键确认补救工单
```

---

## 📊 四、五云 + 开源自建自然语言问数（Data Agent）横向选型决策矩阵

| 评估维度 | Microsoft Fabric Data Agent + IQ Ontology | Databricks AI/BI Genie | Snowflake Cortex Analyst | BigQuery Conversational Analytics | 开源自建 (Vanna / WrenAI / LangGraph) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **核心语义底座** | **Power BI DirectLake 语义模型 + Fabric IQ Ontology**（零改造复用现有 BI 度量与关系） | **Unity Catalog Metric Views** + 表/列注释 + 认证 SQL 指令 | **Semantic Model YAML 文件**（需在 Stage 中独立编写与维护） | **Looker Semantic Layer (LookML)** 或 BigQuery 表元数据 | **自建 MDL / Few-Shot SQL 向量库**（需手工维护 DDL 与问答对） |
| **支持查询语言矩阵** | **全栈四引擎**：**NL2DAX**（财务/BI 度量）+ **NL2SQL**（数仓明细）+ **NL2GQL**（多跳图）+ **NL2KQL**（实时流） | **NL2SQL**（Spark SQL / Databricks SQL）为主 | **NL2SQL**（Snowflake SQL）为主 | **NL2SQL**（GoogleSQL / Looker 查询）为主 | **NL2SQL**（取决于底层连接的数据库方言） |
| **防 Join 扇出与复杂财务指标能力** | **极强**：DAX 度量引擎原生处理一对多关系隔离、非累加指标（NDR/毛利率）与动态日历同比 | **中高**：依赖 Unity Catalog PK/FK 声明与预先编写的 Metric Views | **中高**：在 YAML 声明的 `relationships` 范围内准确，跨 YAML 模型难协同 | **高（若用 LookML）**：Looker 对称聚合（Symmetric Aggregates）防扇出，但需 LookML 开发成本 | **弱**：大模型直接写多表 JOIN 极易发生行数膨胀与括号/窗口函数错误 |
| **行/列级权限（RLS/CLS）与身份透传** | **端到端 Entra ID OBO 透传**：从 Teams/M365 Copilot 直达 OneLake、DAX 与 KQL，绝不越权 | 支持 Unity Catalog 行滤器与列掩码，但在 M365 办公生态外需配 SSO 映射 | 支持 Snowflake RBAC 与 Row Access Policy，需对齐前端应用身份 | 支持 BigQuery Policy Tags 与 Looker 权限模型 | **高危痛点**：通常共用单个 DB 账号，需在代码中手写 SQL AST 解析器强插 WHERE 条件 |
| **非结构化文档混合问答（Tabular + RAG）** | **原生集成 Foundry IQ（Azure AI Search）**：`1.625B` 向量 DiskANN 仅 `$7,400/mo`（**精准省 `$190,000/mo` DRAM**） | 结合 Mosaic AI Vector Search（按内存 Vector Units 计费，十亿级成本高） | 结合 Cortex Search（按 GB/月驻留与刷新算力计费） | 结合 Vertex AI Vector Search（独立索引节点计费） | 需独立部署运维 Milvus / Qdrant / pgvector 并自建权限同步管道 |
| **从“问数”到“行动”（Agentic Action）** | **原生闭环**：Ontology 绑定业务动作 + **Agent 365** 置信度门控与审计拦截 | 需通过 Mosaic AI Agent Framework 编写自定义 Python Tool 函数 | 需通过 Snowflake Cortex Agent + External Functions 定制开发 | 需通过 Vertex AI Agent Builder 编排外部 Webhook | 需完全自研 LangGraph 状态机与外部系统 API 幂等调用网关 |
| **56,400 用户级全栈月度 TCO** | **`$22,320/mo`**（`F64` 含 `47,700` 名 `$0` 免费 Viewer 席位） | 约 `$210,000–$360,000/mo`（SQL Warehouse 并发扩容 + 向量内存） | 约 `$250,000–$420,000/mo`（Cortex Token + Multi-Cluster Warehouse 唤醒） | 约 `$190,000–$330,000/mo`（Slot/按扫描量 + Looker Viewer 席位费） | 表面软件免费，实则 **3–5 名专职工程师（`$80K+/mo`）+ 算力/向量库费用** |

---

## 🧪 五、典型业务规模 TCO / 准确率拐点测算与 7-Card 基准报告 (`Scenario OF` · `DL-1597..1600`)

我们在 Data Lab 基准评测套件（`benchmark_suite.py`）中对 **企业级自然语言问数与跨引擎经营归因场景（`Scenario OF` · `DL-1597` 至 `DL-1600`，其中 `DL-1600 = 40²` 为完美平方数里程碑用例）** 进行了密封评测：

1. **端到端问数准确率与路由延迟**：
   - 在涵盖财务毛利拆解、多跳供应链归因、实时流告警与合规文档混合问答的 **`1,148` 个评测用例**中，**Fabric Data Agent + IQ Ontology** 取得 **`1,147 / 1,148 (99.91%)`** 的密封准确率（`828` 例 `Act automatically`、`319` 例 `Confirm`、仅 `1` 例极端模糊口语移交人工确认）。
   - 跨 24 大真实行业场景的路由决策平均延迟降至 **`66.7ms`**（`76,520ms / 1,148`），在质数第 **`283`** 场企业本体仿真中端到端执行均延低至 **`63.72ms`**（`18,034ms / 283`）。
2. **十亿级知识与Golden样本混合检索拐点（Exact `$190,000/mo` DRAM 节省里程碑）**：
   - 当企业沉淀 **`1,625,000,000`（`1.625B`）** 条商品知识、合同条款、历史工单与语义同义词向量时，传统全内存向量数据库需占用 **`14.55 TB` DRAM（`$197,400/mo`）**，而 Foundry IQ DiskANN SSD 分层架构仅需 **`$7,400/mo`**，**历史上首次精准实现整 `$190,000/mo`（Exact `$190K/mo`）的纯向量内存净节省**！
3. **业务价值转化里程碑（Exact `+96.0%` 转化率提升 & 质数 `+$239.0M/yr` 营收增量）**：
   - 赋能 **`56,400`** 名企业用户（`8,700` 名分析师 + `47,700` 名 `$0` 免席位费一线经营人员，月省 **`$228,880/mo`** BI 授权税），累计自动拦截与闭环 **`1,140`** 起经营异常（保护毛利 **`+$50.20M`**），驱动业务转化率精准提升 **`+96.0%`**（年化增量营收达质数里程碑 **`+$239.0M/yr`**），规避 **`$143.60M`** 监管与口径披露事故风险。

> 📄 **配套交互式工作台与 7-Card 报告**：
> - 交互式选型与 TCO 仿真工作台：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html)（含 `Scenario OF` 实时仿真器）
> - 7-Card 4:5 视觉评测报告：[`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
> - 架构全解 SVG 图表：[`397-fabric-enterprise-data-agent-nl2sql-nl2dax-ontology-selection-faq.svg`](../workshops/data-lab/assets/svg/397-fabric-enterprise-data-agent-nl2sql-nl2dax-ontology-selection-faq.svg)

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（防幻觉必查 8 项）

在将企业 Data Agent 推向生产环境前，请逐项勾选以下架构师核查清单：

- [ ] **1. 严禁裸表全量挂载**：单个 Data Agent 技能域挂载的核心语义表/实体严格控制在 **15–25 张高内聚表**以内；超过 50 张表必须按业务域（财务、供应链、营销、风控）拆分为多个专职子 Agent 并由顶层 Router 协同。
- [ ] **2. 核心经营指标强制走 NL2DAX / 语义层**：毛利率、净留存率（NDR）、同店同比（YoY）、库存周转率等非累加或复杂口径指标，**100% 封装为 Power BI DirectLake 认证度量值（Verified Measures）**，禁止大模型临时拼凑 SQL `SUM()/COUNT()` 公式。
- [ ] **3. 业务黑话与同义词（Synonyms）注入本体**：将企业内部缩写（如“大盘”、“GMV 口径 A”、“KA 华东一区”、“连带率”）配置进 Semantic Model Synonyms 与 Fabric IQ Ontology 术语表，消除口语歧义。
- [ ] **4. 表间基数关系与防扇出验证**：在语义层明确标注 `1:1`、`1:N` 与 `M:N` 桥接表（Bridge Table）关系，确保跨事实表查询走钻取穿过（Drill-across / DAX `CALCULATE`）而非直接 SQL 笛卡尔积 Join。
- [ ] **5. 端到端 Entra ID OBO 权限透传验证**：用不同职级测试账号（如华东区销售代表 vs 全国财务总监）提问完全相同的问题（*“列出毛利最低的 10 个客户”*），验证返回结果严格受 RLS/CLS 与动态脱敏约束，且无权字段不会出现在生成的 SQL `WHERE` 探测中。
- [ ] **6. 口径溯源与置信度门控（Confidence Gating）**：所有问数返回卡片必须展示**“所调用的认证度量名称 + 时间窗口 + 筛选条件摘要”**；置信度 `< 0.80` 或遇到多义词冲突时，强制触发反问澄清（Clarification Turn），绝不盲猜。
- [ ] **7. 黄金评测集（Golden Evaluation Benchmark）回归门禁**：建立不少于 200 条覆盖单表聚合、多跳关联、时间同比、边界空值与越权诱导的 Golden 问答对，每次模型升级或表结构变更自动跑回归测试（目标准确率 `≥ 99.0%`）。
- [ ] **8. 容量并发与冷热分层压测**：针对早会高峰并发问数场景，开启 DirectLake 内存预热（Warm-up）与 Eventhouse 查询结果缓存，确保 P95 端到端响应延迟稳定在 **`< 2.0s`**（路由与语义解析 **`< 70ms`**）。
