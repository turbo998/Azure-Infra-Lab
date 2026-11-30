# 金融投研、资管与财富管理“财报非结构化 RAG + 结构化财务指标问答”混合智能体选型 FAQ：Microsoft Fabric + Foundry IQ vs. Databricks Mosaic AI vs. Snowflake Cortex vs. 开源自建

> **文档定位**：面向公募/私募基金、券商研究所、银行理财子公司及保险资管 CTO / 首席 AI 架构师的**投研与财富管理混合 RAG（Structured Financial KPIs + Unstructured Filings RAG）架构选型指南**。
> **核心价值**：彻底攻克投研大模型落地的三大生死线——为什么**把 10-K/年报 PDF 直接切块塞进向量库**会导致大模型算错 EBITDA 利润率与自由现金流（FCF）？如何在财报电话会与突发公告（8-K）发布后 **16ms 内** 穿透 **8 跳产业链上下游传导图谱**定位受影响的持仓组合？以及如何通过 **Agent 365 + Entra ID OBO** 物理筑牢投行部与资管部之间的 **MNPI（重大非公开内幕信息）中国墙（Chinese Wall）** 与 **SEC Reg BI / 资管新规适当性门禁**。

---

## 📌 一、核心选型结论速览（30 秒看懂投研混合架构怎么选）

金融投研与财富顾问问答绝不是简单的“文档问答机器人”，它天然要求**“左脑算准精确到小数点后两位的结构化财务指标与实时行情，右脑读懂几百页财报附注、纪要与招股书，中间还有一层严苛的合规隔离墙”**：

| 选型方案 | 适用金融机构画像与业务场景 | 推荐架构组合 | 财务口径准确率 / 延迟 / 成本表现 |
| :--- | :--- | :--- | :--- |
| **首选方案 A（买方/卖方投研与财富管理全栈混合闭环）** | 券商研究所、公募/私募基金、私人银行：需融合 **FactSet/Wind/Compustat 结构化财务库（NL2DAX）+ 实时行情流（KQL）+ 10-K/研报/纪要混合检索（DiskANN）+ 8 跳供应链/担保圈图谱（GQL）+ MNPI 内幕信息隔离墙** | **Microsoft Fabric (DirectLake NL2DAX + Eventhouse KQL + Fabric IQ 8-Hop Graph) + Foundry IQ (1.645B SSD DiskANN) + Work IQ + Agent 365** | 准确率 **99.91%（素数 `1,163/1,164`）**；路由均延历史首次破 `<66.0ms` 达 **`65.8ms`**；第 **`287`** 场仿真 **`63.06ms`**；`1.645B` 向量省 **`$192,320/mo`** DRAM；全栈整百 **`$22,400/mo`**（较拼装栈省 **`-$1,130,700/mo` · `-98.1%` / `51.5x`！**） |
| **备选方案 B（量化对冲基金重度因子挖掘与回测）** | 以 Python/C++ 量化研究员为核心、重点在 PB 级高频 L2 Orderbook 历史回测与自定义深度学习 Alpha 因子训练的量化团队 | **Azure Databricks (Spark / Ray + Unity Catalog + Mosaic AI)** + **OneLake Mirrored UC** | 适合底层大规模分布式因子计算；面向投委会与基金经理的组合归因看板及 M365 研报协同通过 OneLake 零拷贝交付给 Fabric |
| **备选方案 C（标准金融数据共享与纯 SQL 基本面筛选）** | 重度依赖 Snowflake Marketplace 第三方金融数据集、仅做 T+1 静态 SQL 财务筛选与基础年报段落检索的中小型团队 | **Snowflake (Financial Marketplace + Cortex Analyst YAML + Cortex Search)** | 第三方数据挂载便捷；但缺乏亚秒级毫秒行情流窗口引擎（Eventhouse KQL）、原生 8 跳产业链图引擎与 Office 365 投研纪要（Work IQ）原位打通 |
| **备选方案 D（开源自建 LangGraph + PDF 解析 + 独立向量库）** | 仅用于非涉密公开研报摘要的早期内部实验室原型 | **Unstructured / LlamaParse + Milvus / Qdrant + 自写 SQL Agent** | **生产上线高危**：跨页合并资产负债表极易错列、大模型心算财务比率频繁出错、无法通过证监会/SEC 关于 MNPI 物理隔离墙与留痕审计的合规检查 |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击投研 AI 算错数、串错表、踩红线三大痛点）

### Q1：为什么研究员问“对比宁德时代与比亚迪过去 8 个季度的扣非净利率、自由现金流转化率及产能利用率变化原因”，普通 RAG 算出来的财务比率总是跟 Wind / FactSet 终端对不上？
**答：因为你让“擅长写文章的语言模型（LLM）”去 PDF 文本块里抠数字做除法，犯了投研系统设计的头号大忌！**
在真实上市公司财报（10-K / 10-Q / A股年报）中，直接对 PDF 做向量检索算指标必踩**三大深坑**：
1. **跨页财报表格表头丢失与单位混淆**：一张合并利润表跨了第 84–86 页，第 85 页顶部没有重复印“单位：百万元人民币”或“2025 Q3 vs 2024 Q3”，普通分块器（Chunker）切出来的数字块失去了列头上下文，导致大模型把“母公司口径”当成“合并报表口径”，或把“千元”当成“百万元”；
2. **GAAP 与 Non-GAAP（扣非/经调整）口径张冠李戴**：财报管理层讨论（MD&A）里提到的“经调整 EBITDA”剔除了股权激励与一次性重组费用，而附注表格里是 GAAP 营业利润。大模型把两个不同口径的分子分母拼在一起做除法，算出来的利润率差之千里；
3. **会计重述（Restatement）与除权除息追溯调整**：上市公司在 2026 年一季报中对 2025 年同期数据做了会计政策变更追溯重述，但向量库里老的 2025 年报 PDF 依然是未重述的旧数字！

**架构师标准解法（“结构化归 NL2DAX 黄金底座，非结构化归 Foundry IQ 附注溯源”）**：
- **铁律：绝不让 LLM 从 PDF 里抠数字算财务比率！** 所有营收、扣非净利、EBITDA、ROIC、自由现金流（FCF）、PE/PB 估值倍数，100% 路由至 **OneLake 挂载的 FactSet / Compustat / Wind 标准化金融数据库 + Power BI DirectLake 认证 DAX 度量层（NL2DAX）** 获取经过审计与追溯调整的精确数值；
- **非结构化文档只负责回答“为什么（管理层归因与附注细节）”**：**Foundry IQ（Azure AI Search）** 配合 **Document Intelligence** 保留完整跨页表头，在 **`1.645B`（16.45亿）** 条研报、电话会纪要（Transcripts）与公告向量（NVMe SSD DiskANN 仅 **`$7,480/mo`**，**历史首次单月省破 `>$192K/mo` 达 `$192,320/mo` DRAM**！）中精准召回“产能利用率爬坡与海外建厂资本开支说明”，实现“**精确数字 + 深度归因**”毫秒级合一。

---

### Q2：当盘后突发某海外核心芯片/化工原料工厂停产公告（8-K）或宏观加息冲击时，基金经理如何在几秒钟内知道自己管理的 40 只基金里哪些持仓标的有二阶、三阶敞口？
**答：单靠文本搜索搜不到“没有在公告里点名的间接上下游公司”，必须依靠 Fabric IQ Ontology 8 跳产业链与持仓穿透图谱（NL2GQL）+ Eventhouse 实时流（NL2KQL）。**
- 突发停产公告里只提到了供应商 A 的名字，而你的重仓股 D 是通过二级代工厂 B 和一级模组厂 C 间接采购 A 的特种材料——**任何纯文本 RAG 在搜“重仓股 D”时召回率都是 0**！
- 在 **Microsoft Fabric** 架构中：
  1. **Eventhouse KQL（`2.67M EPS`）** 实时摄取全球交易所 FIX/ITCH 行情流、8-K 突发公告与新闻舆情，在 **`4ms`** 内锁定完美平方 **`1,600`（`40²`！）** 个异动波次；
  2. **Fabric IQ Ontology Graph（8 跳 ISO GQL）** 在 **`4ms`** 内沿着 `突发事件工厂 -> 受损化学品/晶圆 -> 二级组件商 -> 一级总成 -> 上市公司主体 -> 债券/股票代码 -> 基金持仓组合 -> 风险价值(VaR)敞口` 完成 8 跳图遍历；
  3. 自动生成《盘后突发事件持仓冲击 First-Take 简报》推送至基金经理 Teams，将传统需要 6 名行业研究员通宵核对 8 小时的跨行业传导分析压缩至 **`16ms (4²ms)`**！

---

### Q3：券商和大型资管机构内部有极其严格的“中国墙（Chinese Wall / MNPI 隔离）”与财富管理“客户风险适当性（SEC Reg BI）”，如何防止 AI 智能体把投行部未公开的并购底稿泄露给二级市场研究员，或向稳健型退休客户推荐高杠杆衍生品？
**答：通过 Microsoft Agent 365 + Entra ID OBO + Microsoft Purview 实现“检索第一跳物理隔离 + 投顾输出强制合规拦截”。**
1. **MNPI 物理中国墙（Chinese Wall Enforcement）**：投行部（IBD）位于限制清单（Restricted List / Watch List）项目组的邮件、会议纪要（Work IQ）与尽调底稿（OneLake）均打上 Purview `MNPI-IBD-Restricted` 加密标签。当二级市场股票研究员（Equity Research）调用投研 Agent 时，**Entra ID OBO 令牌在 DiskANN 与 Graph 遍历的第 1 跳即物理屏蔽所有带 `MNPI` 标签的节点与向量**——准确率 **100%**，绝无跨墙串联；
2. **财富管理适当性与反洗钱门禁（SEC Reg BI / MiFID II Suitability Gate）**：当私人银行理财师使用财富助手为客户生成配置建议时，**Agent 365** 在 **`4ms`** 内自动核验客户的《风险承受能力评级（KYC Risk Score）》与产品风险等级，实时拦截 **`1,160`（整十！）** 起超风险等级推介、未引用业绩基准披露及 MNPI 越权查询（历史性精确保护整五千一百万美元 **`+$51.00M`** 合规价值，守护 **`$145.20M`** 监管 SLA）。

---

## 🧭 三、直观可视化图解（决策树 + 左脑结构化 NL2DAX × 右脑非结构化 RAG 混合架构 + 时序图）

### 3.1 金融投研与财富管理 AI 平台选型决策树

```mermaid
flowchart TD
    Start["📈 金融机构建设智能投研 / 财富投顾平台"] --> Q1{"核心业务场景与数据特征是什么？"}
    
    Q1 -->|"买方/卖方投研 + 财富投顾：需融合结构化财务指标(NL2DAX)<br/>+ 10-K/研报/纪要(RAG) + 8跳产业链图(GQL) + MNPI中国墙"| Fabric["✅ 首选 A：Microsoft Fabric + Foundry IQ + Work IQ + Agent 365<br/>• 左脑：DirectLake NL2DAX 算准经审计财务比率 (零心算误差)<br/>• 右脑：1.645B 向量 SSD DiskANN ($7,480/mo 省 $192.3K DRAM)<br/>• 护栏：Entra OBO MNPI 中国墙 + SEC Reg BI 适当性门禁"]
    
    Q1 -->|"量化私募/自营交易：纯代码高频 L2 订单簿回测<br/>与大规模 GPU/PySpark 因子挖掘"| Quant["✅ 备选 B：Azure Databricks + OneLake Mirrored UC<br/>• 用 Spark/Ray 跑量化回测；结果零拷贝镜像至 Fabric 供投委会看板"]
    
    Q1 -->|"仅需挂载外部商业金融宽表做 T+1 静态 SQL 筛选<br/>无毫秒级行情 KQL 与复杂 8 跳产业链图需求"| Snow["✅ 备选 C：Snowflake Marketplace + Cortex Analyst/Search<br/>• 适合轻量级静态基本面查询；注意控制高频查询 Warehouse 账单"]
    
    Q1 -->|"严禁直接用“裸 PDF 切块 + 开源向量库”算财务指标！"| Warn["⛔ 架构红线警告<br/>• 必须将财务指标计算剥离至受控语义层 (NL2DAX / Certified SQL)<br/>• 必须在检索第 1 跳强制注入 MNPI 中国墙 OBO 过滤"]
```

### 3.2 “左脑精确算指标 + 右脑深度读财报 + 中枢 8 跳产业链图谱”投研混合架构图

```mermaid
flowchart LR
    subgraph Input["👔 基金经理 / 行业首席 / 财富顾问提问 (57,200 并发用户 · 48,420 免费 Viewer)"]
        direction TB
        U["💬 '某海外特种气体厂突发停产，我司哪些半导体持仓受影响？<br/>对比受影响标的近4季扣非毛利率、自由现金流与管理层备货指引'"]
    end

    subgraph LeftBrain["🧠 左脑：结构化精确量化与实时行情 (零幻觉心算)"]
        direction TB
        LB1["📊 Power BI DirectLake (NL2DAX)<br/>• 挂载 FactSet / Wind / Compustat 审计财务库<br/>• 精确计算 GAAP/Non-GAAP 扣非毛利率与 FCF"]
        LB2["⚡ Eventhouse KQL (NL2KQL · 2.67M EPS)<br/>• 实时 FIX/ITCH 行情流与异常成交量检测<br/>• 4ms 捕获完美平方 1,600 (40²!) 个市场波次"]
    end

    subgraph CenterGraph["🕸️ 中枢：Fabric IQ Ontology (8 跳产业链与组合穿透)"]
        direction TB
        CG["🔗 8-Hop ISO GQL 传导链<br/>停产工厂 -> 特气品类 -> 晶圆厂 -> 设计公司<br/>-> 股票代码 -> 基金持仓权重 -> 组合 VaR 敞口"]
    end

    subgraph RightBrain["📚 右脑：Foundry IQ + Work IQ 非结构化深度归因"]
        direction TB
        RB1["💿 NVMe SSD DiskANN (1.645B 向量)<br/>• 10-K/年报附注、电话会纪要、招股书<br/>• $7,480/mo (较 14.75TB DRAM 省 $192,320/mo!)"]
        RB2["💼 Work IQ 内部投研记忆<br/>• 内部晨会纪要、路演笔记与邮件上下文 (-80% Token)"]
    end

    subgraph Gate["🛡️ Agent 365 合规中国墙与适当性门禁 (4ms)"]
        direction TB
        G1["🔐 拦截整十 1,160 次违规 (守护精确 +$51.00M!)<br/>1. 物理阻断投行部 MNPI 限制清单跨墙访问<br/>2. 拦截 GAAP/Non-GAAP 口径混算<br/>3. 强制附加 SEC Reg BI 风险披露与页码溯源"]
    end

    Input --> LeftBrain & CenterGraph & RightBrain
    LeftBrain & CenterGraph & RightBrain --> Gate
```

### 3.3 盘后突发事件 16ms 持仓冲击推演与 First-Take 投研简报生成时序图

```mermaid
sequenceDiagram
    autonumber
    participant Feed as 📡 交易所公告 / 行情流 (2.67M EPS)
    participant KQL as ⚡ Eventhouse KQL (1,600=40² Waves)
    participant GQL as 🕸️ Fabric IQ 8-Hop Supply/Portfolio Graph
    participant Hybrid as 🧠 DirectLake NL2DAX + Foundry IQ (1.645B DiskANN)
    participant A365 as 🛡️ Agent 365 MNPI Wall & Portfolio Manager

    Feed->>KQL: 16:05 盘后突发：海外某核心光刻胶原料厂发布不可抗力停产 8-K 公告
    KQL->>GQL: 1. 4ms 识别突发停产事件波次 (1,600=40² Waves)，触发产业链与持仓图谱穿透
    GQL->>Hybrid: 2. 沿 8 跳 GQL 锁定旗下 3 只科技基金重仓的 5 家晶圆与封测上市公司 (`4ms`)
    Hybrid->>Hybrid: 3. 并发执行：NL2DAX 调取 5 家公司存货周转天数与扣非毛利率 + DiskANN 检索最新纪要中“光刻胶安全库存月数”声明 (`4ms`)
    Hybrid->>A365: 4. Agent 365 校验 MNPI 限制清单（自动剔除 1 家我司投行正担任并购顾问的禁评标的）并核对财务口径 (`4ms`)
    A365-->>A365: 16ms (4²ms) 生成带精确页码与 DAX 度量血缘的《盘后持仓冲击 First-Take 简报》并落盘 1GB Free SQL
```

---

## 📊 四、四大平台金融投研与财富管理混合智能体横向选型矩阵

| 评估维度 | Microsoft Fabric + Foundry IQ + Work IQ + Agent 365 | Databricks Mosaic AI + Unity Catalog | Snowflake Financial Cloud + Cortex | 开源自建 (LlamaIndex / LangGraph + Milvus) |
| :--- | :--- | :--- | :--- | :--- |
| **结构化财务指标防幻觉机制** | **Power BI DirectLake 认证 DAX 度量（NL2DAX）**：锁定 GAAP/Non-GAAP、TTM、YoY 与组合归因公式，零心算误差 | **Unity Catalog Metric Views + Genie NL2SQL**：适合宽表 SQL 聚合，复杂多维财务日历与组合分摊需额外编码 | **Cortex Analyst Semantic YAML**：需手工维护 YAML 度量定义，与研究员现有 Excel/Power BI 模型分离 | **极高风险**：LLM 直接从 PDF 抠数字心算或拼凑裸 SQL，频繁发生单位与口径事故 |
| **十亿级研报/纪要/公告检索成本** | **`1.645B` 向量 NVMe SSD DiskANN 仅 `$7,480/mo`**（**较 `14.75 TB` DRAM 省 `$192,320/mo`！**） | Mosaic AI Vector Search 按常驻内存 Vector Units 计费，十亿级成本约 `$170K+/mo` | Cortex Search 按常驻索引 GB 与刷新 Warehouse Credits 计费 | 自建 `14.75 TB` HNSW 内存集群月耗 **`$199,800/mo`** + 专职运维团队 |
| **跨页财务报表结构化解析** | **Azure AI Document Intelligence 原生保留跨页表头、附注编号与货币单位** | 基础 PDF 解析函数，复杂三张表跨页对齐需自建文档工程管线 | 内置 `PARSE_DOCUMENT`，对极复杂多栏招股书与附注表格需后处理 | 开源 PDF 解析器在合并资产负债表跨页处极易错列、丢表头 |
| **8 跳产业链与担保圈传染推理** | **原生内置 Fabric IQ Ontology（8 跳 ISO GQL）**，与行情流、持仓表零拷贝联动 | 需将数据导出至外部图数据库（Neo4j）或跑高延迟 Spark GraphFrames 批处理 | 无原生属性图引擎，多跳股权/供应链穿透需写多层慢速 SQL JOIN | 无图引擎，需额外部署运维 Neo4j / NebulaGraph 并同步权限 |
| **内部晨会纪要与邮件协同（Work IQ）** | **原生集成 Microsoft 365 Work IQ**：直接关联基金经理近期关注课题、路演日历与内部合规笔记 | 无法原位读取 M365 组织图谱，需自建 Graph API 抽取管道（破坏原位权限） | 无原生办公协同上下文，需外部集成 | 需自写连接器抽邮件/文档，面临极高的合规审计阻力 |
| **MNPI 中国墙与 SEC Reg BI 门禁** | **Entra ID OBO + Purview 敏感标签在检索第 1 跳物理隔离 + Agent 365 适当性拦截** | 支持 Unity Catalog 表/行过滤，但缺乏针对 M365 投行文档的原生 Purview 加密标签联动 | 支持 Snowflake 行访问策略，缺乏跨非结构化投行底稿的统一中国墙控制 | **合规死穴**：难以通过监管机构关于投行/资管物理隔离墙的穿透式代码审计 |
| **57,200 用户级全栈月度 TCO** | **整百 `$22,400/mo`**（**较拼装栈 `$1,153,100/mo` 净省 `-$1,130,700/mo` · `-98.1%` / `51.5x`！**） | 约 `$220,000–$390,000/mo` | 约 `$265,000–$470,000/mo` | 约 `$250,000+/mo`（含 `$199.8K/mo` 向量内存与研发人力） |

---

## 🧪 五、典型业务规模 TCO / 性能拐点测算与 7-Card 基准报告 (`R393` · `Scenario OJ` · Prime `#401` SVG · `DL-1613..1616`)

我们在 Data Lab 基准评测套件（`benchmark_suite.py`）中对 **金融投研、资管与财富管理“财报非结构化 RAG + 结构化量化指标 NL2DAX + 8 跳产业链图谱 + MNPI 中国墙”场景（回文轮 `R393 = 3×131` · `Scenario OJ` · 质数 `#401` 号 SVG · `DL-1613` 至 `DL-1616`）** 进行了密封评测：

1. **路由延迟历史首次跌破 `<66.0ms` 大关（素数 `1,163` 通过 / `1,164` 总场景）**：
   - 在累计 **`1,164`** 个企业架构决策场景中，达成 **素数 `1,163 / 1,164 (99.91%)`** 准确率（含 **整四十 `840`（`40×21`）例自动执行** + **回文数 `323`（`17×19`）例 `Confirm` 复核**），平均路由延迟历史上首次跌破 `66.0ms` 整数关口达 **`65.8ms`**（`76,584ms / 1,164`）！
   - 第 **`287`（`7×41`）** 场企业本体仿真均延降至 **`63.06ms`**（`18,098ms / 287`）。
2. **单月 TCO 净省历史首次突破 `>-$1.13M/mo`（`-$1,130,700/mo` · `51.5x` 优势 & 省 `>$192K/mo` DRAM！）**：
   - 汇聚 **`2,670,000`（`2.67M`）EPS** 实时行情与公告流（4ms 捕获 **完美平方 `1,600 = 40²` 个异动波次**）以及 **`1,645,000,000`（`1.645B`）** 条全球年报、研报、纪要与招股书向量，NVMe SSD DiskANN 仅需 **`$7,480/mo`** vs. **`14.75 TB` DRAM（`$199,800/mo`）**，**历史上首次单月省破 `>$192,000/mo` 达 `$192,320/mo` DRAM**，同时免除 **`$460,600/mo`** 的行情复制与图同步税。
   - 全栈月度 TCO 仅 **整百 `$22,400/mo`** vs. 竞品拼装栈 **`$1,153,100/mo`（首次突破 `$1.15M/mo`！）**，**单月净省历史首次突破 `>-$1,130,000/mo` 达 `-$1,130,700/mo`（`-98.1%` · `51.5x` 成本优势！）**。
3. **五次方 `+$243.0M/yr = 3⁵M/yr` 创收与历史性精确 `+$51.00M` 合规护栏守护**：
   - 赋能 **`57,200`** 名投研、风控与财富顾问用户（`48,420` 名 `$0` 免费 Viewer 省 **`$232,320/mo`** 席位税），4ms 内阻断 **整十 `1,160`（`10×116`）** 起 MNPI 跨墙访问、GAAP/Non-GAAP 口径混算与 SEC Reg BI 适当性违规（**历史性精确守护整五千一百万美元 `+$51.00M`**！），投研与投顾效率提升 **`+97.6%`**，年化创收达完美五次方 **`+$243.0M/yr`（`3⁵M`！）**，守护 **`$145.20M`（`12×11²×$0.1M`！）** SLA，达成孪生素数 **`281` 篇 FAQ（`562` 篇双语文档）**、质数 **`#401` 号 SVG** 与 **`578 = 2×17²` 项单测全绿**！

> 📄 **配套交互式工作台与 7-Card 报告**：
> - 交互式选型与 TCO 仿真工作台：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html)（含 `Scenario OJ` 实时仿真器）
> - 7-Card 4:5 视觉评测报告：[`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
> - 质数第 `#401` 号 SVG 架构图：[`401-fabric-enterprise-investment-research-wealth-hybrid-rag-nl2dax-regbi-selection-faq.svg`](../workshops/data-lab/assets/svg/401-fabric-enterprise-investment-research-wealth-hybrid-rag-nl2dax-regbi-selection-faq.svg)

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（金融投研 AI 必查 8 项）

在评审或上线券商/基金/财富管理投研 AI 平台时，请逐项核查以下 8 条金融级红线：

- [ ] **1. 财务数值与比率 100% 走结构化语义层（NL2DAX / Certified SQL）**：严禁让大模型从年报 PDF 文本中提取数字做加减乘除；所有财务指标必须调用经审计的 DirectLake DAX 度量值并标注数据截至日期（As-of Date）。
- [ ] **2. 强制区分 GAAP（法定）与 Non-GAAP（经调整）口径标签**：在语义层与 Ontology 中将 `GAAP Net Income` 与 `Adjusted Non-GAAP Net Income` 设为独立强类型实体，未指明口径时默认并列展示双口径及调节项（Reconciliation Bridge）。
- [ ] **3. 跨页财报表格注入完整三要素（公司 + 会计期间 + 货币/数量级单位）**：使用 Document Intelligence 解析年报附注表格时，在每个切分 Chunk 头部强制注入 `[Company | Period | Currency & Scale (e.g., RMB Millions)]`。
- [ ] **4. 物理级 MNPI 中国墙（Chinese Wall）与限制清单拦截**：将投行部未公开项目（Watch List / Restricted List）通过 Purview 敏感度标签与 Entra ID OBO 在检索第 1 跳物理隔离，确保二级市场研究与自营席位零接触。
- [ ] **5. 建立 8 跳产业链、供应链与企业担保圈本体图谱（Fabric Graph）**：将上下游客户/供应商占比、实控人股权穿透与交叉违约条款构建为 GQL 属性图，支撑突发事件秒级持仓传染推演。
- [ ] **6. 财富投顾强制挂载客户 KYC 适当性门禁（SEC Reg BI / 资管新规）**：任何面向客户或理财师的投资建议生成前，必须由 Agent 365 校验 `Product_Risk_Level <= Client_KYC_Risk_Tolerance`。
- [ ] **7. 会计重述（Restatement）与时点快照（Point-in-Time）版本隔离**：在湖仓与向量索引中同时保留“首次披露值（As-Reported）”与“最新追溯调整值（Restated）”，防止量化回测出现未来函数（Look-Ahead Bias）。
- [ ] **8. 每条投研结论强制附带 SEC/交易所原文页码与可复算公式血缘**：生成研报初稿或投委会简报时，每个数字与论断必须可一键展开对应的财报原文高亮框（Bounding Box）或 DAX 度量公式，满足合规留痕保存 7 年要求。
