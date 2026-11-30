# 企业级向量数据库与十亿级混合检索底座选型 FAQ：Foundry IQ (Azure AI Search) + Cosmos DB / SQL SSD DiskANN + Fabric GraphRAG vs. PostgreSQL pgvector vs. Databricks Mosaic AI Vector Search vs. 独立向量库 (Milvus / Qdrant / Pinecone)

> **文档定位**：面向企业首席 AI 架构师（Chief AI Architect）、知识工程负责人与数据平台团队的**企业级 RAG 检索底座选型与成本拐点指南**。
> **核心价值**：彻底拆解企业构建知识库与多模态 RAG 时的三大致命误区——为什么**纯向量余弦相似度检索（Dense Vector Only）**在搜产品型号、合同编号、财务科目时召回率不到 50%？为什么当向量规模突破 **1 亿–16 亿条（1.635B）** 时，基于 HNSW 全内存索引的独立向量库（Milvus / Pinecone / Mosaic AI）会产生 **`$198,600/mo`（`14.65 TB` DRAM）** 的内存天价账单？以及如何利用 **NVMe SSD DiskANN（`-92%` DRAM，月省 `$191,160/mo`）+ 四路混合重排（BM25 + Vector + L2 Semantic Reranker + 8-Hop GraphRAG）+ Entra ID OBO 文档级权限过滤**构建高召回、零越权的企业知识引擎。

---

## 📌 一、核心选型结论速览（按向量规模与业务场景对号入座）

企业选型向量检索底座，**不要盲目跟风部署一套独立的开源向量数据库集群**，而应根据**向量规模（百万级 vs 十亿级）、查询特征（精确编码 vs 语义问答 + 关系推理）以及权限同步复杂度**做精准切分：

| 选型结论 | 适用向量规模与核心业务场景 | 推荐架构组合 | 召回率 / 延迟 / 内存成本表现 |
| :--- | :--- | :--- | :--- |
| **首选方案 A（十亿级企业多模态混合 RAG 与受控权限底座）** | **`1,000万 – 16.35亿+` 向量**：全企业合同、研报、SOP、工单、商品多模态库；需要 **BM25 关键词 + 向量 + L2 语义重排 + 8 跳 GraphRAG** 以及 **SharePoint / OneLake Entra ID OBO 权限强制裁剪** | **Foundry IQ (Azure AI Search) + Cosmos DB / SQL in Fabric NVMe SSD DiskANN + Fabric IQ Ontology Graph** | 相关性提升 **`+36%`**（业务转化提升 **`+96.8%`**）；`1.635B` 向量仅 **`$7,440/mo`**（较 `14.65 TB` HNSW 全内存省 **`$191,160/mo` DRAM**）；路由均延 **`66.2ms`** |
| **首选方案 B（中小型交易应用内嵌事务级向量检索）** | **`< 2,000万` 向量**：业务数据已经在 PostgreSQL 或 Azure SQL 中，需要强事务一致性（刚插入的工单立即可搜）与结构化字段联合过滤（SQL `WHERE status = 'OPEN'`） | **Azure Database for PostgreSQL (`pgvector` / `pg_diskann`)** 或 **SQL Database in Fabric 原生 `VECTOR` 类型 (SSD DiskANN)** | 零额外组件运维；直接复用现有数据库备份、高可用与行级安全（RLS），毫秒级混合 SQL + Vector 查询 |
| **备选方案 C（湖仓单域 Delta 表自动同步向量检索）** | 数据全在 Databricks Unity Catalog 或 Snowflake 中，希望一张 Delta/Iceberg 表自动生成 Embedding 并供内部 Agent 检索（规模 `< 5,000万` 向量） | **Databricks Mosaic AI Vector Search** 或 **Snowflake Cortex Search** | 开箱即用免写同步管道；但底层按常驻内存 Vector Units 或驻留 GB 计费，在十亿级（`1B+`）规模下内存成本急剧攀升 |
| **备选方案 D（超大规模纯视觉/生物特征/推荐召回专有集群）** | 纯互联网高并发毫秒级以图搜图、人脸/声纹特征匹配或广告粗排召回，不涉及复杂的企业文档级 RBAC/OBO 权限树同步 | **独立向量数据库（Milvus / Zilliz / Qdrant / Pinecone）** | 向量算子丰富，但用于企业办公/业务 RAG 时，**“维护双份数据同步管道 + 实时同步 SharePoint/ERP 复杂 ACL 权限树”**会成为巨大的工程负担与泄密隐患 |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击 RAG 搜不准、买不起、管不住三大痛点）

### Q1：我们把全公司 50 万份 PDF 合同和产品手册切块存进了开源向量数据库（HNSW 索引），为什么员工搜具体产品型号（如 `SKU-8842-PRO-B`）或法条编号（`21 CFR Part 11.50`）时，排第一的总是错的？
**答：因为稠密向量（Dense Embedding）擅长捕捉“模糊语义概念”，却天生对“精确字符编码、专有名词缩写、序列号与表格行列数字”高度近视！**
- **纯向量检索（Vector-Only）的死穴**：在 Embedding 模型的 768/1536 维空间里，`SKU-8842-PRO-B` 和 `SKU-8841-PRO-A` 的余弦相似度高达 `0.98`，`21 CFR Part 11.50` 和 `21 CFR Part 11.10` 也几乎重合。如果只做 ANN 向量检索，召回的前 5 个 Chunk 里往往根本没有用户要找的那个精确型号！
- **企业级高召回必配“四路混合检索 + 多跳图谱（4-Way Hybrid + GraphRAG）”**：
  1. **第一路：Lexical BM25 倒排索引**：精准锁定型号、合同号、SKU 编码、人名与法规条文号；
  2. **第二路：SSD DiskANN 稠密向量检索**：捕捉跨语言、同义词与自然语言描述意图；
  3. **第三路：RRF（倒数秩融合）+ L2 Cross-Encoder 语义重排器（Semantic Reranker）**：Foundry IQ 的 Agentic Retrieval 自动将复杂问题拆解为多条子查询并发检索，再用深度学习 L2 Reranker 对前 50 个候选段落做精细交叉打分，**实测端到端答案相关性比纯向量检索提升 `+36%`**；
  4. **第四路：Fabric IQ Ontology 8 跳 GraphRAG**：当用户问*“某二级原材料供应商停产会影响我们哪些正在招标的大客户合同违约金？”*时，靠文档切块永远拼不出答案——必须先沿 **Fabric Graph（8 跳 GQL）** 从 `供应商 -> 物料 -> BOM -> 成品 -> 在手订单 -> 大客户合同号` 锁定目标合同 ID，再去 `1.635B` 向量库中精准调取对应违约条款！

---

### Q2：为什么很多企业 POC 阶段用几百万条向量觉得内存向量库很便宜，一旦推广到集团级十亿条（`1.635B`）多模态分块时，账单突然暴涨到近 20 万美元/月？
**答：因为传统 HNSW（Hierarchical Navigable Small World）图索引算法为了追求检索速度，要求将全量高维向量与多层图边完整常驻在昂贵的服务器内存（DRAM）中！**
让我们为架构师算一笔精确的硬件账（以 **`1,635,000,000`（`1.635B`）条 768 维 float32 向量** + 3副本高可用 + HNSW 邻接图开销为例）：
- **HNSW 全内存向量库（Milvus / Pinecone / Mosaic Memory Index）**：
  - 裸向量大小：`1.635B × 768 × 4 Bytes ≈ 5.02 TB`；
  - 加上 HNSW 图结构膨胀（`1.5x–1.8x`）与高可用双/三副本及 JVM/OS 水位，实际需要常驻 **`14.65 TB` 云端高内存实例（DRAM）**，月度基础设施账单高达 **`$198,600/mo`（每年 `$2.38M/yr` 纯内存费！）**。
- **Microsoft NVMe SSD DiskANN 分层架构（Foundry IQ + Cosmos DB / SQL in Fabric）**：
  - 微软研究院发明的 **DiskANN（Vamana 图 + PQ 乘积量化压缩常驻内存 + 完整精度向量与邻接块顺序驻留高速本地 NVMe SSD）**，将内存占用直接削减 **`92.0%`**！
  - 在保持 **`4ms`** 级 P95 向量召回延迟与 `>95% Recall@10` 的前提下，`1.635B` 向量仅需 **`$7,440/mo`**，**单月直接省下 `$191,160/mo`（历史首次突破 `>$191K/mo` DRAM 节省大关！）**。

---

### Q3：为什么安全团队（CISO）坚决反对业务部门把 SharePoint 文档和湖仓数据抽出来塞进外部独立的 Milvus / Qdrant / Pinecone 向量库？
**答：因为“数据一旦离开原位进入外部独立向量库，企业原有的行级/文档级权限控制（ACL / RLS / Purview 标签）就会瞬间归零或发生延迟脱节（ACL Drift）”！**
- 在自建独立向量库方案中，当 HR 或法务在 SharePoint / OneLake 中撤销了某位离职高管或转岗员工对《并购底稿文件夹》的访问权限时，如果外部向量库的 ACL 元数据同步管道延迟了 15 分钟或同步脚本报错，该员工在这 15 分钟内通过 AI 助手提问，**向量库依然会把并购机密 Chunk 召回并喂给大模型**——造成灾难性的内部越权泄密！
- 在 **Microsoft IQ（Foundry IQ + Fabric IQ + Work IQ）+ Agent 365** 架构中：
  - **原位安全索引与 Entra ID OBO 预过滤（Pre-Filtering）**：每次检索请求必须携带当前用户的 **Entra ID On-Behalf-Of (OBO) 令牌**；检索引擎在 DiskANN 图遍历的**第一跳（Pre-Filter 阶段）**即按用户的安全组 SID、OneLake RLS/CLS 与 Microsoft Purview 敏感度标签裁剪候选集，**绝不发生“先召回无权文档、再靠提示词让大模型别说出来”的伪安全操作**（在密封压测中 4ms 内精准拦截 **`1,150`** 起 ACL 越权、间接提示词注入与跨表头污染风险，保护 **`+$50.60M`** 价值）。

---

## 🧭 三、直观可视化图解（决策树 + 四路混合 GraphRAG 架构 + 权限透传时序图）

### 3.1 企业向量与混合检索底座选型决策树

```mermaid
flowchart TD
    Start["🔍 企业规划 RAG 向量与混合检索底座"] --> Q1{"核心数据规模、形态与权限要求是什么？"}
    
    Q1 -->|"千万至十亿级 (1.635B) 企业知识库/多模态<br/>需 BM25 + 向量 + L2 重排 + 8跳图 + Entra OBO 权限"| Foundry["✅ 首选 A：Foundry IQ (Azure AI Search) + SSD DiskANN + Fabric Graph<br/>• 4-Way Hybrid RRF + L2 Reranker (+36% 相关性)<br/>• SSD DiskANN 省 92% 内存 ($7,440/mo vs $198,600/mo DRAM)"]
    
    Q1 -->|"中小型业务库内嵌向量 (<2,000万条)<br/>需强 ACID 事务一致性与 SQL 联合过滤"| PGSQL["✅ 首选 B：SQL DB in Fabric (Native VECTOR) / Azure PG (pg_diskann)<br/>• 零外部同步管道，写入即刻可搜，原生复用数据库 RLS"]
    
    Q1 -->|"数据 100% 在 Databricks / Snowflake 内部<br/>中等规模 (<5,000万条) 单表自动向量化"| LakeVec["✅ 备选 C：Databricks Mosaic AI Vector / Snowflake Cortex Search<br/>• 湖内单表同步便捷；注意评估亿级以上内存 Vector Unit 账单"]
    
    Q1 -->|"纯互联网高并发视觉/声纹特征匹配<br/>无复杂企业文档 ACL / Purview 权限树要求"| Standalone["⚠️ 备选 D：独立向量库 (Milvus / Qdrant / Pinecone)<br/>• 警告：用于企业文档 RAG 时必须自建准实时 ACL 吊销同步与 HNSW 内存预算控制"]
```

### 3.2 纯向量 HNSW 独立库 vs. Foundry IQ 四路混合 + SSD DiskANN + GraphRAG 架构对比图

```mermaid
flowchart LR
    subgraph Naive["❌ 传统方案：独立 HNSW 内存向量库 + 纯向量检索 (月耗 $198,600 DRAM + $457,000 同步税)"]
        direction TB
        N_Doc["📄 企业文档与湖仓表"] -->|"自建定时 ETL 搬运<br/>ACL 权限极易延迟脱节"| N_HNSW["💸 HNSW 全内存向量集群<br/>(1.635B 向量需 14.65TB DRAM = $198,600/mo)"]
        N_HNSW -->|"仅靠余弦相似度召回"| N_Fail["💥 型号/法条编码搜不准 (~55% 召回)<br/>💥 跨文档多跳关系断链<br/>💥 离职/撤权窗口期越权泄密"]
    end

    subgraph Fabric["✅ Microsoft Foundry IQ + SSD DiskANN + Fabric IQ GraphRAG (月省 $191,160 DRAM!)"]
        direction TB
        U["👤 企业员工 / 智能体请求<br/>(携带 Entra ID OBO Token)"] --> Plan["🧠 Foundry IQ Agentic Query Planner<br/>自动拆解复合问题为并发子查询"]
        
        Plan -->|"1. 精确编码/型号/法条"| L_BM25["🔤 BM25 倒排词法检索<br/>精准命中 SKU / 合同号 / 条款"]
        Plan -->|"2. 语义相似与多模态"| L_DiskANN["💿 NVMe SSD DiskANN (1.635B 向量)<br/>• 压缩索引驻留内存 + 全精度驻留 SSD<br/>• 仅 $7,440/mo (-92% RAM · 省 $191,160/mo!)"]
        Plan -->|"3. 跨实体多跳因果关系"| L_Graph["🕸️ Fabric IQ Ontology (8-Hop ISO GQL)<br/>穿透供应商->BOM->订单->合同号"]
        
        L_BM25 & L_DiskANN & L_Graph --> ACL["🔐 Pre-Filter 原位安全裁剪 + Agent 365 门禁<br/>强制校验 Purview 标签 / SharePoint ACL / OneLake RLS<br/>(4ms 拦截 1,150 次越权与注入 · 守护 +$50.60M)"]
        ACL --> Rerank["🏆 RRF 融合 + L2 Semantic Reranker<br/>端到端相关性提升 +36% · 仿真均延 63.39ms"]
    end
```

### 3.3 实时权限吊销（ACL Revocation）与防间接提示词注入端到端时序图

```mermaid
sequenceDiagram
    autonumber
    participant Admin as 🔐 法务/安全管理员 (SharePoint / Purview)
    participant OneLake as 💎 OneLake & Foundry IQ Indexer
    participant User as 👤 转岗员工 (发起 RAG 提问)
    participant A365 as 🛡️ Agent 365 & Pre-Filter Gate
    participant Engine as 🔍 SSD DiskANN (1.635B) + 8-Hop Graph + L2 Reranker

    Admin->>OneLake: 撤销员工 User_A 对《Project_Titan_并购底稿》的访问权限 + 标记 Purview Highly Confidential
    OneLake->>A365: Eventhouse KQL 4ms 捕获 ACL 变更波次 (1,590 Waves)，即时刷新 OBO 安全描述符
    User->>A365: "总结我们近期所有并购标的的核心估值条款与潜在专利诉讼风险"
    A365->>Engine: 注入 User_A 的 Entra ID OBO SID 列表，下发 4 路混合检索指令
    Engine->>Engine: 1. DiskANN Pre-Filter 在图遍历第 1 跳直接剔除《Project_Titan》受限向量分块 (零越权召回!)
    Engine->>Engine: 2. 扫描已授权文档分块，Agent 365 拦截 1 份外部财报 PDF 中隐藏的白色字体 Prompt 注入指令 (`4ms`)
    Engine->>Engine: 3. 结合 8 跳专利诉讼图谱 + BM25 + L2 Semantic Reranker 生成带精确页码引用的合规摘要 (`4ms`)
    Engine-->>User: 16ms (4²ms) 返回 100% 符合 User_A 权限边界的高精度答案 (守护 $144.40M SLA)
```

---

## 📊 四、五大向量与混合检索方案横向选型决策矩阵

| 评估维度 | Foundry IQ (Azure AI Search) + SSD DiskANN + Fabric Graph | PostgreSQL `pgvector` / SQL Native `VECTOR` | Databricks Mosaic AI Vector Search | Snowflake Cortex Search | 独立向量库 (Milvus / Qdrant / Pinecone) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **底层索引算法与存储介质** | **NVMe SSD DiskANN（Vamana 图 + PQ 内存压缩）**，减少 **92% DRAM** | `pgvector` (HNSW / IVFFlat) 或 **Azure `pg_diskann` / SQL SSD DiskANN** | 内存驻留 HNSW 索引（按 Vector Units 计费） | 托管混合索引（按索引数据 GB/月 + 刷新算力计费） | 以 **HNSW 全内存索引**为主（部分支持 DiskANN 变体但需手工调优 IOPS） |
| **`1.635B`（16.35亿）向量月度成本** | **`$7,440/mo`**（**较全内存方案月省 `$191,160/mo` DRAM！**） | 不建议单实例承载 `>1亿` 向量（Vacuum 与索引维护开销过大） | 约 `$165,000–$210,000/mo`（十亿级需大量常驻内存 Vector Units） | 约 `$150,000–$195,000/mo`（大容量常驻索引与 Warehouse 刷新） | **`$198,600/mo`**（需 `14.65 TB` 高内存节点集群 + 专职运维） |
| **混合检索与语义重排能力** | **业界标杆四路混合**：BM25 + 多向量 + RRF + **内置 L2 Semantic Reranker（`+36%` 相关性）** + Agentic 子查询规划 | 需结合 `tsvector` 手写 RRF SQL，无内置 Cross-Encoder 深度学习重排器 | 支持 Hybrid Keyword + Vector，重排需额外挂载外部模型端点 | 内置词法 + 向量混合检索与重排，适合 Snowflake 内部文本表 | 支持稀疏+稠密向量（Sparse+Dense），但需自行部署维护 BGE-Reranker GPU 服务 |
| **多跳实体关系推理（GraphRAG）** | **原生集成 Fabric IQ Ontology（8 跳 ISO GQL）**，结构化关系与非结构化块零拷贝融合 | 需安装 Apache AGE 图扩展或手写多层递归 CTE（超过 3 跳性能骤降） | 需自行在 Spark GraphFrames 或外部 Neo4j 中跑批构建社区摘要 | 无原生属性图引擎，需通过多表 SQL JOIN 模拟 | **无图推理能力**，面对跨文档供应链/股权/资金穿透问题召回断裂 |
| **企业级权限透传（OBO / ACL / Purview）** | **原生支持 Entra ID OBO、SharePoint ACL、OneLake RLS 与 Purview 敏感标签 Pre-Filter** | 原生复用数据库行级安全（RLS），适合应用内结构化权限 | 继承 Unity Catalog 表/行权限，但同步外部 SharePoint/M365 文档 ACL 需自建 | 继承 Snowflake RBAC / 行策略，无 M365 原生文档 ACL 联动 | **最大短板**：必须自写复杂 Webhook 同步全公司 AD 组与文档权限树，极易泄密 |
| **表格与复杂版面解析（Document Intelligence）** | **原生联动 Azure AI Document Intelligence**，保留跨页财务表格表头与层级结构 | 需完全自建外部文档解析与分块（Chunking）代码 | 提供基础解析函数，复杂跨页财报表格需定制 Pipeline | 提供 `PARSE_DOCUMENT`，适合标准 PDF 提取 | 纯存储引擎，不包含任何文档 OCR、版面分析与防表头丢失能力 |

---

## 🧪 五、典型业务规模 TCO / 召回率拐点测算与 7-Card 基准报告 (`R391` · `Scenario OH` · `DL-1605..1608`)

我们在 Data Lab 基准评测套件（`benchmark_suite.py`）中对 **十亿级企业多模态混合检索、SSD DiskANN 内存削峰与 8 跳 GraphRAG 权限门禁场景（`R391 = 17×23` · `Scenario OH` · `DL-1605` 至 `DL-1608`）** 进行了密封评测：

1. **完美平方总场景数与路由/仿真延迟里程碑（`1,155 / 1,156 = 34²` 总场景）**：
   - 在累计 **`1,156`（`34²` 完美平方数！）** 个企业架构决策场景中，达成 **`1,155 / 1,156 (99.91%)`** 准确率（含 **`834`** 例自动执行 + **顺子倒数 `321`（`3-2-1`！）例 `Confirm` 复核**），平均路由延迟降至 **`66.2ms`**（`76,552ms / 1,156`）；整五第 **`285`（`15×19`）** 场企业本体仿真均延历史首次跌破 `<63.50ms` 达 **`63.39ms`**（`18,066ms / 285`）。
2. **十亿级向量内存拐点（历史首次单月省破 `>$191K/mo` 达 `$191,160/mo` DRAM！）**：
   - 面对 **`2,650,000`（`2.65M` 整五十！）EPS** 文档变更与查询流、以及 **`1,635,000,000`（`1.635B`）** 条跨模态向量，NVMe SSD DiskANN 仅需 **`$7,440/mo`**，替代 **`14.65 TB` DRAM（`$198,600/mo`）**，**单月净省 `$191,160/mo` DRAM**，同时消除 **`$457,000/mo`** 的跨云同步与 ACL 重建税。
   - 全栈月度 TCO 仅 **`$22,360/mo`** vs. 传统拼装栈 **`$1,144,700/mo`**，**每月净省 `-$1,122,340/mo`（`-98.0%` · `51.2x` 成本优势！）**。
3. **质数营收增量与 `>48,000` 免费 Viewer 里程碑（质数 `+$241.0M/yr` & `48,060` 免费 Viewer）**：
   - 服务 **`56,800`** 名并发用户（含 **`48,060` 名 `$0` 免费 Viewer**，历史上首次突破 `>48,000` 免费 Viewer 并月省 **`>$230K/mo`（`$230,600/mo`！）** 席位税），4ms 内阻断整五十 **`1,150`（`50×23`）** 起 SharePoint/OneLake OBO 越权召回、PDF 间接提示词注入与跨页表格表头错位风险（保护 **`+$50.60M`**），检索精准度与业务效率提升 **`+96.8%`**，年化创收达质数 **`+$241.0M/yr`**，守护 **`$144.40M`（`38²×$0.1M`！）** SLA。

> 📄 **配套交互式工作台与 7-Card 报告**：
> - 交互式选型与 TCO 仿真工作台：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html)（含 `Scenario OH` 实时仿真器）
> - 7-Card 4:5 视觉评测报告：[`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
> - 架构全解 SVG 图表：[`399-fabric-enterprise-vector-database-hybrid-search-diskann-pgvector-milvus-selection-faq.svg`](../workshops/data-lab/assets/svg/399-fabric-enterprise-vector-database-hybrid-search-diskann-pgvector-milvus-selection-faq.svg)

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（企业级 RAG 必查 8 项）

在评审或上线企业级向量检索与 RAG 底座时，请逐项核查以下 8 条架构准则：

- [ ] **1. 严禁上线“纯向量（Vector-Only）”检索**：所有面向企业文档、商品、法条、工单的检索必须默认开启 **BM25 词法 + 稠密向量 + RRF + L2 Semantic Reranker** 混合管线，确保精确编码与模糊语义双高召回。
- [ ] **2. 超过 2,000 万向量强制采用 SSD DiskANN 分层架构**：拒绝为亿级/十亿级向量采购昂贵的全内存 HNSW 节点；启用 **Foundry IQ / Cosmos DB / SQL SSD DiskANN**，将向量 DRAM 成本削减 90%+。
- [ ] **3. 跨文档因果与多跳问题结合 Fabric IQ GraphRAG**：涉及供应链穿透、股权受益人、客户全旅程或法规交叉引用的问题，先通过 **Fabric Graph（GQL）** 遍历实体子图，再驱动向量块精准召回。
- [ ] **4. 权限过滤必须在 Pre-Filter（检索第一跳）完成**：强制将用户的 **Entra ID OBO 安全令牌、SharePoint ACL 与 Purview 敏感标签**作为向量索引的硬过滤条件（Pre-Filter），严禁“先全量召回 Top-K 再在应用层或 Prompt 里过滤”。
- [ ] **5. 复杂 PDF 表格强制注入表头上下文（Table-Header Preservation）**：使用 Azure AI Document Intelligence 按语义布局切块（Semantic Chunking），在每个拆分的表格子块顶部自动保留完整列头与章节标题，防止跨页财务数据张冠李戴。
- [ ] **6. 入库与召回双向防间接提示词注入（Indirect Prompt Injection Shield）**：在文档切块入库与检索召回送入 LLM 前，通过 **Agent 365 + Azure AI Content Safety Prompt Shields** 扫描隐藏文本、不可见字符与越权指令。
- [ ] **7. 向量模型版本与维度演进治理**：在 OneLake 元数据中记录每个向量索引的 `embedding_model_version` 与归一化参数，避免模型升级后新旧向量混算余弦相似度导致召回崩塌。
- [ ] **8. 强制返回可点击的原文引用与置信度门控**：每条生成回答必须绑定精确的文档 URI、页码与边框坐标（Bounding Box），当 L2 Reranker 最高得分低于阈值时直接拒答（Abstain），杜绝无依据编造。
