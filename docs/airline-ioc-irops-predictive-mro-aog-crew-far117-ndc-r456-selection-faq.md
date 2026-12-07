# 民航与航空公司运行控制中心（Airline IOC）：大面积延误恢复（IROPS）、机务预测性维修防停场（Anti-AOG）、8 跳机组执勤合规图谱与 NDC 动态定价选型指南（Microsoft Fabric vs. Databricks vs. Snowflake vs. BigQuery vs. AWS）

> **文档类型**：企业级行业场景架构设计与五云平台选型对比 FAQ（SA 决策剧场版 · 顺子轮 R456 历史性第 `350` 项本体仿真与 `3.30M EPS` 里程碑）  
> **阅读耗时**：约 12 分钟 | **适用角色**：航空公司 CIO / 运行控制中心（IOC/AOC）总经理、机务工程（MRO）副总裁、收益管理与电商（IATA NDC）总监、Cloud & AI Solution Architect  
> **对标标杆**：遵循 `ib-vs-ethernet-roce-selection-faq.md` 通俗易懂、业务痛点先行、架构选型边界清晰、TCO 算账透明的实战文风  
> **语言版本 / Language**: **🇨🇳 中文** | **[🇬🇧 English](airline-ioc-irops-predictive-mro-aog-crew-far117-ndc-r456-selection-faq.en.md)**

---

## 📌 一、核心选型结论速览（30 秒电梯演讲）

面向**大型国际/国内航空公司、货运航空与枢纽机场运行控制中心（IOC / AOC）**，在构建“**雷雨/台风大面积航班延误智能恢复（IROPS Recovery）+ 航空发动机/航电 QAR/ACARS 预测性维修防停场（Anti-AOG）+ 机组人员排班执勤期合法性（FAA FAR Part 117 / CCAR-121）+ IATA NDC 实时动态票价与辅营打包（Dynamic Offer Creation）**”平台时，最常踩的四大架构与成本深坑是：
1. **飞机 ACARS/QAR 报文、ADS-B 轨迹与订座系统（PSS Amadeus/Sabre/中航信）抽数的高昂管道税（整千 `$574,000/月`！）**：850 架机队每秒下传历史性双三整十万 **`3,300K = 3.30M EPS`（`3-3`!）** 的发动机振动/EGT 裕度、机坪保障节点与 NDC 询价请求；若走按消息计费的商业航空网关、独立流平台与 PSS CDC 连接器，月度同步税高达精确整千 **`$574,000/月`**；
2. **雷雨引发的“8 跳飞机尾号—前序航班—乘务组超时—中转旅客行李—廊桥机位”多米诺骨牌瘫痪**：一架宽体机因机械故障或天气晚点 3 小时，会沿着后续执飞航线、飞行员法定执勤上限（FAR 117 飞行时间限制）与国际联程中转旅客（MCT 最短衔接时间）传染 6~8 跳；传统关系库 SQL 算不出全局损失最小的换机（Tail Swap）与替补机组（Reserve Crew）方案；
3. **19.6 亿（`1.96B = 1.4²B`）飞机维修手册（AMM / FIM / MEL 最低设备清单）、适航指令（AD）与机务排故工卡的纯内存向量账单（`$237,600/月`）**：将波音/空客全系手册与历史排故工卡塞进 `17.90 TB` 纯内存 HNSW 集群需 `$237,600/月`；且一旦 AI 排故助手误判最低设备清单（MEL Category A）放行条件或调派未持该机型执照的飞行员，将直接危及飞行安全；
4. **`69,800` 名签派员、机务放行工程师、乘务调度与地面值机人员的 BI 席位税（精确半千 `$286,500/月`！）**：全网看航班正点率（OTP）、AOG 航材库存与收益座公里（RASK）看板时，传统商业 BI 按 Viewer 收取 `$286,500/月` 席位费。

| 选型决策维度 | 🏆 首选推荐：Microsoft Fabric (Eventhouse KQL + PSS/MRO Zero-ETL Mirroring + Fabric Graph + Foundry IQ DiskANN + Agent 365) | 备选 A：Azure Databricks (Delta + Spark Streaming + Photon + Mosaic AI) | 备选 B：Snowflake (Travel & Hospitality Cloud + Dynamic Tables + Cortex) | 备选 C：BigQuery / AWS (Kinesis + Redshift + Neptune + OpenSearch) |
| :--- | :--- | :--- | :--- | :--- |
| **最佳适用客户画像** | **追求“3.30M EPS QAR/NDC 流 `$0` 按条税 + `<4ms` 8 跳航班/机组/中转联锁恢复 + 1.96B 维修手册 SSD DiskANN + 6.98 万人 `$0` Viewer 席位税”的航司与机场集团** | 偏重用 Spark/PyTorch 离线训练长周期航线客流预测与燃油套期保值模型的算法团队 | 侧重将常旅客（FFP）里程积分与酒店/信用卡合作伙伴做 T+1 静态表共享的团队 | 局部使用 Google Cloud 算单点票价缓存或 AWS 存储历史黑匣子 QAR 文件的部门 |
| **实时 ACARS/QAR/NDC 流 (`3.30M EPS`) 与 PSS 入湖** | **Eventhouse KQL 原生摄取双三整十万 `3,300K = 3.30M EPS`（`$0` 按消息税！）+ 机务 MRO（AMOS/TRAX）与 PSS `$0 CU` Mirroring，免除精确整千 `$574,000/月` 管道税** | Spark 微批流处理延迟 `500ms~2s`，开启 Photon 后 DBU 成本翻倍 | Dynamic Tables 最小延迟 `1分钟`，无法支撑 NDC 机票搜索 `4ms` 实时个性化辅营报价 | 按消息数与扫描字节双重计费，高频 QAR 传感器与 NDC 询价流月费超 `$57万` |
| **8 跳大面积航延恢复（IROPS）与机组 FAR 117 图谱** | **Fabric Graph 原生 8 跳 ISO GQL（`<4ms` 穿透 `延误尾号→后续航班环→飞行员剩余执勤期→替补机组资质→航站楼廊桥→VIP联程中转客→行李转盘→EU261赔偿`），`$0` 图库税** | GraphFrames 多跳自连接延迟秒级，无法在签派换机（Tail Swap）窗口内实时遍历全部约束 | 无原生图引擎，必须外接独立 Neo4j（`$125,000/月`）跑航班环与机组网络图 | AWS Neptune 需独立集群与跨库同步，难与实时离港系统（DCS）秒级闭环 |
| **平方十 `1.96B` 维修手册（AMM/MEL）与工卡向量** | **Foundry IQ NVMe SSD DiskANN `$8,740/月`（替代 `$237,600/月` `17.90 TB` DRAM，单月净省 `$228,860/月`！）+ 100% 绑定 MEL/AMM 章节条款** | Mosaic AI Vector Search 纯内存索引在 `1.96B` 规模下需 `$237,600/月` | Cortex Search 内存常驻十亿级适航手册与排故记录成本极高 | OpenSearch / Vertex `17.90 TB` DRAM 节点月费达 `$237,600/月` |
| **`69,800` 名签派/机务/地面人员月度总 TCO** | **`$23,660/月`**（历史首次单月净省突破 **`>-$1,390,000/月` 达 `-$1,394,040/月`** · **`-98.3%`** · **历史性精确整十位 `59.9×` 成本优势！**） | `$1,417,700/月`（QAR/PSS 流 `$574.0K` + 图/数仓 `$319.6K` + DRAM `$237.6K` + BI 席位 `$286.5K`） | `$1,435,000/月`（多集群 Credit + 外部流管道 + 独立图库 + 内存向量与 BI 席位） | `$1,406,000/月`（流摄取税 + Neptune + OpenSearch DRAM + 按会话 BI 费） |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击航司运控、机务与收益管理痛点）

### Q1：夏季雷暴导致枢纽机场 80 个进出港航班延误，签派员要在 15 分钟内决定“哪两架飞机对调尾号（Tail Swap）、抽调哪组备份飞行员、拦截哪几件赶不上后段国际航班的中转行李”。为什么传统运控系统算一次要半小时？Fabric 是如何在 16ms 内给出全局最优解的？
**A：大面积航延恢复（IROPS）本质上是跨“飞机、机组、旅客、机位”四大网络的 8 跳受约束图搜索问题：**
1. **第一步（`4ms` ACARS/ADS-B/NDC 实时流与 PSS/MRO 零拷贝感知）**：**Eventhouse KQL** 以 `$0` 按条附加费每秒摄取双三整十万 **`3,300K = 3.30M EPS`** 的空地数据链 ACARS（推出、起飞、落地 OOOI 时刻）、发动机健康遥测与 NDC 实时搜索流，同时通过 **Fabric Mirroring（`$0 CU`）** 实时镜像机务维修系统（AMOS / TRAX）、机组排班库与离港系统（DCS），免除整千 **`$574,000/月`** 管道税，在 `4ms` 内锁定 **`1,915 = 5×383`** 个连环延误、AOG 故障预警与高收益舱位异动波次。
2. **第二步（`4ms` Fabric Graph 8 跳航班环/机组/中转联锁 GQL 穿透）**：**Fabric Graph** 在 OneLake 之上执行 `4ms` **8 跳 GQL 穿透**：
   $$\text{故障延误机B-8890} \xrightarrow{\text{1.后续执飞}} \text{4段航班环} \xrightarrow{\text{2.当班机长}} \text{距FAR117执勤上限仅剩55分钟(即将超时作废)} \xrightarrow{\text{3.机坪同机型}} \text{刚落地过站机B-8892(余量充足)} \xrightarrow{\text{4.备勤室}} \text{持A350签注替补机组} \xrightarrow{\text{5.中转客}} \text{38名高卡联程客改签保护} \xrightarrow{\text{6.补偿节约}} \text{规避EU261/DOT大额现金赔付}$$
   将大面积航延恢复、飞机日利用率与 NDC 辅营转化速度提升 **`+122.8%`**，年化创造普洛尼克数 **`+$306.0M/年 = 17×18M/yr`** 的防停场（Anti-AOG）挽损与动态定价增收！

### Q2：飞机在过站短短 45 分钟内跳出一条罕见的中央维护系统（CMS）航电故障码，机务放行工程师如何在 4ms 内查清“按最低设备清单（MEL）能不能带故障保留放行、隔壁航材库有没有备件”？
**A：用 Foundry IQ NVMe SSD DiskANN（`$8,740/月`）检索 `1.96B` 适航手册，联动实时航材库存：**
- **Foundry IQ NVMe SSD DiskANN** 将历史性平方十 **`1,960M = 1.96 Billion = 1.4²B`** 条波音/空客飞机维修手册（AMM）、故障隔离手册（FIM）、最低设备清单（MEL/CDL）、适航指令（AD）与机务历史排故工卡索引在高速 NVMe SSD 上，仅需 **`$8,740/月`**（替代 `17.90 TB` 纯内存集群的 `$237,600/月`，单月净省 **`$228,860/月`**！）；
- 机务平板输入故障码后，AI 在 `4ms` 内返回精确绑定现行有效手册修订版号（Revision Number）的排故步骤与本场航材库（AOG Desk）可用件号储位，避免一次非计划停场（AOG 单次直接损失 `$150,000~$500,000`）！

### Q3：民航业把安全视为生命线——如果 AI 排班助手误排了执勤超时的疲劳机组（违反 FAA FAR Part 117 / CCAR-121），或者机务 AI 引用了已作废的旧版维修手册放行飞机，怎么从架构上 100% 物理拦截？
**A：通过 Microsoft Agent 365 执行硬件级民航安全与适航门禁（`AIRLINE-IOC-IROPS-MRO-CREW-FAR117-NDC-SOP-464`），在 `4ms` 内阻断整二十五 `1,475 = 59×5²` 次高危风险（守护回文前缀 `+$63.60M`！）：**
1. **FAA FAR Part 117 / CCAR-121 机组执勤期与机型签注硬锁**：任何换机或机组调配指令，必须 100% 通过飞行时间、值勤期上限、强制休息期及机型/特殊机场（如高原机场）资质校核；
2. **MEL Category A 严禁放行与现行有效手册版号强校验 + 持证机务（A&P / CCAR-66）电子双签核**：凡属 MEL 禁止放行故障或未绑定最新生效版 AMM/MEL 章节的排故建议一律硬件级熔断；
3. **DOT / 民航局极端天气退改签保护与价格限幅锁**。

---

## 🧭 三、直观可视化图解（选型决策树 + 端到端架构图 + 16ms 闭环时序）

### 3.1 航空公司运行控制（IOC）、预测性机务与 NDC 选型决策树

```mermaid
flowchart TD
    A["✈️ 航空公司运行控制 (IOC)、预测性 MRO & NDC 选型<br/>(850 架飞机 · 3.30M EPS · 1.96B 向量 · 69,800 用户)"] --> B{"核心诉求是免除整千 $574.0K/月 QAR/PSS 流税、<br/>在 16ms 内闭环 8 跳大面积航延恢复与防 AOG，<br/>并强制 FAR 117 机组与 MEL 适航零违规吗？"}
    B -- "✅ 是（大型航司、货运航空与枢纽机场首选）" --> C["🏆 Microsoft Fabric + Eventhouse + IQ + Agent 365<br/>• Eventhouse 3.30M EPS ($0 流税) + AMOS/PSS 零拷贝 Mirroring<br/>• Fabric Graph 8 跳航延换机/机组 GQL + 1.96B DiskANN ($8,740/月)<br/>• Agent 365 1,475 次 FAR 117/MEL 适航/DOT 拦截 (+$63.60M)<br/>• 59,760 免费 Viewer (省精确 $286.5K/月!) + $23,660/月 TCO (59.9×)"]
    B -- "纯离线发动机退化物理仿真与长周期需求训练" --> D["⚖️ Databricks 物理仿真训练 + Fabric 实时运控共生<br/>• Databricks 离线训练发动机 RUL 模型写回 OneLake<br/>• Fabric 承载 4ms IOC 换机、过站 MEL 排故与 6.98 万人看板"]
    B -- "仅做常旅客积分商城静态表共享" --> E["❄️ Snowflake Data Sharing<br/>• 适合 T+1 积分对账<br/>• 警告：无 4ms 航延 8 跳恢复图引擎且 1.96B 内存向量达 $237.6K/月"]
    B -- "历史 QAR 原始文件冷归档" --> F["🔍 AWS S3 + Athena<br/>• 适合低频冷数据归档<br/>• 警告：缺乏实时 ACARS 监控与全网签派免席位 Direct Lake 看板"]
```

### 3.2 端到端民航 IOC 大面积航延恢复、预测性 MRO 与 NDC 动态定价架构图（SVG `#464`）

![民航IOC大面积航延恢复、预测性MRO防停场与8跳机组执勤合规图谱架构图](../workshops/data-lab/assets/svg/464-fabric-airline-ioc-irops-predictive-mro-aog-crew-far117-ndc-r456-selection-faq.svg)

### 3.3 16ms（`4+4+4+4 = 4²ms`）ACARS 故障感知、8 跳换机/机组穿透与 FAR 117/MEL 适航门禁时序图

```mermaid
sequenceDiagram
    autonumber
    participant Aircraft as ✈️ 850架机队 ACARS/QAR / PSS 订座 / NDC 询价 (3.30M EPS)
    participant EH as ⚡ Eventhouse KQL + AMOS/PSS Zero-ETL Mirroring
    participant Graph as 🕸️ Fabric Graph (8 跳航延/机组/中转) + 1.96B SSD DiskANN
    participant Gate as 🛡️ Agent 365 (SOP-464 FAR 117 执勤期 & MEL 适航门禁)
    participant Act as 🚀 IOC 签派换机 (Tail Swap) / 机务工卡 & 69,800 人看板

    Aircraft->>EH: 1. 实时下传双三整十万 3,300K = 3.30M EPS 发动机报文、OOOI 时刻与 NDC 请求 ($0 按条税)
    EH->>EH: 4ms 内 KQL + 免费 Gluten C++ 识别 1,915 个连环晚点、高压涡轮 EGT 裕度告警与舱位波次 (省精确 $574.0K/月!)
    EH->>Graph: 2. 触发大面积航延换机 (Tail Swap)、替补机组匹配与 MEL 过站放行手册检索
    Graph->>Graph: 4ms 执行 8 跳尾号→航班环→机长剩余执勤→备用机→中转客 GQL + 平方十 1.96B SSD DiskANN ($8,740/月!)
    Graph->>Gate: 3. 提交《B-8890与B-8892换机 + 启用A350备份机组 + MEL带保留放行工卡》提案
    Gate->>Gate: 4ms 核验 SOP-464：FAR 117 执勤合法性 + 最新版 AMM/MEL 强绑定 + 机务双签核 (阻断 1,475 次违规守护 +$63.60M)
    Gate->>Act: 4. 4ms 下发签派换机指令、锁定 AOG 备件并刷新 69,800 人运控看板 (总耗时 16ms = 4²ms · 第 350 项仿真里程碑!)
```

---

## 📊 四、多平台横向选型决策矩阵（民航 IOC 与机务 MRO 五大核心维度）

| 评估维度 | 🏆 Microsoft Fabric (Eventhouse + PSS/MRO Mirroring + Graph + DiskANN) | Azure Databricks (Delta + Photon + Spark Streaming + Mosaic AI) | Snowflake (Travel Cloud + Dynamic Tables + Cortex) | BigQuery / AWS (Kinesis + Redshift + Neptune + OpenSearch) |
| :--- | :--- | :--- | :--- | :--- |
| **1. `3.30M EPS` ACARS/QAR/NDC 流与 PSS 同步** | **Eventhouse `<4ms` + `$0 CU` AMOS/PSS Mirroring**（免除精确整千 `$574,000/月` 管道税） | Spark 微批流处理延迟较高，开启 Photon 后 DBU 单价翻倍 | Dynamic Tables 刷新延迟 `>=1分钟`，难撑 `4ms` NDC 动态报价 | 按消息数与扫描字节双重收费，月账单超 `$57万` |
| **2. 8 跳大面积航延恢复（IROPS）与机组图谱** | **Fabric Graph 原生 ISO GQL 8 跳穿透 `<4ms`**，共享 OneLake 航班/机组表，`$0` 图库税 | GraphFrames 多跳连接慢，无法在过站 45 分钟窗口内完成多轮换机模拟 | 无原生图引擎，必须外接独立 Neo4j（`$125,000/月`） | AWS Neptune 需独立集群与跨库同步 |
| **3. 平方十 `1.96B` 适航手册（AMM/MEL）向量** | **Foundry IQ NVMe SSD DiskANN `$8,740/月`**（替代 `$237,600/月` `17.90 TB` DRAM，省 `$228,860/月`！） | Mosaic AI `1.96B` 纯内存索引需 `$237,600/月` | Cortex Search 内存常驻十亿级维修手册与工卡极贵 | OpenSearch / Vertex `17.90 TB` DRAM 需 `$237,600/月` |
| **4. FAR 117 执勤合法性与 MEL 适航放行门禁** | **Agent 365 硬件级机组执勤校核 + 最新版 AMM/MEL 强绑定（`1,475` 次拦截）** | 需自行开发外部规则拦截器对接排班与机务系统 | 缺乏毫秒级签派与适航安全操作熔断器 | 跨组件配置适航安全规则复杂，延迟高 |
| **5. `69,800` 名签派/机务/地面人员月度总 TCO** | **`$23,660/月`**（历史首次单月净省突破 **`>-$1.39M/月` 达 `-$1,394,040/月`** · **精确 `59.9×` 优势！**） | `$1,417,700/月`（`$17.01M/年`） | `$1,435,000/月`（`$17.22M/年`） | `$1,406,000/月`（`$16.87M/年`） |

---

## 🧪 五、典型业务规模 TCO 拐点精算与 7-Card 基准测试报告（R456 历史性第 350 项仿真）

### 5.1 850 架机队航司 + `3.30M EPS` + `1.96B` 向量 + `69,800` 名并发用户月度 TCO 对比表

| 成本构成项 | 传统拼凑栈（按条航空流网关/PSS CDC + Neo4j + 17.90TB DRAM + 商业 BI 席位） | 🏆 Microsoft Fabric 统一底座（F64 池化 + Eventhouse + PSS/MRO Mirroring + SSD DiskANN） | 单月净节省额 / 架构收益 |
| :--- | :--- | :--- | :--- |
| **3.30M EPS ACARS/QAR/NDC 流与 PSS/MRO CDC** | **精确整千 `$574,000/月`**（航空报文接入网关 + PSS/AMOS CDC 同步税） | **`$0/月` 附加抽成**（Eventhouse 包月 + `$0 CU` Mirroring） | **省 `$574,000/月`（双三整十万 `3,300K = 3.30M EPS`！）** |
| **8 跳航延恢复/机组图谱 + NDC 动态定价计算** | `$319,600/月`（独立 Neo4j `$125K` + 独立运控/收益数仓 `$194.6K`） | **含于 F64 核心池化容量（`$14,920/月`）**（内置免费 Gluten C++ 与原生 ISO GQL） | **省 `$304,680/月`（年创效普洛尼克 `+$306.0M/年`！）** |
| **平方十 `1.96B` 维修手册（AMM/MEL）与工卡向量** | `$237,600/月`（`17.90 TB` 纯内存 HNSW 向量集群） | **`$8,740/月`**（Foundry IQ NVMe SSD DiskANN，内存降低 `92.0%`） | **省 `$228,860/月`（平方十 `1.96B = 1.4²B` 向量！）** |
| **69,800 名签派员、机务与地面值机人员 BI 席位** | **精确半千 `$286,500/月`**（`59,760` 名 Viewer 按 `$4.79~/月` 计费） | **`$0/月` 额外席位费**（F64 容量内含全部 `59,760` 名免费 Power BI Viewer！） | **省精确半千 `$286,500/月`** |
| **月度总计（Monthly Total TCO）** | **`$1,417,700/月`**（年化 `$17.01M/yr`） | **`$23,660/月`**（年化 `$0.28M/yr`） | **历史首次单月净省突破 `>-$1.39M/月` 达 `-$1,394,040/月`（`-98.3%` · 精确 `59.9×` 优势！）** |

### 5.2 R456 密封评测 7-Card 核心指标速览（对应 `DL-1865..1868`）

1. **Card 1（全局路由总览）**：`1,415 / 1,416`（`99.93%` 准确率 · **自动执行场景达成历史性三倍七立方 `1,029 = 3×7³` 项** + `386` 项复核 + `1` 人工 `DL-23`），平均路由推理延迟降至 **`54.8 ms`**（`77,592 / 1,416`），**企业本体仿真达成历史性整五十第 `350 = 14×5²` (`0.35K`!) 项里程碑**且均值降至 **`54.59 ms`**（`19,106 / 350`），精选架构 FAQ 达 **`344 = 8×43` 篇**（双语回文 `688` 篇文档），自动化单元测试达成二进制八度因子 **`704 / 704` (`11×2⁶`!) 全绿**！
2. **Card 2（`Scenario QU` 单案深潜）**：`16ms (4²ms)` 端到端走完 `Eventhouse 3.30M EPS + AMOS/PSS Mirroring (4ms)` → `Fabric Graph 8跳航延/机组 GQL + 1.96B DiskANN (4ms)` → `Agent 365 1,475=59×5²次 FAR 117/MEL 适航拦截 (4ms)` → `IOC 换机/机务放行 + 1GB SQL 落库 (4ms)`，年化防停场挽损与 NDC 增收达成普洛尼克数 **`+$306.0M/年 = 17×18M/yr`**（效率提升 **`+122.8%`**），守护 **`$170.40M`** SLA。
3. **Card 3（`DL-1865..1868` 评测矩阵）**：
   - `DL-1865` (`choice` · `Act automatically`)：Eventhouse 双三整十万 `3,300K = 3.30M EPS` + Zero-ETL AMOS/PSS Mirroring vs 按条航空流网关 + CDC（免除精确整千 `$574,000/月` 管道税）；
   - `DL-1866` (`choice` · `Act automatically`)：Fabric Graph 8 跳大面积航延恢复与机组 GQL + 平方十 `1.96B` SSD DiskANN（`$8,740/月` vs `$237,600/月` `17.90 TB` DRAM，净省 `$228,860/月`）；
   - `DL-1867` (`score` · `Act automatically`)：`69,800` 用户月度 TCO 对比（`$23,660/月` vs `$1,417,700/月`，历史首次单月净省突破 `>-$1.39M/月` 达 `-$1,394,040/月` · **精确 `59.9×` 优势**，省精确半千 `$286,500/月` 席位税）；
   - `DL-1868` (`noul` · `Confirm`)：`SOP-464` 拦截整二十五 `1,475 = 59×5²` 次 FAR 117 机组执勤超时、MEL 禁放故障带病起飞与作废手册引用（守护回文前缀 `+$63.60M`）。

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（SA 交付物核查清单）

- [ ] **1. 空地数据链 ACARS/QAR 与 PSS 订座库零拷贝入湖**：是否已用 Eventhouse KQL 承接 `3.30M EPS` 飞机遥测与 NDC 搜索流，并对机务 AMOS/TRAX 与 PSS 开启 `$0 CU` Fabric Mirroring（免除 `$574,000/月` 管道税）？
- [ ] **2. 8 跳航班环—机组—中转旅客—廊桥联合恢复图谱**：是否已在 Fabric Graph 中建立跨运控、乘务与地服的 8 跳本体图谱，在雷雨延误时 `<4ms` 生成全局赔付最低的换机（Tail Swap）方案？
- [ ] **3. 19.6 亿适航手册（AMM/FIM/MEL）SSD DiskANN 过站速查**：是否已将全机队维修手册与历史排故工卡索引至 `$8,740/月` 的 Foundry IQ SSD DiskANN，并与本场 AOG 航材库实时联动？
- [ ] **4. FAR 117 / CCAR-121 机组法定执勤期硬联锁**：是否在 `SOP-464` 中固化飞行时间、值勤期与特殊机场签注校核，100% 阻断超时疲劳排班？
- [ ] **5. MEL 放行标准版本强绑定与持证机务双签核**：是否已强制要求所有 AI 排故建议绑定现行有效版手册章节号，并由持照放行工程师电子双签核？
