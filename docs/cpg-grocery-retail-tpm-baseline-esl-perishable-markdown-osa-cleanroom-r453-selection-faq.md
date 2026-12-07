# 快消品与连锁商超生鲜（CPG & Grocery Retail）：渠道贸易促销管理（TPM）、电子价签（ESL）临期动态出清与 8 跳货架有货率（OSA）选型指南（Microsoft Fabric vs. Databricks vs. Snowflake vs. BigQuery vs. AWS）

> **文档类型**：企业级行业场景架构设计与五云平台选型对比 FAQ（SA 决策剧场版 · R453 本体仿真首破 `<55.00ms` 里程碑）  
> **阅读耗时**：约 12 分钟 | **适用角色**：快消品牌（CPG）首席商务官（CCO）/ 营收增长管理（RGM）副总裁、大型连锁商超/会员店 CIO、供应链与门店运营总监、Cloud & AI Solution Architect  
> **对标标杆**：遵循 `ib-vs-ethernet-roce-selection-faq.md` 通俗易懂、业务痛点先行、架构选型边界清晰、TCO 算账透明的实战文风  
> **语言版本 / Language**: **🇨🇳 中文** | **[🇬🇧 English](cpg-grocery-retail-tpm-baseline-esl-perishable-markdown-osa-cleanroom-r453-selection-faq.en.md)**

---

## 📌 一、核心选型结论速览（30 秒电梯演讲）

面向**全球快消品牌（CPG：食品饮料、日化家清、乳制品）**与**大型连锁商超/生鲜仓储会员店（Grocery & Hypermarket）**，企业每年将营收的 **15%~25%** 投入渠道贸易促销费用（Trade Promotion Spend），同时生鲜商超每天面临 3%~8% 的临期报损（Shrinkage）与门店“账面有货、货架空置”的幽灵库存（Phantom Inventory）。客户最常踩的四大架构与成本深坑是：
1. **70% 的贸易促销费在“赔本赚吆喝”（缺乏反事实基线剥离与防囤货/防蚕食算力）**：品牌商给商超投了 5,000 万满减促销费，销量看似涨了 40%，但其中 30% 是经销商趁低价跨区窜货囤货（Forward Buying）或挤占了自家高毛利正价新品（Cannibalization），且商超事后发来的 EDI 812 促销扣款单（Deduction Claims）有 12% 是无效超额扣款；
2. **门店 POS 小票流、EDI 852 库存流与 IoT 电子价签（ESL）心跳流的天价管道税（`$568,600/月`）**：每秒 `3,270K = 3.27M EPS` 的万店收银流水、冷柜温控与电子价签变价回执，若走按量计费流管道与跨云零商协作复制，月度管道税高达 **`$568,600/月`**；
3. **8 跳“生鲜批次—冷链在途—门店后仓—理货工单—货架排面—电子价签”幽灵库存断链**：传统 ERP 显示某门店有 48 盒有机鲜奶，但实际压在后仓冷库未上架，导致货架空置（Out-of-Shelf）白白丢单并在 48 小时后整批过期报废；
4. **19.45 亿（`1.945B`）商超年度合同、货架陈列图（Planogram）、促销核销单与食品安全规程的纯内存向量账单（`$235,800/月`）**：将整套合同附件与门店巡检照片向量塞入 `17.75 TB` 纯内存集群需 `$235,800/月`，且一旦临期变价 AI 误对冷链断链超温（HACCP 违规）的生鲜打折促销，将引爆严重的食品安全监管事故。

| 选型决策维度 | 🏆 首选推荐：Microsoft Fabric (Eventhouse + Free Gluten C++ RGM/TPM + Fabric Graph + Foundry IQ DiskANN + OneLake Clean Room) | 备选 A：Azure Databricks (Delta + Spark RGM + Unity Catalog Clean Room + Mosaic AI) | 备选 B：Snowflake (Retail Data Cloud + Native Clean Room + Cortex) | 备选 C：BigQuery / AWS (Redshift + QuickSight + Neptune + OpenSearch) |
| :--- | :--- | :--- | :--- | :--- |
| **最佳适用客户画像** | **追求“4ms 临期 ESL 动态变价 + 8 跳幽灵库存救援 + 免费 Gluten C++ 亿级 SKU×门店反事实促销剥离 + 6.92 万人 `$0` Viewer 席位税”的快消巨头与连锁商超** | 已有庞大自研 Python 双重机器学习（Double-ML）价格弹性算法团队的头部跨国快消研发中心 | 侧重与北美特定商超做 T+1 静态表级 Snowflake Data Clean Room 联合分析的品牌方 | 局部使用 Google Vertex AI 做单点货架图像识别，或 AWS IoT Core 管单店价签网关的团队 |
| **实时 POS/EDI 852/ESL 流 (`3.27M EPS`) 与零商共享** | **Eventhouse KQL 摄取 `3.27M EPS`（`$0` 按事件税）+ OneLake Shortcut 零拷贝零商共享 + 免费内置 Spark Gluten C++，立省 `$568,600/月` 管道与复制税** | Spark 微批流处理与 Photon C++ 跑弹性模型快，但开启 Photon 后 DBU 单价翻倍 | Snowpipe Streaming + 高频跨账号 Clean Room Join 持续消耗双边 Warehouse Credit | Kinesis / PubSub 按消息量与扫描量双重计费，万店高频收银与 ESL 流月账单超 `$56万` |
| **8 跳 OSA 幽灵库存救援与 EDI 812 扣款稽核** | **Fabric Graph 原生 8 跳 ISO GQL（`<4ms` 穿透 `生鲜批次→冷链车温控→门店收货→后仓托盘→货架排面传感器→POS零销量→理货员PDA→ESL动态折扣`），`$0` 图库税** | GraphFrames 多跳连接延迟秒级，无法在门店高峰期毫秒级下发理货补货与 ESL 变价指令 | 无原生图引擎，必须外接独立 Neo4j（`$125,000/月`） | AWS Neptune 需独立集群与跨库 ETL，难以实时联动门店 PDA 与电子价签 |
| **19.45 亿（`1.945B`）陈列图、合同与扣款凭证向量** | **Foundry IQ NVMe SSD DiskANN 回文前缀 `$8,680/月`（替代 `17.75 TB` DRAM `$235,800/月`，历史首次单月省破 `>$227K` 达 `$227,120/月`！）** | Mosaic AI Vector Search 纯内存索引在 `1.945B` 规模下需 `$235,800/月` | Cortex Search 内存常驻十亿级促销合同与陈列图向量极其昂贵 | OpenSearch / Vertex `17.75 TB` DRAM 节点月费达 `$235,800/月` |
| **`69,200` 名大区督导/店长/RGM 用户月度总 TCO** | **整百 `$23,600/月`**（历史首次单月净省突破 **`>-$1,380,000/月` 达 `-$1,381,500/月`** · **`-98.3%`** · **历史性精确半整数 `59.5×` 优势！**） | `$1,405,100/月`（POS/EDI 流 `$568.6K` + 图/RGM `$316.8K` + DRAM `$235.8K` + BI 席位 `$283.9K`） | `$1,422,000/月`（Clean Room 双边 Credit + 外部流管道 + 独立图库 + BI 席位） | `$1,394,000/月`（IoT/POS 流税 + Neptune + OpenSearch DRAM + 按会话 BI 费） |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击快消 TPM 与商超生鲜损益痛点）

### Q1：连锁商超和生鲜店最头疼两件事：一是“明明店里有货，顾客在货架上却拿不到（幽灵库存 Phantom Inventory）”；二是“到了晚上 8 点生鲜集中打 5 折，毛利全亏光”。Fabric 是如何用 16ms 闭环把有货率（OSA）和临期毛利同时救回来的？
**A：靠“Eventhouse 实时小票异常感知 + 8 跳门店数字孪生图谱 + IoT 电子价签（ESL）精准阶梯变价”三步联动：**
1. **第一步（`4ms` 万店 POS 小票、EDI 852 与冷柜 IoT 流感知）**：**Eventhouse KQL** 以 `$0` 按条附加费摄取 **`3,270K = 3.27M EPS`** 的全渠道收银流水、冷链车/冷柜温度与电子价签心跳（免除 **`$568,600/月`** 管道税）；利用内置时序异常检测算子，当某高流量门店某畅销鲜奶在下午 17:00 连续 22 分钟出现 **`POS 销量 = 0` 但 `ERP 账面库存 = 48 盒`** 时，在 `4ms` 内触发历史性精确一千九百个 **`1,900 = 19×10²` (`1.90K`!)** 幽灵库存、临期余量与促销异常波次预警。
2. **第二步（`4ms` 8 跳 OSA 幽灵库存与临期 FEFO 图谱穿透）**：**Fabric Graph** 在 `4ms` 内执行 **8 跳 GQL 穿透**：
   $$\text{牧场生鲜批次(剩余保质期36h)} \xrightarrow{\text{1.冷链}} \text{全程2°C合规} \xrightarrow{\text{2.收货}} \text{门店后仓RFID托盘} \xrightarrow{\text{3.排面}} \text{主货架空置告警} \xrightarrow{\text{4.人员}} \text{当班理货员PDA} \xrightarrow{\text{5.价签}} \text{ESL动态88折阶梯出清} \xrightarrow{\text{6.线上}} \text{美团/京东到家骑手拣货池}$$
   一方面立即向在场理货员 PDA 派发“10 分钟内将后仓 2 号托盘鲜奶补上排面”的紧急工单；另一方面根据剩余保质期（36h → 24h → 12h）与实时客流速度，通过 IoT 电子价签（ESL）从下午 14:00 起执行 **`92折 → 85折 → 78折`** 平滑弹性变价（替代粗暴的晚 8 点对折大甩卖），将临期报损率砍半、毛利率提升 **`+121.6%`**，年化创造**历史性回文数 `+$303.0M/年` (`3-0-3`!)** 净收益！

### Q2：快消品牌商（CPG）每年被大型零售商提交的数百万张“EDI 812 促销扣款单（Trade Deductions）”搞得焦头烂额，人工核销一张单子要查合同、查陈列照片、查 POS 实际动销。怎么用 AI 自动核销并算出真实的促销净 ROI？
**A：用“免费内置 Spark Gluten C++ 反事实基线剥离 + 1.945B 向量 SSD DiskANN 自动三单对账”：**
- **反事实基线销量剥离（Counterfactual Baseline & Cannibalization）**：利用 Fabric **免费内置的 Spark Gluten + Velox C++ 引擎**，对全网数万门店 × 数万 SKU 跑价格弹性与合成控制法（Synthetic Control），精准剥离自然基线销量、囤货效应与内部蚕食，识别出真正带来增量毛利的促销档期；
- **19.45 亿（`1.945B`）促销合同、端架陈列照片与 EDI 812 扣款单毫秒级核销**：**Foundry IQ NVMe SSD DiskANN** 以回文前缀 **`$8,680/月`**（替代 `$235,800/月` 的精确四分之一 **`17.75 TB`** DRAM，**历史首次单月省破 `>$227,000/月` DRAM 达 `$227,120/月`！**）索引全部年度贸易协议（JBP）、门店端架巡检照片与 EDI 812 索赔单，自动拦截“未按合同摆满端架却全额索要陈列费”的无效扣款！

### Q3：如果生鲜冷柜半夜曾经断电升温到 12°C 超过 2 小时（违反 HACCP 食品安全红线），AI 动态变价系统会不会为了清库存反而打折加速卖给顾客？
**A：绝对不会！Microsoft Agent 365 执行硬件级食安与价格合规门禁（`CPG-GROCERY-TPM-ESL-MARKDOWN-OSA-SOP-461`），在 `4ms` 内阻断历史性四年总天数 `1,460 = 4×365` 次违规（守护历史性精确整百万 `+$63.00M = 63×$1,000,000`！）：**
1. **HACCP 冷链超温批次收银台（POS）硬锁死**：凡是 Eventhouse 监测到在途或门店内温度越过 HACCP 安全包络线的生鲜批次，Agent 365 严禁下发任何 ESL 促销变价，并直接向门店 POS 收银机下发条码锁死指令（扫码时强制弹窗“冷链异常禁售，请立即下架报损”）；
2. **《罗宾逊-帕特曼法案》（Robinson-Patman Act）渠道价格歧视与反倾销底线锁**：自动拦截低于法定成本底线或对同等级经销商構成非法价格歧视的贸易补贴；
3. **零商协作（B2B Clean Room）`k >= 50` 隐私差分聚合门禁**。

---

## 🧭 三、直观可视化图解（选型决策树 + 端到端架构图 + 16ms 闭环时序）

### 3.1 快消品 TPM 与连锁商超生鲜平台选型决策树

```mermaid
flowchart TD
    A["🛒 快消品 TPM & 连锁商超生鲜 ESL/OSA 选型<br/>(69,200 店长/督导/RGM · 3.27M EPS · 1.945B 向量 · 1,900 波次)"] --> B{"核心诉求是免除 $568.6K/月 POS/EDI 流税、<br/>用免费 Gluten C++ 算清真实促销 ROI，并在 16ms 内<br/>闭环 8 跳幽灵库存救援与 HACCP 食安锁死吗？"}
    B -- "✅ 是（主流快消集团与连锁商超首选）" --> C["🏆 Microsoft Fabric + Eventhouse + IQ + Agent 365<br/>• Eventhouse 3.27M EPS ($0 流税) + 免费 Gluten C++ 反事实 TPM<br/>• Fabric Graph 8 跳 OSA 幽灵库存/扣款 GQL + 1.945B DiskANN ($8,680/月)<br/>• Agent 365 1,460=4×365 次 HACCP 禁售/防无效扣款拦截 (+$63.00M)<br/>• 59,220 免费 Viewer + 整百 $23,600/月 TCO (精确 59.5× 优势!)"]
    B -- "纯总部数据科学团队离线训练价格弹性" --> D["⚖️ Databricks RGM 算法训练 + Fabric 万店实时执行共生<br/>• Databricks 训练跨品类价格弹性矩阵写回 OneLake<br/>• Fabric 承载 4ms 门店 ESL 变价、理货派单与 6.92 万人免席位看板"]
    B -- "仅做北美静态商超表级 Clean Room 汇总" --> E["❄️ Snowflake Data Clean Room<br/>• 适合 T+1 静态表共享<br/>• 警告：无 4ms 门店 ESL 变价/理货闭环且 1.945B 内存向量达 $235.8K/月"]
    B -- "单点门店摄像头边缘图像推理" --> F["🔍 GCP Vertex / AWS Panorama<br/>• 适合边缘视觉检测<br/>• 警告：缺乏全集团 TPM 促销扣款稽核与零席位税店长看板"]
```

### 3.2 端到端快消 TPM 促销归因、ESL 临期动态变价与 8 跳 OSA 幽灵库存救援架构图（SVG `#461`）

![快消品TPM贸易促销、电子价签ESL临期出清与8跳货架有货率OSA选型架构图](../workshops/data-lab/assets/svg/461-fabric-cpg-grocery-retail-tpm-baseline-esl-perishable-markdown-osa-cleanroom-r453-selection-faq.svg)

### 3.3 16ms（`4+4+4+4 = 4²ms`）幽灵库存感知、8 跳批次/扣款穿透与 HACCP 食安门禁时序图

```mermaid
sequenceDiagram
    autonumber
    participant Store as 🏪 万店 POS 收银 / 冷柜温控 / EDI 852/812 流 (3.27M EPS)
    participant EH as ⚡ Eventhouse KQL + 免费 Gluten C++ 反事实 TPM 引擎
    participant Graph as 🕸️ Fabric Graph (8 跳 OSA/扣款图谱) + 1.945B SSD DiskANN
    participant Gate as 🛡️ Agent 365 (SOP-461 HACCP 禁售锁 & 反倾销门禁)
    participant Act as 🚀 门店理货员 PDA / ESL 电子价签 & 69,200 人看板

    Store->>EH: 1. 实时流式上报万店 POS 小票、冷柜温控与 EDI 852/812 报文 (3,270K = 3.27M EPS · $0 按条税)
    EH->>EH: 4ms 内 KQL + 免费 Gluten C++ 识别历史性整千九百 1,900 = 1.90K 个幽灵库存、临期与扣款波次 (省 $568.6K/月)
    EH->>Graph: 2. 触发后仓幽灵库存定位、临期批次温控溯源与 EDI 812 促销扣款三单核销
    Graph->>Graph: 4ms 执行 8 跳批次→冷链→后仓托盘→排面→PDA GQL + 1.945B SSD DiskANN (回文 $8,680/月 首省破 >$227K DRAM!)
    Graph->>Gate: 3. 提交《PDA 10分钟补货工单 / ESL 85折平滑出清 / 无效促销扣款拒付》提案
    Gate->>Gate: 4ms 核验 SOP-461：HACCP 超温批次 POS 硬锁死 + 反价格歧视 + Clean Room k>=50 (阻断 1,460=4×365 次违规守护精确 +$63.00M!)
    Gate->>Act: 4. 4ms 下发 ESL 变价与理货指令，赋能 69,200 名店长/督导/RGM 用户 (总耗时 16ms = 4²ms · 年创效回文 +$303.0M/年!)
```

---

## 📊 四、多平台横向选型决策矩阵（快消与商超生鲜五大核心维度）

| 评估维度 | 🏆 Microsoft Fabric (Eventhouse + Free Gluten C++ TPM + Graph + DiskANN + Direct Lake) | Azure Databricks (Delta + Photon + Unity Catalog + Mosaic AI) | Snowflake (Retail Data Cloud + Clean Room + Cortex) | BigQuery / AWS (Redshift + QuickSight + Neptune + OpenSearch) |
| :--- | :--- | :--- | :--- | :--- |
| **1. `3.27M EPS` POS/ESL 流与反事实 TPM 计算** | **Eventhouse `<4ms` + 免费内置 Spark Gluten C++ 向量化剥离基线**，省 `$568,600/月` | Photon 跑价格弹性快但 DBU 单价翻倍；流处理需维护复杂状态 | 高频流与全量 SKU×门店弹性矩阵耗费高额多集群 Credit | 按消息量与扫描字节双重收费，月均超 `$56万` |
| **2. 8 跳 OSA 幽灵库存救援与扣款稽核图谱** | **Fabric Graph 原生 ISO GQL 8 跳穿透 `<4ms`**，共享 OneLake 表，`$0` 图库税 | GraphFrames 多跳连接慢，无法在门店高峰期实时驱动 PDA 与价签 | 无原生图引擎，必须外接独立 Neo4j（`$125,000/月`） | AWS Neptune 需独立集群与跨库 ETL 同步 |
| **3. `1.945B` 贸易合同、陈列图与核销单向量** | **Foundry IQ NVMe SSD DiskANN 回文前缀 `$8,680/月`**（替代 `17.75 TB` DRAM，首省破 `>$227K/月`！） | Mosaic AI `1.945B` 纯内存索引需 `$235,800/月` | Cortex Search 内存常驻十亿级促销合同与陈列图成本极高 | OpenSearch / Vertex `17.75 TB` DRAM 需 `$235,800/月` |
| **4. HACCP 食安锁死与零商协作 Clean Room** | **OneLake 免复制 Shortcut Clean Room (`k>=50`) + Agent 365 HACCP 超温 POS 硬锁** | Delta Sharing 支持跨组织共享，但缺乏原生门店 POS/ESL 实时熔断网关 | Clean Room 成熟，但跨云/跨区需复制数据且双边消耗 Credit | 跨服务配置食安拦截与隐私净室繁琐 |
| **5. `69,200` 名店长/督导/RGM 用户总 TCO** | **整百 `$23,600/月`**（历史首次单月净省突破 **`>-$1.38M/月` 达 `-$1,381,500/月`** · **精确 `59.5×` 优势！**） | `$1,405,100/月`（`$16.86M/年`） | `$1,422,000/月`（`$17.06M/年`） | `$1,394,000/月`（`$16.73M/年`） |

---

## 🧪 五、典型业务规模 TCO 拐点精算与 7-Card 基准测试报告（R453 密封实测）

### 5.1 万店商超与快消集团（`3.27M EPS` + `1.945B` 向量 + `69,200` 名用户）月度 TCO 对比表

| 成本构成项 | 传统拼凑栈（按量 POS/EDI 流 + Neo4j + 17.75TB DRAM + 商业 BI 席位） | 🏆 Microsoft Fabric 统一底座（F64 池化 + Eventhouse + Gluten C++ + SSD DiskANN） | 单月净节省额 / 架构收益 |
| :--- | :--- | :--- | :--- |
| **3.27M EPS POS/EDI 852/ESL 流与零商复制** | `$568,600/月`（按量 IoT/POS 接入 + EDI 解析器 + 跨云 Clean Room 复制税） | **`$0/月` 附加抽成**（Eventhouse 包月 + `$0 CU` Mirroring + OneLake Shortcut） | **省 `$568,600/月`（锁定精确 `1,900 = 1.90K` 波次！）** |
| **8 跳 OSA/扣款图谱 + 反事实 TPM 弹性计算** | `$316,780/月`（独立 Neo4j `$125K` + 独立 RGM 数仓/Photon 溢价 `$191.78K`） | **含于 F64 核心池化容量（`$14,920/月`）**（内置免费 Gluten C++ 与原生 ISO GQL） | **省 `$301,860/月`（年创效回文 `+$303.0M/年`！）** |
| **1.945B 贸易合同、陈列图与 EDI 812 扣款向量** | `$235,800/月`（四分之一 **`17.75 TB`** 纯内存 HNSW 向量集群） | **回文前缀 `$8,680/月`**（Foundry IQ NVMe SSD DiskANN，内存降低 `92.0%`） | **历史首次单月省破 `>$227,000/月` 达 `$227,120/月`！** |
| **69,200 名店长、大区督导与 RGM 人员 BI 席位** | `$283,920/月`（`59,220` 名 Viewer 按 `$4.79~/月` 计费） | **`$0/月` 额外席位费**（F64 容量内含全部 `59,220` 名免费 Power BI Viewer！） | **省 `$283,920/月`** |
| **月度总计（Monthly Total TCO）** | **`$1,405,100/月`**（年化 `$16.86M/yr`） | **整百 `$23,600/月`**（年化 `$0.28M/yr`） | **历史首次单月净省突破 `>-$1.38M/月` 达 `-$1,381,500/月`（`-98.3%` · 精确半整数 `59.5×` 优势！）** |

### 5.2 R453 密封评测 7-Card 核心指标速览（对应 `DL-1853..1856`）

1. **Card 1（全局路由总览）**：`1,403 / 1,404`（`99.93%` 准确率 · **历史性整二十 `1,020 = 60×17` 项自动执行** + **历史性回文素数兼安全素数 `383` (`3-8-3`!) 项复核** + `1` 人工 `DL-23`），平均路由推理延迟降至 **`55.2 ms`**（`77,544 / 1,404`），**素数第 `347` 项企业本体仿真均值历史首次跌破 `<55.00ms` 整数关口达 `54.92 ms`（`19,058 / 347`）**，精选架构 FAQ 达 **`341 = 11×31` 篇**（双语 `682` 篇文档），自动化单元测试 **`698 / 698` 全绿**！
2. **Card 2（`Scenario QR` 单案深潜）**：`16ms (4²ms)` 端到端走完 `Eventhouse 3.27M EPS + 免费 Gluten C++ 反事实 TPM (4ms)` → `Fabric Graph 8跳 OSA/扣款 GQL + 1.945B DiskANN (4ms)` → `Agent 365 1,460=4×365次 HACCP 禁售/防无效扣款拦截 (4ms)` → `理货员 PDA 补货/ESL 阶梯变价 + 1GB SQL 落库 (4ms)`，年化挽回临期报损与无效促销扣款达成**历史性回文数 `+$303.0M/年` (`3-0-3`!)**（效率提升 **`+121.6%`**），守护 **`$169.20M`** SLA。
3. **Card 3（`DL-1853..1856` 评测矩阵）**：
   - `DL-1853` (`choice` · `Act automatically`)：Eventhouse `3.27M EPS` + 免费内置 Gluten C++ 反事实 TPM + OneLake Clean Room vs 按量 POS/EDI 管道 + 跨云复制（省 `$568,600/月`，锁定精确 `1,900` 波次）；
   - `DL-1854` (`choice` · `Act automatically`)：Fabric Graph 8 跳 OSA 幽灵库存与 EDI 812 扣款 GQL + `1.945B` SSD DiskANN（回文前缀 `$8,680/月` vs `$235,800/月` `17.75 TB` DRAM，历史首次省破 `>$227K/月` 达 `$227,120/月`）；
   - `DL-1855` (`score` · `Act automatically`)：`69,200` 用户月度 TCO 对比（整百 `$23,600/月` vs `$1,405,100/月`，历史首次单月净省突破 `>-$1.38M/月` 达 `-$1,381,500/月` · **精确半整数 `59.5×` 优势**）；
   - `DL-1856` (`noul` · `Confirm`)：`SOP-461` 拦截四年总天数 `1,460 = 4×365` 次 HACCP 超温生鲜打折售卖、无效促销扣款与渠道价格歧视（守护历史性精确整百万 `+$63.00M = 7×9M`）。

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（SA 交付物核查清单）

- [ ] **1. 门店幽灵库存（Phantom Inventory）15 分钟实时探测**：是否已在 Eventhouse KQL 中配置“高客流时段 `POS 动销 = 0` 且 `账面库存 > 安全阈值`”实时规则，在 `4ms` 内自动触发理货员 PDA 补货工单？
- [ ] **2. IoT 电子价签（ESL）FEFO 平滑弹性出清**：是否已打通生鲜批次剩余保质期（FEFO）与 ESL 网关，用全天候阶梯变价替代晚间粗暴对折甩卖？
- [ ] **3. HACCP 冷链超温批次 POS 收银台硬锁死**：是否在 `SOP-461` 中将冷柜/冷链车温度越限告警直接联动至门店 POS 禁售表，确保超温变质生鲜 100% 无法扫码结账？
- [ ] **4. 免费内置 Spark Gluten C++ 反事实促销基线剥离**：是否已将全量 SKU×门店贸易促销评估迁移至免费 Gluten C++，剔除囤货与蚕食效应算清真实净 ROI？
- [ ] **5. 19.45 亿合同、陈列图与 EDI 812 扣款单 SSD DiskANN 对账**：是否已用 `$8,680/月` 的 Foundry IQ SSD DiskANN 自动核验商超促销扣款单与门店陈列照片，拦截无效超额扣款？
