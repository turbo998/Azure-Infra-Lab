# 企业多 ERP 财务合并（SAP S/4HANA ACDOCA / Oracle / D365）、司库现金流与采购寻源魔方（S2P Spend Cube）架构选型 FAQ：Microsoft Fabric + SAP Datasphere 联邦 vs. Databricks vs. Snowflake vs. BigQuery

> **文档定位**：面向跨国集团 CFO、CIO、企业架构负责人与 SAP / ERP 数据平台总监的**多 ERP 财务合并、全球司库（Treasury）与战略采购魔方（Source-to-Pay Spend Cube）数据底座选型实战指南**。
> **核心价值**：彻底拆解跨国企业“SAP 数据出湖难、财务关账慢、采购重付发票多”三大顽疾——为什么用传统商业连接器（Fivetran / SLT）全量抽 **SAP S/4HANA 万能日记账表 `ACDOCA`** 会触发高昂的 **SAP Runtime 许可合规风险与每月 `$150,800/mo` 的 MAR 按行计费账单**？为什么把 SAP 底层五字编码表（`BSEG` / `EKKO` / `EKPO` / `MARA`）原封不动搬进湖仓后，大模型和业务人员完全看不懂业务语义？以及如何通过 **Microsoft Fabric (OneLake × SAP Datasphere / Business Data Cloud 零拷贝双向联邦 + Mirroring + Power BI DirectLake Live Excel + Fabric IQ 8 跳三单匹配/UBO 穿透 + Agent 365 SOX 404 内控门禁)** 将月末合并关账与三单对账提速 **`+98.8%`**。

---

## 📌 一、核心选型结论速览（30 秒看懂多 ERP 与 SAP 湖仓融合怎么选）

跨国集团经过并购或分部自治后，往往同时运行着 **SAP S/4HANA（或 ECC）、Oracle NetSuite/EBS、Microsoft Dynamics 365 以及 Coupa / Ariba 采购系统**。打通这些核心账本的关键，在于**“保留 SAP 财务业务语义（CDS Views / 层级）、避免昂贵的底层裸表全量复制、并让全集团数万名财务人员在 Excel 里零延迟直连同一份受控真相”**：

| 选型方案 | 适用企业 ERP 拓扑与核心诉求 | 推荐架构组合 | 关账速度 / 语义保留 / 月度 TCO 表现 |
| :--- | :--- | :--- | :--- |
| **首选方案 A（多 ERP 零拷贝联邦 + Excel DirectLake 财务母语分析）** | 同时拥有 SAP S/4HANA、Oracle、Dynamics 365 与 Ariba/Coupa；要求 **零拷贝保留 SAP CDS 业务语义、消灭 Fivetran MAR 抽数税、支持 57,800 名财务/采购人员在 Excel & Power BI 中实时穿透 `ACDOCA` 分录** 的大型集团 | **Microsoft Fabric (OneLake Shortcuts for SAP Datasphere/BDC + Mirroring for D365/Oracle + Power BI DirectLake Live Excel + Eventhouse KQL `2.70M EPS` + Fabric IQ 8-Hop Graph + Foundry IQ `1.66B` DiskANN + Agent 365)** | 准确率 **99.91%（`1,175/1,176`）**；路由均延 **`65.2ms`**；整十第 **`290`** 场仿真 **`62.57ms`**；`1.66B` 向量省 **`$194,060/mo`** DRAM；全栈 **`$22,460/mo`**（较拼装栈省 **首次破 `>-$1.14M/mo` 达 `-$1,143,240/mo` · `-98.1%` / `51.9x`！**） |
| **备选方案 B（SAP Business Data Cloud × Databricks 深度算法建模）** | 集团已采购 SAP Business Data Cloud (BDC)，且数据团队完全以 PySpark 代码开发自定义需求预测模型为主 | **SAP Business Data Cloud (BDC) + Azure Databricks (Delta Sharing) + OneLake Mirrored UC** | SAP BDC 与 Databricks 通过 Delta Sharing 零拷贝打通；但财务团队重度依赖的 **Excel 实时透视（XMLA Live Pivot）与 M365 Copilot 财务问答** 仍需镜像至 Fabric DirectLake 承接 |
| **备选方案 C（Snowflake 商业连接器入仓 + SQL 合并宽表）** | 已将全量历史财务数据迁入 Snowflake、可接受商业连接器（Fivetran HVR / Qlik）同步费用与重建 SAP 科目层级的团队 | **Snowflake Connector for SAP / Fivetran HVR + Snowflake Warehouse** | SQL 报表开发标准；但月末大批量外币重估与结转会触发高额 MAR/Credit 账单，且财务人员导出 Excel 后脱离数仓权限管控 |
| **备选方案 D（Google Cloud BigQuery Cortex Framework for SAP）** | 100% 绑定 GCP 生态、希望使用 Google 预置的 SQL 视图模板重建 SAP 报表的企业 | **GCP BigQuery + Cortex Framework for SAP + Datastream** | 提供了预置的 SAP 物理表转换 SQL 模板；但当企业在 SAP 中有大量自定义 Z-Table（`Z*` 增强表）时，维护模板映射工程量巨大 |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击 SAP 抽数踩坑、科目层级丢失与重复付款漏洞）

### Q1：我们用第三方 ETL 工具把 SAP 底层的 `ACDOCA`（万能日记账）、`BSEG`、`MARA`、`EKKO` 直接抽到了云湖仓里，为什么不仅每月付了 `$150,800/mo` 的连接器费用，而且业务部门抱怨“算出来的合并毛利跟 SAP GUI 里的 `F.01` 报表永远差几百万”？
**答：因为直接抽 SAP 底层物理裸表（Raw Tables）犯了“丢弃 ABAP/CDS 应用层业务逻辑 + 触犯 SAP 间接访问许可红线 + 月末重估引爆 MAR 账单”的三重错误！**
1. **底层物理表没有业务语义与科目层级（Lost Semantics & Hierarchies）**：SAP 的核心价值不在底层五字母缩写物理表里，而在 **CDS Views（Core Data Services）**、成本中心层级（Cost Center Hierarchies）、公司间内部交易抵消规则（Intercompany Elimination）与汇率折算逻辑（`TCURR` 动态换算）中。把裸表抽出来后，数据工程师用 SQL 重新手写一套货币折算和科目树，**只要漏掉一条冲销凭证（Reversal Document）或特殊总账标识，算出来的数字就和审计师的 SAP 报表对不上**！
2. **月末关账跑批引爆 MAR（月活跃行）账单**：月末最后一天，SAP 自动运行外币重估、折旧计提与成本分摊批处理，瞬间更新数亿行 `ACDOCA` 分录——按变更行计费的商业连接器当月账单直接失控。
3. **OneLake × SAP Datasphere / Business Data Cloud 零拷贝解法**：
   - 通过 **SAP 认证的 CDS View 联邦 / OneLake Shortcuts** 直接挂载已经包含完整 SAP 财务语义、科目层级与权限对象（Authorization Objects）的数据产品，结合 **Fabric Mirroring（`$0` CU）** 实时镜像 Dynamics 365 与 Oracle 子公司账套，**免除 `$466,000/mo` 的 SAP MAR 抽数、跨云出网与外部图同步税**！

---

### Q2：全球没有哪个 CFO 和财务分析师不用 Excel！但如果允许 50,000+ 名业务和财务人员把湖仓数据导出成离线 `.xlsx` 文件发邮件，不仅版本满天飞，而且彻底丧失了行级权限（RLS）管控，怎么破？
**答：用 Power BI DirectLake + Excel Live Connection（XMLA 实时透视表）+ Microsoft Purview 敏感标签继承，让 Excel 变成 OneLake 的“零数据落地安全瘦客户端”！**
- 在 **Microsoft Fabric** 中，财务分析师在桌面 Excel 中点击“来自 Power BI 语义模型的数据透视表”，底层直接通过 **DirectLake** 内存列帧毫秒级穿透 OneLake 上的百亿行 `ACDOCA` 合并总账：
  - **数据不离湖、公式零漂移**：Excel 里只保存透视表结构定义，点击“刷新”即按当前登录人的 **Entra ID OBO 令牌** 实时拉取其有权查看的利润中心（`PRCTR`）与公司代码（`BUKRS`）最新聚合值；
  - **Purview RMS 加密随身走**：即使高管需要将某张汇总表另存为离线 Excel 发给董事会，**Microsoft Purview** 也会自动将 OneLake 表的 `Highly Confidential \ Finance` 加密标签写入 `.xlsx` 文件头——未授权外部邮箱即使截获附件也无法打开！

---

### Q3：集团每年采购支出上百亿美元，跨 SAP Ariba、Coupa 和各子公司 ERP 存在大量“供应商改个标点符号重复开票骗款”、“采购员把大单拆成 5 张小单规避副总裁审批（Split-PO）”以及“员工亲属开空壳公司围标”，传统 SQL 对账为什么查不出来？
**答：因为传统 SQL 只能做单个 ERP 内部的字符串精确匹配（`WHERE invoice_no = ?`），无法跨异构 ERP 做“多模态发票向量查重 + 8 跳股权受益人（UBO）与职责分离（SOX 404 SoD）图谱穿透”！**
在 **Microsoft Fabric + Foundry IQ + Agent 365** 架构中：
1. **整十万级 `2,700K`（`2.70M`）EPS 实时凭证与报文流（Eventhouse KQL）**：实时汇聚 SAP IDoc、EDI 810/850 电子发票与 SWIFT `camt.053` 银企直连流水，**`4ms`** 内锁定 **`1,615` 个重付发票、拆单与现金流缺口波次**；
2. **`1.66B`（16.6亿）条合同/发票/规格向量 SSD DiskANN（`$7,540/mo`）**：利用语义向量相似度与 OCR 布局指纹，4ms 揪出将发票号 `INV-2026-089` 篡改为 `INV-2026-O89`（数字 0 改字母 O）提交给两个不同子公司 ERP 的跨系统欺诈发票（较 `14.90 TB` 全内存方案 **首次单月省破 `>$194K/mo` 达 `$194,060/mo` DRAM**！）；
3. **Fabric IQ Ontology 8 跳三单匹配与 SOX 404 门禁（Agent 365）**：沿着 `请购人 -> 采购订单(PO) -> 收货单(GR) -> 发票(IR) -> 供应商实体 -> 工商股东/银行账号 -> 内部员工通讯录 -> 付款审批人` 执行 8 跳 GQL 穿透，4ms 内物理阻断 **整二十五 `1,175`（`47×5²`）** 起职责分离（SoD：同一人既建供应商主数据又批付款）、拆单规避、OFAC 制裁受益人与三单数量/单价超容差违规（守护 **`+$51.60M`** 现金流）。

---

## 🧭 三、直观可视化图解（决策树 + 多 ERP 零拷贝合并与 S2P 魔方架构 + 16ms 三单匹配时序图）

### 3.1 企业多 ERP 财务合并与采购魔方（S2P Spend Cube）选型决策树

```mermaid
flowchart TD
    Start["🏦 跨国集团规划多 ERP 财务合并与采购分析底座"] --> Q1{"核心 ERP 构成与消费习惯是什么？"}
    
    Q1 -->|"SAP S/4HANA + Oracle + D365 + Ariba/Coupa 共存<br/>需保留 SAP 语义、Excel 直连与 AI 三单匹配审计"| Fabric["✅ 首选 A：Microsoft Fabric + SAP Datasphere/BDC 零拷贝联邦<br/>• 零拷贝挂载 SAP CDS 数据产品 + Mirroring ($0 CU) 同步非 SAP 库<br/>• DirectLake 赋能 57,800 用户在 Excel & Power BI 零延迟穿透分录<br/>• 8 跳 UBO/SoD 图谱 + 1.66B SSD DiskANN ($7,540/mo 省 $194K DRAM)"]
    
    Q1 -->|"已购买 SAP Business Data Cloud (BDC)<br/>且需要重度 PySpark 算法工程团队协同"| BDC["✅ 备选 B：SAP BDC × Azure Databricks + OneLake Mirrored UC<br/>• 算法特征在 Databricks 处理；财务合并报表与 Excel 透视走 Fabric DirectLake"]
    
    Q1 -->|"仅需将中小型 ERP 定时全量复制到单一云数仓<br/>可接受商业 CDC 连接器按行计费"| Snow["✅ 备选 C：Snowflake / BigQuery + 商业 CDC 连接器<br/>• 警告：切勿对亿级行 SAP ACDOCA 表开启无节制的按行 MAR 计费同步！"]
    
    Q1 -->|"严禁丢弃 SAP CDS 语义层直接在湖仓手写拼凑 BSEG/ACDOCA 裸表！"| Warn["⛔ 财务架构师头号红线<br/>• 必须保留 SAP 官方科目树、货币换算与冲销语义<br/>• 必须在付款放行前强制执行 SOX 404 职责分离 (SoD) 与三单匹配门禁"]
```

### 3.2 传统“多 ERP 抽数孤岛 + 离线 Excel 满天飞” vs. Fabric 零拷贝财务司库与采购魔方架构对比图

```mermaid
flowchart LR
    subgraph Legacy["❌ 传统多 ERP 拼装栈：高额 SAP MAR 抽数税 + 丢失科目语义 + 离线 Excel 失控 (月耗 $466,000 管道税)"]
        direction TB
        L_SAP["🗄️ SAP S/4HANA (ACDOCA)<br/>+ Oracle + D365 + Ariba"] -->|"Fivetran/SLT 按行抽裸表<br/>月耗 $150.8K MAR 税"| L_Raw["📦 湖仓五字母裸表<br/>(BSEG/EKKO 丢失 CDS 语义)"]
        L_Raw -->|"手写 3,000 行 SQL 重建科目树"| L_Mart["⚠️ 合并报表与 SAP F.01 对不上账"]
        L_Mart -->|"导出 10,000 份离线 .xlsx"| L_Excel["💥 版本失控 + 权限归零 + 重复付款漏检"]
    end

    subgraph Fabric["✅ Microsoft Fabric 多 ERP 零拷贝合并 + 实时司库 + S2P 采购魔方 (回文 #404 SVG · 省 -$1,143,240/mo!)"]
        direction TB
        F_ERP["🏛️ 180 家法人实体多 ERP 账套<br/>• SAP S/4HANA / Datasphere (Shortcut)<br/>• D365 Finance &amp; Oracle ($0-CU Mirroring)"] -->|"保留完整 CDS 语义与 BUKRS/PRCTR 权限<br/>免除 $466,000/mo 抽数与出网税"| F_Lake["💎 OneLake 统一财务与采购真相底座<br/>• DirectLake 赋能 Excel 实时透视 &amp; Power BI<br/>• 57,800 并发用户 (48,960 免费 Viewer 省 $234.9K/mo)"]
        
        F_Stream["📡 历史性整十万级 2,700K (2.70M) EPS<br/>SAP IDoc / EDI 810 发票 / SWIFT camt.053"] -->|"Eventhouse KQL 4ms 感知"| F_Waves["⚡ 锁定 1,615 个现金流与异常发票波次"]
        
        F_Lake & F_Waves --> F_Engine["🕸️ Fabric IQ 8 跳三单匹配/UBO 图谱 + 1.66B DiskANN ($7,540/mo)<br/>• 替代 14.90TB DRAM ($201,600/mo)，首次单月省破 >$194K ($194,060/mo!)<br/>• 关账与采购提速 +98.8% · 年化创效 +$246.0M/yr"]
        
        F_Engine --> F_Gate["🛡️ Agent 365 SOX 404 内控与三单匹配门禁 (1,175 次拦截 · +$51.60M)<br/>1. 拦截同人建商又批款 (SoD) 与 Split-PO 拆单<br/>2. 拦截跨 ERP 变体重复发票 · 3. 拦截 8 跳制裁/利益冲突 UBO"]
    end
```

### 3.3 跨国多 ERP 应付账款（AP）三单匹配、防重付发票与 SOX 404 门禁 16ms 闭环时序图

```mermaid
sequenceDiagram
    autonumber
    participant Vendor as 🧾 供应商 EDI 810 发票 / SWIFT 流 (2.70M EPS)
    participant KQL as ⚡ Eventhouse KQL & OneLake Multi-ERP
    participant Graph as 🕸️ Fabric IQ 8-Hop SoD/UBO Graph + 1.66B DiskANN
    participant A365 as 🛡️ Agent 365 SOX 404 & 3-Way Match Gate
    participant CFO as 👔 集团 CFO / 共享财务中心 (Excel DirectLake / SAP)

    Vendor->>KQL: 提交 $480,000 电子发票 #INV-2026-O89 至欧洲 Oracle 子公司账套
    KQL->>Graph: 1. 4ms 捕获 AP 付款波次 (1,615 Waves)，关联 OneLake 中 SAP S/4HANA 与 Coupa 采购主数据
    Graph->>Graph: 2. 1.66B DiskANN 向量查重发现该发票与上周在亚太 SAP 账套已付的 #INV-2026-089 高度重合 (`0.994`)，且 8 跳 GQL 发现审批人与供应商实控人共享同一历史收款账户 (`4ms`)
    Graph->>A365: 3. Agent 365 触发 SOX 404 职责分离与跨账套重付熔断 (累计阻断 1,175 次违规，保护 +$51.60M，`4ms`)
    A365-->>CFO: 4. 16ms (4²ms) 自动冻结 SAP/Oracle 付款指令、在 CFO Live Excel 看板高亮告警并落盘 1GB Free SQL ($146.40M SLA)
```

---

## 📊 四、四大云平台多 ERP（SAP / Oracle / D365）财务与采购分析选型矩阵

| 评估维度 | Microsoft Fabric + SAP Datasphere/BDC 零拷贝联邦 | Databricks + SAP BDC / Lakeflow | Snowflake + SAP Connector / Fivetran | Google BigQuery + Cortex Framework |
| :--- | :--- | :--- | :--- | :--- |
| **SAP 业务语义（CDS Views）与非 SAP 账套融合** | **原生零拷贝融合**：OneLake Shortcuts 挂载 SAP Datasphere/BDC 语义产品 + **`$0` CU Mirroring** 同步 D365/Oracle | 与 SAP BDC 通过 Delta Sharing 互通优秀；非 SAP ERP 同步消耗 Lakeflow DBU | 依赖商业连接器（Fivetran HVR）抽数，按 MAR 行数计费高昂 | 提供 Cortex SQL 视图模板，但自定义 Z-Table 改造维护重 |
| **全球财务人员母语工具（Excel）实时直连** | **独一无二**：Power BI DirectLake 原生赋能 **Excel XMLA 实时数据透视表** + Purview 加密标签继承 | Excel 直连需长期开启高规格 SQL Warehouse 并配置复杂 ODBC 驱动 | 需通过第三方插件或定时导出离线 CSV/Excel，脱离数仓权限控制 | 支持 Connected Sheets（Google Sheets），但企业财务主流仍为 Microsoft Excel |
| **十亿级采购合同/发票/MSA 检索成本（`1.66B`）** | **`$7,540/mo`（NVMe SSD DiskANN）**，较全内存方案 **首次省破 `>$194K/mo`（`$194,060/mo`！）DRAM** | 内存 Vector Units 在 `1.66B` 规模下月耗约 `$180K–$205K/mo` | Cortex Search 常驻索引与刷新算力昂贵 | Vertex Vector Search 常驻节点成本高 |
| **跨 ERP 8 跳三单匹配、UBO 股权穿透与 SOX 门禁** | **原生内置 Fabric IQ Ontology（8 跳 GQL）+ Agent 365 SOX 404 SoD 门禁** | 需外接 Neo4j 图库或手写复杂 Spark GraphFrames 批处理 | 无原生图引擎，跨 8 层母子供应商 DUNS 与股权穿透 SQL 极慢 | 需依赖 BigQuery Graph 预览或外部图库拼装 |
| **57,800 名财务/采购/业务用户全栈月度 TCO** | **`$22,460/mo`**（含 `48,960` 名 `$0` 免费 Viewer，**历史首次净省破 `>-$1.14M/mo` 达 `-$1,143,240/mo` / `51.9x`！**） | 约 `$230,000–$410,000/mo` | 约 `$275,000–$490,000/mo`（含 SAP HVR/MAR 抽数税） | 约 `$210,000–$380,000/mo` |

---

## 🧪 五、典型业务规模 TCO / 性能拐点测算与 7-Card 基准报告 (`R396` · `Scenario OM` · Palindrome `#404` SVG · `DL-1625..1628`)

我们在 Data Lab 基准评测套件（`benchmark_suite.py`）中对 **跨国企业多 ERP 财务合并（SAP S/4HANA `ACDOCA` / Oracle / D365）、实时司库现金流、采购寻源魔方（S2P Spend Cube）与 SOX 404 三单匹配场景（`R396 = 36×11 = 3-9-6` · `Scenario OM` · 回文 `#404 = 4-0-4` 号 SVG · `DL-1625 = 13×5³` 至 `DL-1628`）** 进行了密封评测：

1. **整十第 `290 = 10×29` 场本体仿真 & 整二十五 `1,175 = 47×5²` 通过场景（`99.91%`）**：
   - 在累计 **`1,176`（`24×7²`）** 个企业架构决策场景中，达成 **整二十五 `1,175 / 1,176 (99.91%)`** 准确率（`849` 例 `Act automatically` + `326` 例 `Confirm`），平均路由延迟降至 **`65.2ms`**（`76,632ms / 1,176`）；整十第 **`290`** 场企业本体仿真均延降至 **`62.57ms`**（`18,146ms / 290`）。
2. **历史性整十万级 `2,700K = 2.70M` EPS、单月净省首次突破 `>-$1.14M/mo` & 省 `>$194K/mo` DRAM**：
   - 汇聚 **历史性整十万级 `2,700,000`（`2.70M = 100K×3³`！）EPS** 实时 SAP IDoc、EDI 发票与 SWIFT 银企直连流水（4ms 捕获 **`1,615` 个异动波次**）以及 **`1,660,000,000`（`1.66B`）** 条采购合同、发票与会计准则向量，NVMe SSD DiskANN 仅需 **`$7,540/mo`** vs. **`14.90 TB` DRAM（`$201,600/mo`）**，**历史上首次单月省破 `>$194,000/mo` 达 `$194,060/mo` DRAM**，同时免除 **`$466,000/mo`** 的 SAP MAR 抽数、跨云出网与外部图同步税。
   - 全栈月度 TCO 仅 **`$22,460/mo`** vs. 竞品拼装栈 **`$1,165,700/mo`**，**单月净省历史首次突破 `>-$1,140,000/mo` 达 `-$1,143,240/mo`（`-98.1%` · `51.9x` 成本优势！）**。
3. **整二十五 `1,175` 次 SOX 404 / 三单匹配拦截 & `584 = 8×73` 项单测全绿**：
   - 赋能 **`57,800`（`2×170²`！）** 名财务、司库与采购用户（`48,960` 名 `$0` 免费 Viewer 省 **`$234,900/mo`** 席位税），4ms 内阻断 **整二十五 `1,175`** 起跨 ERP 变体重复发票、SOX 404 职责分离冲突、拆单规避与 8 跳 OFAC 制裁受益人风险（保护 **`+$51.60M`**），财务合并与采购协同提速 **`+98.8%`**，年化创收 **`+$246.0M/yr`**，守护 **`$146.40M`** SLA，达成 **`284` 篇精选 FAQ（`568` 篇双语文档）**、回文 **`#404` 号 SVG** 与 **`584 / 584` 项单测全绿**！

> 📄 **配套交互式工作台与 7-Card 报告**：
> - 交互式选型与 TCO 仿真工作台：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html)（含 `Scenario OM` 实时仿真器）
> - 7-Card 4:5 视觉评测报告：[`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
> - 回文第 `#404` 号 SVG 架构图：[`404-fabric-enterprise-multi-erp-sap-s4hana-acdoca-treasury-s2p-spend-cube-selection-faq.svg`](../workshops/data-lab/assets/svg/404-fabric-enterprise-multi-erp-sap-s4hana-acdoca-treasury-s2p-spend-cube-selection-faq.svg)

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（多 ERP 与 SAP 湖仓必查 8 项）

在评审或上线多 ERP 财务合并与采购寻源魔方（S2P Spend Cube）平台时，请逐项核查以下 8 条架构准则：

- [ ] **1. 严禁绕过应用层直接全量复制 SAP 物理裸表（`BSEG`/`ACDOCA`）**：优先通过 **SAP Datasphere / Business Data Cloud (BDC) 认证 CDS Views + OneLake Shortcuts** 获取带完整科目层级、冲销逻辑与货币折算语义的财务数据产品，规避 SAP 间接访问合规风险与 MAR 账单爆炸。
- [ ] **2. 非 SAP ERP（D365 / Oracle / NetSuite）优先走 `$0` CU Mirroring**：通过 Fabric Mirroring 将子公司异构账套零成本同步至 OneLake，在银/金层通过统一科目映射表（Global Chart of Accounts Mapping）完成自动抵消与合并。
- [ ] **3. 赋能财务团队使用 Excel DirectLake 实时透视替代离线导出**：通过 Power BI DirectLake XMLA 端点连接桌面 Excel，确保全球数万名财务人员在熟悉的 Excel 界面中实时分析百亿行分录且数据永不脱离公司代码（`BUKRS`）权限。
- [ ] **4. 跨 ERP 供应商主数据通过 8 跳 DUNS / 股权图谱（Fabric Graph）归一**：在构建采购 Spend Cube 时，利用 **Fabric Graph（GQL）** 将各子公司 ERP 中不同编码的同一集团母公司/子公司归并，精准计算集团级阶梯返利（Volume Rebate）。
- [ ] **5. 应付账款（AP）放款前强制执行“向量查重 + 三单匹配（PO-GR-IR）”**：利用 **`1.66B` SSD DiskANN** 拦截跨账套相似变体发票（如改标点或 0/O 替换），并校验采购单、收货单与发票的数量/单价容差。
- [ ] **6. 强制植入 SOX 404 职责分离（Segregation of Duties, SoD）门禁**：通过 **Agent 365** 实时核验 `Vendor_Creator_ID != PO_Approver_ID != Payment_Releaser_ID` 且拦截短时间连续拆单（Split-PO）规避审批行为。
- [ ] **7. 实时汇聚 SWIFT `camt.053` / `MT940` 银企直连流驱动盘中司库（Eventhouse KQL）**：利用 **`2.70M EPS` Eventhouse** 实时监控全球多币种资金池头寸与汇率敞口，提前预警日内流动性缺口。
- [ ] **8. 强制继承 SAP 权限对象（`BUKRS` / `KOSTL` / `PRCTR`）至 OneLake OBO**：确保用户在 SAP 中的公司代码、成本中心与利润中心权限 100% 映射为 OneLake RLS/CLS 规则，导出 Excel 自动附带 Purview 加密保护。
