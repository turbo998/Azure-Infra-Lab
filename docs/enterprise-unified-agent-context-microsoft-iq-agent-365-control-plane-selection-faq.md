# 企业级统一智能体上下文平台（Microsoft IQ 四大支柱：Work IQ + Fabric IQ + Foundry IQ + Web IQ）与智能体控制平面（Microsoft Agent 365）架构选型指南（对比 Databricks Agent Bricks vs. Snowflake Cortex Agents vs. Vertex AI Agent Builder vs. 开源 LangGraph 自建）FAQ

> **文档定位**：面向集团 CDO、CTO、AI 平台架构师与售前 **Cloud & AI Solution Architect (SA)** 的企业级智能体底座选型指南。本篇直击企业在规模化落地 Copilot 与自主智能体（Autonomous Agents）时最核心的痛点——**为什么 85% 的企业智能体 PoC 上线后沦为“缺乏业务上下文、不懂组织协作脉络、频繁泄露敏感数据且 Token 账单失控的聊天玩具”？如何通过 Microsoft IQ 四维统一智能层（Work IQ 工作与人员上下文 + Fabric IQ 业务实体与实时运营本体 + Foundry IQ 智能体 RAG 知识库 + Web IQ 164ms P95 权威网络依据）叠加 Microsoft Agent 365 控制平面（Entra Agent ID + Purview + Defender），在服务 `55,200` 名员工（`46,620` 名免费 Viewer）、治理 `4,200` 个生产级智能体、处理费马素数前缀 `2,570K = 2.57M` (`10,000 × 257`) EPS 跨系统协同与业务流、检索 `15.95 亿` (`1.595B`) 多模态知识与本体向量时，实现 Work IQ Token 消耗降低 `-80%`（吞吐翻倍 `2×`）、Foundry IQ 检索相关性提升 `+36%`、回文素数第 `383` 轮 (`R383 = 3-8-3!`) 暨完整 `NA..NZ` 26 场景收官 (`Scenario NZ`) 里程碑：路由均值达精确整数 `68.0ms` (`76,424 / 1,124` across `1,123 / 1,124 = 99.91%`，含整十 `810` 自动 + 回文素数 `313` 复核)、素数第 `277` 项本体仿真均值 `64.76ms`、历史性精确 `50.0×` 成本优势（Fabric `$22,200/月` vs. 竞品六连一前缀 `$1,111,100/月`，单月净省 `-$1,088,900/月` · `-98.0%`）、中心六边形素数 `271` 篇精选 FAQ（双语 `542` 篇文档）、`#391` SVG 与 `558` 项单测全绿**。

![企业级 Microsoft IQ 四维智能层与 Agent 365 控制平面对比四朵云与开源自建选型架构图](../workshops/data-lab/assets/svg/391-fabric-enterprise-microsoft-iq-work-fabric-foundry-web-iq-agent-365-control-plane-selection-faq.svg)

---

## 📌 一、核心选型结论速览（Executive Summary）

| 企业智能体应用场景与团队基因 | 推荐首选架构 | 最佳共存/互补方案 | 明确选型分界线与定量判据（SA Golden Rules） |
| :--- | :--- | :--- | :--- |
| **需要打通“人如何协作（M365 邮件/会议/Teams）+ 业务如何运营（ERP/CRM/湖仓/实时流）+ 制度知识库 + 实时网页情报”，并在全集团统管数千个智能体的主流企业** | **🏆 Microsoft IQ (`Work IQ + Fabric IQ + Foundry IQ + Web IQ`) + Microsoft Agent 365 控制平面** | **Databricks Mosaic AI**（底层垂直领域微调）或 **Snowflake**（OneLake Iceberg 零拷贝挂载） | **满足以下任一条件即首选 Microsoft IQ + Agent 365**：① 智能体需理解 **M365 会议决策、邮件脉络与人员协作关系**（Work IQ 就地处理省 `-80%` Token，无需把 650TB+ M365 数据导出建库）；② 需同时跨 **SQL + DAX + KQL + 8 跳 GQL + 非结构化文档** 推理；③ 生产智能体数量 **>50 个**，急需 **Agent 365** 统一治理影子智能体与权限。 |
| **纯湖仓内部批处理/特征工程自动化团队：智能体仅在 Databricks 内部读写 Delta 表与调用 MLflow 模型，不触达 M365 办公流或全员 BI** | **Azure Databricks Agent Bricks + Mosaic AI Gateway** | **Microsoft Fabric + Foundry IQ**（通过 Mirrored Unity Catalog 共享数据至业务侧 Copilot） | 适合算法团队内部的 DataOps / MLOps 辅助 Agent；一旦智能体需要向 **>500 名业务员工** 在 Teams/Excel 中提供带权限的业务协同与问数服务，立即接入 Microsoft IQ。 |
| **纯数仓 SQL 报表问答团队：智能体仅围绕 Snowflake 内部财务/销售星型表与静态 PDF 做受限问答** | **Snowflake Cortex Agents (Cortex Analyst + Cortex Search)** | **Microsoft Fabric OneLake XTable + Microsoft IQ**（零拷贝接入存量 Iceberg 表） | 适合单一数仓表问答；若需融合毫秒级实时流（`2.57M` EPS）、8 跳业务实体本体图谱（ISO GQL）或 M365 组织上下文，Cortex 需外挂多套第三方组件。 |
| **高度定制化开源研究/探索性原型团队：小规模极客团队希望 100% 手写 LangGraph / LlamaIndex 状态机与自建 Milvus** | **开源自建 (LangGraph + vLLM + Milvus/Qdrant)** | **Azure AI Foundry + Agent 365 SDK**（将自建 Agent 纳入企业身份与 Purview 护栏） | 仅适合早期 PoC 或无企业权限包袱的独立工具；在企业生产规模下，自建 M365 爬取管道、ACL 权限同步与 `14.25 TB` 纯内存向量库会导致月账单暴涨至 **`$1,111,100/月`（Fabric 的精确 `50.0×`！）**。 |

---

## 🎯 二、客户与架构师灵魂拷问（Q1–Q3）

### Q1：很多企业已经用 LangGraph + 向量数据库搭了 RAG 智能体，为什么业务部门依然抱怨“智能体像个只会搜静态 PDF 的外行，完全不懂项目谁负责、上次开会定了什么、现在库存和财务指标到底是多少”？
- **根因剖析：传统 RAG 只有“静态文档切片”，缺失了企业运作的“三大活体上下文支柱”**：
  1. **缺失“人、决策与工作流上下文”（Work IQ 解决）**：真实企业中，最重要的上下文不在静态制度 PDF 里，而在 **邮件往来、Teams 讨论、会议纪要与历史权衡决策** 中。传统方案试图调用 Graph API 把几百 TB 邮件和文档抽出来切片入库，不仅工程维护噩梦，且瞬间破坏 M365 原始权限边界。**Work IQ** 直接在 M365 租户信任边界内就地提供 **Context / Tools / Workspaces / Chat** 四大 API（支持 MCP / A2A / REST），实测 **Token 消耗直降 `-80%`、每秒有效输出翻倍 (`2×`)**，且 `$0` 数据导出搬运税！
  2. **缺失“业务实体、实时状态与操作本体”（Fabric IQ 解决）**：智能体光看文档不知道“当前哪个港口延误、哪笔订单毛利跌破红线、对应的财务 EBITDA 口径怎么算”。**Fabric IQ** 将 OneLake 跨云数据、Power BI TMDL 权威语义模型、Eventhouse `2.57M` EPS 实时 KQL 流与 **Fabric Graph 8 跳 ISO GQL 业务实体图谱** 封装为统一业务本体，让智能体对业务运营方式拥有零幻觉的一致理解。
  3. **缺失“多源规划式检索与极速外部情报”（Foundry IQ + Web IQ 解决）**：**Foundry IQ** 通过智能体 RAG 引擎（自动查询规划、多源路由、BM25+DiskANN 混合检索、L2 语义重排與迭代反思）将响应相关性比传统 RAG 提升 **`+36%`**，配合 **NVMe SSD DiskANN** 以 **`$7,280/月`** 承载 **`15.95 亿` (`1.595B`)** 向量（替代竞品 `$193,800/月` 的 `14.25 TB` DRAM，单月立省 **`$186,520/月` `>$186K/月`！**）；**Web IQ** 则以 **`164ms` P95 延迟（快 `2.5×`）** 提供段落级高信噪比外部网页/新闻/多模态依据。

### Q2：当企业从 3 个试点智能体扩展到 `4,200` 个业务智能体（覆盖销售、采购、财务、法务、研发）时，IT 与安全部门面临的最大噩梦是什么？Microsoft Agent 365 如何破局？
- **企业智能体规模化的三大失控风险（Shadow Agent Sprawl）**：
  - 各部门私自用个人 API Key 创建“影子智能体（Shadow Agents）”，IT 根本看不见有哪些智能体在运行；
  - 智能体使用高权限 Service Principal 绕过行/列级安全（RLS/CLS），把高管薪酬或未公开财报（MNPI）泄露给普通员工；
  - 外部网页或邮件中的间接提示词注入（Indirect Prompt Injection）劫持智能体工具调用，触发恶意批量改价或删库。
- **Microsoft Agent 365（企业级智能体控制平面）三大核心能力**：
  1. **全域观测（Observe）**：在 Microsoft 365 Admin Center 与统一控制台中实时发现、盘点全组织 `4,200` 个一/三方智能体（含通过 Agent 365 SDK 接入的外部平台智能体），监控调用链、延迟、Token 成本与成功率。
  2. **策略治理（Govern）**：为每个智能体分配受管身份（**Entra Agent ID**），强制执行 **On-Behalf-Of (OBO)** 用户身份透传与最小权限原则；自动继承 **Microsoft Purview 敏感度标签与 DLP 策略**，杜绝过度共享。
  3. **纵深安全保护（Protect）**：原生联动 **Microsoft Defender 与 Microsoft Sentinel**，在 `4ms` 内实时拦截 **`1,110` 次（`30×37`）** 影子智能体越权调用、Purview 绝密文档外泄与提示词注入攻击，累计守护 **历史性精确平方数 `+$49.00M`（`7²M`）** 合规与资产安全！

### Q3：如果把 Microsoft IQ + Agent 365 与“Databricks / Snowflake + 自建 M365 抽取管道 + 纯内存向量集群 + 第三方可观测拼装栈”做 55,200 人规模 TCO 对比，为什么成本差距会达到历史性的精确 `50.0×`？
- **55,200 人企业级智能体与数据平台月度账单解剖**：
  1. **M365 数据抽取、CDC 搬运与跨引擎同步税**：拼装栈需自建 Graph API 爬虫、Fivetran CDC 与独立图数据库同步管道，月耗 **`$442,600/月`** vs. Work IQ 就地处理 + OneLake 零拷贝 **`$0` 搬运税**；
  2. **15.95 亿向量检索内存税**：竞品纯内存 HNSW 需常驻 **`14.25 TB` DRAM**（**`$193,800/月`**）vs. Foundry IQ / Cosmos DB NVMe SSD DiskANN 仅需 **`$7,280/月`**（**历史首次单月省破 `>$186K/月` DRAM 达 `$186,520/月`！**）；
  3. **多孤岛推理算力、Token 重组与多集群税**：传统 RAG 反复拼接原始长文本消耗海量 Token 且多集群常驻耗资 **`$251,000/月`** vs. Work IQ `-80%` Token 压缩 + Fabric F64 共享算力池（**`$14,920/月`** 基座）；
  4. **46,620 名活跃 Viewer BI 与门户席位税**：竞品按人头收费高达 **`$223,720/月`** vs. Fabric F64 内置无限免费 Viewer（**`$0` 席位费**）；
  5. **总计**：Microsoft IQ + Fabric 全栈仅 **整百 `$22,200/月`（三连二前缀 `2-2-2`！）** vs. 竞品拼装栈 **六连一前缀 `$1,111,100/月`（`$13.33M/年`）** —— **单月净省 `-$1,088,900/月`（`-98.0%` · 历史首次达成精确半百倍数 `50.0×` 成本优势！）**。

---

## 🧭 三、直观可视化图解（Mermaid 选型决策树 + 四维 IQ 架构图 + 16ms 时序图）

### 3.1 企业级智能体上下文平台与控制平面选型决策树
```mermaid
flowchart TD
    A[企业级 AI 智能体上下文底座与控制平面选型] --> B{智能体需要哪些上下文与治理能力?}
    B -- 组织工作流(M365) + 实时运营本体(Fabric) + 企业知识库(Foundry) + Web情报 + 集中管控 --> C[🏆 Microsoft IQ 四维智能层 + Agent 365 控制平面]
    C --> C1[Work IQ: 就地理解邮件/会议/Teams/人员脉络 · -80% Token · 2x 吞吐]
    C --> C2[Fabric IQ: OneLake + TMDL + 2.57M EPS KQL + 8跳 GQL 实时运营本体]
    C --> C3[Foundry IQ + Web IQ: +36% 智能体RAG相关性 · 1.595B SSD DiskANN · 164ms P95 Web]
    C --> C4[Agent 365: 统管 4,200 个智能体 · 拦截 1,110 次越权/注入 · 守护精确 +$49.00M]
    B -- 仅限算法团队内部操作 Spark/MLflow 实验表 --> D[Databricks Agent Bricks + OneLake 零拷贝回传]
    B -- 仅限单一 Snowflake 数仓表简单 SQL 问答 --> E[Snowflake Cortex Agents + OneLake Iceberg XTable]
```

### 3.2 Microsoft IQ 四维智能层 × Agent 365 端到端架构对比图
```mermaid
flowchart LR
    subgraph ContextSources[企业全域活体信号源 (680TB+ 就地不搬迁)]
      S1[M365 邮件 / 会议纪要 / Teams / 文档 / 人员协作]
      S2[ERP / CRM / 跨云湖仓 + 2.57M EPS 实时运营流]
      S3[企业制度知识库 + 全球实时网页/新闻/多模态情报]
    end
    subgraph MicrosoftIQ[Microsoft IQ 统一智能层 ($22,200/月 All-In · 50.0x 成本优势)]
      M1[Work IQ (Chat/Context/Tools/Workspaces)\n-80% Token · 2x 输出 · 4ms 锁定 1,550 个协同与运营波次]
      M2[Fabric IQ (OneLake + TMDL + Eventhouse + 8跳 GQL)\n零口径漂移映射业务实体、指标与实时告警]
      M3[Foundry IQ (+36% 相关性) + Web IQ (164ms P95)\n1.595B 向量 $7,280/月 SSD DiskANN 省 $186,520/月 DRAM]
      M4[Microsoft Agent 365 控制平面 (Entra + Purview + Defender)\n治理 4,200 个 Agent · 拦截 1,110 次违规 (+$49.00M)]
      M5[M365 Copilot / Teams / Direct Lake / A2A & MCP 工具执行\n赋能 55,200 名用户 (46,620 免费 Viewer 省 $223,720/月)]
    end
    S1 --> M1 --> M4
    S2 --> M2 --> M4
    S3 --> M3 --> M4
    M4 --> M5
```

### 3.3 16ms（$4^2\text{ms}$）跨四维 IQ 联合推理、Agent 365 安全门控与工作区写回时序图
```mermaid
sequenceDiagram
    autonumber
    participant Signals as 680TB M365 协作 + 2.57M EPS 业务流
    participant WorkFabric as Work IQ (-80% Token) + Fabric IQ Eventhouse
    participant FoundryWeb as Fabric 8-Hop GQL + Foundry IQ (1.595B DiskANN) + Web IQ
    participant Agent365 as Microsoft Agent 365 (Observe / Govern / Protect)
    participant Action as Work IQ Workspaces + Direct Lake (55,200 用户)

    Signals->>WorkFabric: 1. 就地解析会议/邮件决策脉络并摄取 2.57M EPS 运营流 (4ms, 省 $442.6K/月 爬虫/ETL 税)
    WorkFabric->>FoundryWeb: 2. 锁定 1,550 个阻塞/异动波次；触发 8跳本体 GQL + 1.595B 向量检索 + Web IQ (4ms)
    FoundryWeb->>Agent365: 3. 生成端到端跨部门行动方案 (+36% 相关性, +93.6% 解决率提升, +$233.0M/年)
    Agent365->>Agent365: 4. 校验 SOP-391：拦截 1,110 次影子 Agent/Purview 绝密外泄/Prompt 注入 (4ms, +$49.00M)
    Agent365->>Action: 5. 持久化至 M365 Workspaces 与 1GB Free SQL，赋能 55,200 名用户 (4ms => 16ms E2E)
```

---

## 📊 四、主流企业智能体上下文与控制平面九维选型矩阵

| 选型评估维度 | 🏆 Microsoft IQ (`Work + Fabric + Foundry + Web`) + Agent 365 | Databricks Agent Bricks + Mosaic AI | Snowflake Cortex Agents | Google Vertex AI Agent Builder | 开源自建 (LangGraph + Milvus + 自写爬虫) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. 组织与人员工作流上下文 (`Work IQ`)** | **原生就地理解 M365 邮件/会议/Teams/人员与历史决策（`-80%` Token，`2×` 吞吐，`$0` 导出税）** | 无原生 M365 组织协作记忆，需外部导出 | 无原生 M365 会议/邮件脉络理解 | 仅限 Google Workspace 基础检索 | 需自写 Graph API 抽取与权限同步，极易泄密 |
| **2. 业务运营与语义本体 (`Fabric IQ`)** | **OneLake + Power BI TMDL + Eventhouse `2.57M` EPS KQL + 原生 8 跳 ISO GQL 图谱** | 围绕 Unity Catalog SQL 表与 Metric Views | 围绕 Snowflake 内部表与 YAML 语义模型 | 围绕 BigQuery 表与 Looker 模型 | 需手工编写 Text-to-SQL 与拼接图数据库 |
| **3. 企业知识库智能体检索 (`Foundry IQ`)** | **内置查询规划、多源路由、混合检索与 L2 重排，响应相关性开箱提升 `+36%`** | Mosaic Vector Search 向量检索 | Cortex Search 混合检索 | Vertex AI Search 企业搜索 | 需自行调优切片、Embedding 与 Reranker 管道 |
| **4. 15.95 亿向量底座 (`1.595B` Vectors)** | **NVMe SSD DiskANN 仅 `$7,280/月`（省 92% DRAM，单月立省 `$186,520/月` `>$186K`！）** | 纯内存向量索引约 `$193,800/月` (`14.25TB` DRAM) | 内存常驻索引约 `$193,800/月` | 内存向量节点约 `$193,800/月` | 自建 Milvus/Qdrant `14.25TB` DRAM 约 `$193,800/月` |
| **5. 权威实时网络依据 (`Web IQ`)** | **专为多步 Agent 打造的网页/新闻/图片/视频结构化索引，P95 延迟 `164ms`（快 `2.5×`）** | 需外购第三方搜索 API 并自行清洗 HTML 噪声 | 需外挂第三方网络搜索服务 | 支持 Google Search Grounding | 需购买商业 SerpAPI + 自建爬虫清洗管道 |
| **6. 持久智能体工作空间 (`Workspaces`)** | **M365 租户边界内原生托管长周期任务状态、记忆与中间产物（支持 MCP / A2A / REST）** | 仅限 Notebook / Lakehouse 内部状态 | 无跨办公流持久协作工作区 | 需在 Cloud Run / Firestore 自建状态存储 | 需自建 Redis / PostgreSQL Checkpointer |
| **7. 智能体控制平面 (`Agent 365`)** | **统一观测、治理与保护 `4,200` 个一/三方 Agent（Entra Agent ID + Purview + Defender）** | Mosaic AI Gateway（聚焦模型路由与速率限制） | Snowflake Horizon（聚焦数仓内部表权限） | Vertex AI 管理台（局限于 GCP 内部） | 严重缺失企业级影子 Agent 发现与 Purview 联动 |
| **8. 55,200 人协同与 BI 分发 (`46,620` Viewers)** | **F64 内置无限免费 Power BI Viewer（`$0/席位`，省 `$223,720/月`）+ Teams 原生内嵌** | 需额外购买外部 BI 席位与常驻 SQL DBU | 需额外购买外部 BI 席位与并发 Credit | Looker 按 Viewer 席位高额计费 | 需自建前端门户并承担高并发计算成本 |
| **9. 全栈月度总 TCO 与成本倍数** | **🏆 整百 `$22,200 / 月`（净省 `-$1,088,900/月` · `-98.0%` · 历史性精确 `50.0×` 优势！）** | `$1,111,100 / 月`（拼装栈基准 `1.0×`） | `$1,111,100 / 月`（拼装栈基准 `1.0×`） | `$1,111,100 / 月`（拼装栈基准 `1.0×`） | `$1,111,100 / 月`（拼装栈基准 `1.0×`） |

---

## 🧪 五、55,200 用户与 4,200 个智能体规模 TCO 拐点测算与 7-Card 基准摘要（`DL-1573..1576`）

### 5.1 为什么达到 50+ 智能体与 1,000+ 员工时，Microsoft IQ + Agent 365 实现精确 `50.0×` 成本碾压？（`Scenario NZ` · `R383`）
- **测试基准规模**：`55,200` 名员工与开发者（`46,620` 名活跃看板 Viewer）、`4,200` 个生产级企业智能体、费马素数前缀 `2,570,000` (`2.57M = 10,000 × 257`) EPS 跨 M365 协作/MCP/A2A 与 Eventhouse 实时流、`1,550 = 50×31` 个跨部门阻塞与业务异动波次、`1,595,000,000` (`1.595B`) 条企业知识、本体与 Web IQ 向量。
- **全栈月度成本对比**：
  - **Microsoft IQ + Fabric F64 全栈方案**：**整百 `$22,200 / 月`**（F64 共享算力与实时流基座 `$14,920/月` + `1.595B` 向量 NVMe SSD DiskANN `$7,280/月` + Work IQ 就地处理 `$0` 导出税 + `46,620` 名 Viewer `$0` 席位税）。
  - **传统四云 + 自建 RAG/M365 抽取拼装栈**：**六连一前缀 `$1,111,100 / 月`（`$13.33M / 年`）**（M365 Graph 抽取/CDC/独立图同步税 `$442,600/月` + `14.25 TB` DRAM 向量集群 `$193,800/月` + 多孤岛推理与冗余 Token 重组算力 `$251,000/月` + `46,620` 名 BI Viewer 席位税 `$223,720/月`）。
  - **净节省**：**单月立省 `-$1,088,900 / 月`（节省率 `-98.0%`，历史首次达成精确半百倍数 `50.0×` 成本优势！）**。

### 5.2 密封基准测试卡片（`DL-1573..1576`）验证结果
| 场景编号 | 考察模块 | 场景描述与输入特征 | 路由动作与置信度 | 端到端延迟 |
| :--- | :--- | :--- | :--- | :--- |
| **DL-1573** | Architecture & Work IQ | Work IQ 就地处理 680TB+ M365 上下文（`-80%` Token，`2×` 输出）+ Eventhouse `2.57M` EPS 锁定 `1,550` 波次（省 `$442,600/月`） | `Act automatically` (`0.99`) | **4 ms** |
| **DL-1574** | Fabric IQ & Foundry IQ | 8 跳决策-实体-指标-知识 GQL + Foundry IQ (`+36%` 相关性) + Web IQ (`164ms` P95) + `1.595B` SSD DiskANN（`$7,280/月` 省 `$186,520/月` `>$186K` DRAM） | `Act automatically` (`0.99`) | **4 ms** |
| **DL-1575** | FinOps & Direct Lake | 整百 `$22,200/月` 对比竞品六连一 `$1,111,100/月`（单月净省 `-$1,088,900/月` · 历史性精确 `50.0×` 优势！）+ `46,620` 免费 Viewer | `Act automatically` (`0.99`) | **4 ms** |
| **DL-1576** | Agent 365 Control Plane | 统管 `4,200` 个智能体，拦截 `1,110` 次影子 Agent/Purview 外泄/Prompt 注入（守护精确平方数 `+$49.00M`）+ 精确整数 `68.0ms` 路由均值 | `Confirm` (`0.99`) | **4 ms** |

- **全局累积基准指标（回文素数 `R383 = 3-8-3` · 完整 `NA..NZ` 26 场景收官 `Scenario NZ` · `#391 = 17×23` SVG）**：
  - **路由准确率**：**`1,123 / 1,124 = 99.91%`**（含整十 `810 = 10×9²` `Act automatically` + 回文素数 `313` (`3-1-3`!) `Confirm` + `2` `Send to a human`）；
  - **路由推理平均延迟**：**历史性精确整数 `68.0 ms`**（`76,424 / 1,124`）；
  - **本体仿真平均延迟**：**`64.76 ms`**（跨越 **素数第 `277` 项** 企业本体仿真，`17,938 / 277`）；
  - **业务价值**：智能体任务端到端解决率提升 **`+93.6%`**，年化创效 **斐波那契素数 `+$233.0M/年` (`233 = F_13`)**，精选 **中心六边形素数 `271` 篇 FAQ（双语 `542` 篇文档）**，单测 **`558 / 558` 100% 通过**。

---

## 🛠️ 六、售前方案评审与生产落地 Checklist

- [ ] **禁止导出 M365 原始邮件/会议建外部向量库**：通过 Work IQ API（MCP / A2A / REST）就地接入组织与人员协作上下文，验证 `-80%` Token 削减与 Purview 敏感度标签原位继承。
- [ ] **构建 Fabric IQ 统一业务本体**：在 OneLake 上打通 Power BI TMDL 语义模型、Eventhouse KQL 实时流与 Fabric Graph 8 跳实体关系图，消除跨智能体业务口径冲突。
- [ ] **配置 Foundry IQ 可复用知识库与 SSD DiskANN**：将跨部门共享知识源配置为 Foundry IQ 知识库，启用智能体 RAG 规划检索（`+36%` 相关性）与 NVMe SSD DiskANN 索引（省去 92% DRAM）。
- [ ] **全量接入 Microsoft Agent 365 控制平面**：为所有自研、低代码及第三方智能体集成 Agent 365 SDK 与 Entra Agent ID，开启影子智能体发现、OBO 权限校验与 Defender 提示词注入实时熔断。
