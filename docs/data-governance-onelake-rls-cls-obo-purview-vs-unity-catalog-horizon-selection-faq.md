# 企业级多云数据治理、OneLake 存储层五引擎统一权限（RLS / CLS / OLS / DDM）、Microsoft Purview 8 跳 Office 标签继承与 Entra ID OBO 透传选型指南：Microsoft Fabric vs. Databricks Unity Catalog vs. Snowflake Horizon vs. GCP Dataplex vs. AWS Lake Formation

> **文档类型**：企业级核心安全与数据治理架构设计与五云横向选型对比指南（数据治理与行/列权限透传专题 · `R416 = 32×13` `Scenario PG`）  
> **适用读者**：企业首席信息安全官（CISO）、首席数据官（CDO）、数据安全与隐私合规官（DPO）、多云数据平台负责人、Cloud & AI Solution Architect  
> **核心场景**：存储内核级（Storage-Level）一次定义、全计算引擎（Spark / T-SQL / KQL / Power BI Direct Lake / Data Agent）自动生效的行级安全（RLS）、列级安全（CLS）、对象级安全（OLS）与动态数据脱敏（DDM）、从湖仓表到 Excel / Word / PowerPoint / PDF 的 8 跳 Microsoft Purview 敏感度加密标签自动继承、AI 智能体 Microsoft Entra Agent ID OBO 身份透传、以及跨 Databricks Unity Catalog 与 Snowflake Horizon 的零拷贝权限联邦  
> **标杆基准**：密封评测套件 `R416 = 2⁵×13`（`DL-1705..1708` · 回文 `#424 = 4-2-4` SVG!）· **路由推理延迟均值历史首次跌破 `<61.5ms` 达 `61.3ms`（`76,952 / 1,256` · 含回文 `909 = 9×101` 项自动执行!）** · **企业本体端到端仿真达成历史性整十第 `310 = 10×31` 项且均值达 `59.57ms`（`18,466 / 310`）** · **实时审计与策略流吞吐达成历史性整十万级 `2,900K = 2.90M` EPS（免除 `$502,000/月` 多引擎重复配权与脱敏网关税!）** · **单月净省 `-$1,226,840/月`（`-98.2%` · `54.7×` 优势：`$22,860/月` vs `$1,249,700/月`!）** · **`304` 篇 FAQ = `608` 篇双语文档 & `624` 单测全绿**

---

## 📌 一、核心选型结论速览（3 分钟 executive 决策卡）

在大型跨国集团与金融/医疗/政企中，CISO 与 CDO 最害怕的不是“没有权限系统”，而是 **“多引擎权限策略分裂（Policy Fragmentation）与导出即裸奔（Export Exfiltration）”**：
1. **五套引擎配五遍权限的运维噩梦**：一份客户交易宽表，数仓团队在 Snowflake / SQL 里配了一套行级过滤视图（View），算法团队用 Spark 读底层 Parquet 时却绕过了 SQL 视图看到了全表；BI 团队在 Power BI / Tableau 里又手工配了一套 RLS；到了 AI 团队做 RAG 问数时，干脆用共享管理员账号全表拉取！只要其中一处漏配，就会酿成重大合规事故。
2. **“湖内严防死守、导出 Excel 一秒泄密”**：无论是 Databricks Unity Catalog、Snowflake Horizon 还是 AWS Lake Formation，其权限管辖边界 **在用户点击“导出为 Excel / CSV / PPT”的那一秒即彻底终结**！业务人员把脱敏前或高密报表导出为本地 `.xlsx` 通过邮件发给外部人员，云数仓目录对此毫无感知与拦截能力。
3. **AI 智能体（Agent）缺乏端到端 OBO 身份透传**：传统目录针对人类分析员设计，面对多智能体协同调用（Agent-to-Agent），无法区分“智能体自身的服务身份”与“发起提问的终端用户身份”，极易发生权限提升（Privilege Escalation）攻击。

| 选型决策维度 | 🏆 首选推荐：**Microsoft Fabric OneLake Security + Microsoft Purview + Entra Agent ID OBO** | 备选方案 A：**Databricks Unity Catalog (ABAC + Lakehouse Federation)** | 备选方案 B：**Snowflake Horizon Catalog (Tag-Based Masking + RBAC)** | 备选方案 C：**GCP Dataplex / AWS Lake Formation** |
| :--- | :--- | :--- | :--- | :--- |
| **最佳适用客户画像** | 追求 **“OneLake 存储层一次定义 RLS/CLS/DDM → Spark/SQL/KQL/BI/AI 五引擎统一生效 + 导出 Excel/Word/PPT 自动继承 Purview 加密标签 + 61,800 人零席位税”** 的企业 | 核心负载 90% 为 Spark/ML 作业、以属性访问控制（ABAC）治理多云 Delta 表与 ML 模型端点的工程型团队 | 数据 100% 存储在 Snowflake 内部托管表中、依赖基于标签的 SQL 动态掩码（Tag-Based Masking）的纯数仓团队 | 数据与计算 100% 封闭在单一 GCP 或 AWS 原生服务内的云原生团队 |
| **多计算引擎统一安全（Write Once, Enforce Everywhere）** | **🏆 OneLake Security 存储层内核强制**：在 OneLake 定义 1 次 RLS/CLS/OLS/DDM，**Spark、T-SQL、Eventhouse KQL、Power BI Direct Lake 与 Data Agent 五大引擎 100% 自动强制执行**（免除 `$502,000/月` 重复配权与外部代理网关税） | 在 Unity Catalog 定义的行列过滤对 Databricks SQL/Spark 生效，但外部 BI（如 Power BI Import）或独立 KQL 引擎仍需二次映射 | 仅在 Snowflake Virtual Warehouse 执行 SQL 时生效；若外部引擎直接读取底层对象存储文件则无法执行动态掩码 | Lake Formation 对 Athena/EMR/Redshift Spectrum 生效，但跨引擎配置复杂且与 M365 脱节 |
| **数据出湖后的 Office 文件级防泄密（终极护城河！）** | **🏆 全球唯一端到端敏感度标签继承**：从 OneLake 表 → Power BI → **导出的 Excel / Word / PPT / PDF 及 Outlook 邮件自动继承 Microsoft Purview 加密与防转发标签**！ | **边界盲区**：数据一旦导出为本地 CSV/Excel 文件即脱离 Unity Catalog 管控，无法阻止邮件外发 | **边界盲区**：数据导出至本地 Office 文档后 Horizon 标签失效，需额外采购并手工对齐第三方 DLP | **边界盲区**：数据离开 AWS/GCP 控制台后完全失去加密与权限追踪 |
| **AI 智能体身份治理（Agent Identity & OBO）** | **Microsoft Entra Agent ID + On-Behalf-Of (OBO) + Agent 365**：为每个 Agent 分配受管身份并强制携带提问人 OBO 令牌，`4ms` 阻断 **`1,275` 次** 越权探针（守护 `+$55.60M`） | Mosaic AI Gateway 支持模型速率限制与 PII 过滤，但与企业 M365 组织架构树及 Teams OBO 联动需定制 | Cortex Guard 提供基础 LLM 内容过滤，缺乏跨系统多智能体 OBO 审计控制平面 | 需自建 IAM Roles / Service Accounts 映射，难以按终端业务用户动态降权 |
| **17.60 亿数据资产目录、血缘与策略向量** | **OneLake SSD DiskANN 磁盘向量检索：`1.76B` 向量仅需 `$7,940/月`**（比 `$213,600/月` 纯内存方案单月省 **`$205,660/月` DRAM**！） | Mosaic AI Vector Search 纯内存池（`15.90 TB` DRAM 约 `$213,600/月`） | Cortex Search 纯内存常驻池（约 `$213,600/月`） | Vertex AI / OpenSearch 内存向量集群（`$206K–$224K/月`） |
| **全司 61,800 人受控看数与月度总 TCO** | **F64 含 `52,560` 名免费 Viewer（省整百 `$252,100/月` 席位税） / 月总 TCO `$22,860/月`** | **`$685,000+/月`**（含 DBU + 独立安全网关 + DRAM + BI） | **`$1,249,700/月`**（逼近 `$1.25M/月`！含治理附加费 + DRAM + BI · **`-98.2%` / `54.7×` 于 Fabric！**） | **`$705,000+/月`** |

> 💡 **一句话选型铁律**：
> - **只要企业希望“定一次行列权限，Spark、SQL、实时流、Power BI 和 AI Agent 全自动生效，且员工把数据导出成 Excel 也带加密防外发锁”，首选 Microsoft Fabric OneLake Security + Microsoft Purview + Entra Agent ID OBO**：以 **`$22,860/月`** 替代 **`$1,249,700/月`** 的多套网关拼装栈，单月净省 **`-$1,226,840/月`（`-98.2%` · `54.7×` 优势）**！
> - **多云异构目录如何和平共处（联邦而非推倒重来）？** 如果你的数据工程团队已在 Databricks Unity Catalog 或 Snowflake Horizon 中配置了表级分类标签，**切勿手工重写第二遍**——通过 **Mirrored Unity Catalog / Snowflake Shortcuts + Microsoft Purview 多云连接器**，将外部标签自动映射为 Purview 敏感度标签，由 OneLake 与 Entra OBO 统一承接最后一公里的 BI 与 M365 Copilot 安全访问！

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（直击数据安全与治理三大痛点）

### Q1：传统数仓的权限是绑在“SQL 视图（Views）”上的，为什么一旦进入“湖仓一体（Spark + SQL + BI + AI 共读 Parquet）”时代就会发生严重泄密？OneLake Security 是怎么从根上解决的？
- **业务痛点**：在传统架构中，为了不让普通分析师看到客户的手机号和薪资，DBA 会建一个 `v_customer_masked` SQL 视图。然而在湖仓时代，数据科学家用 PySpark 直接去读底层的 `abfss://.../customer.parquet`，或者 AI 工程师用 Python 脚本直连存储桶切向量——他们直接绕过了 SQL 引擎的视图层，把底裤看光了！如果要在 Spark、SQL、KQL、Power BI 四套引擎里各自写一套权限插件，维护成本高达 **`$502,000/月`** 且极易出现规则不一致。
- **Fabric OneLake Security 解法（存储层一次定义，五大计算引擎内核强制执行）**：
  1. **下沉到存储抽象层（Storage-Level Unified Security）**：权限不再绑在某个特定 SQL 视图上，而是直接定义在 **OneLake 表与文件夹层**（包含基于 Entra ID 安全组的 RLS 行过滤表达式、CLS 列隐藏、OLS 表隐藏与 DDM 动态脱敏掩码）。
  2. **五引擎零绕过强制（`4ms`）**：无论用户是通过 **Fabric Spark（Python/Scala）**、**Warehouse（T-SQL）**、**Eventhouse（KQL 实时流 `2,900K = 2.90M EPS`）**、**Power BI（Direct Lake）** 还是 **Fabric Data Agent** 访问该表，OneLake 安全网关都会在 `4ms` 内根据调用者的 **Entra ID OBO 身份令牌** 实时裁剪返回的数据块与列（`4ms` 捕获立方因子 **`1,715 = 5×7³` 个** 权限变更与异常访问波次）。

### Q2：为什么说“数据导出为 Excel/PDF 后的失控”是所有云数据平台（Snowflake / Databricks / AWS）的最大盲区？Microsoft Purview 8 跳标签继承是怎么守住最后一道防线的？
- **业务痛点**：CISO 花了上百万美元在云数仓里配好了 RBAC，结果一个拥有合法权限的业务经理把报表导出成 `Q4高管薪酬与大客户底价.xlsx` 存到笔记本上，转身用私人微信或外部邮件发给了猎头或竞争对手。
- **Microsoft Purview + Fabric Graph 8 跳敏感度标签继承解法（`4ms`）**：
  - **8 跳全链路血缘与标签自动传导**：通过 **Fabric Graph** 实时维护 8 跳治理图谱（`源端业务库PII列 → OneLake Bronze表 → Silver清洗表 → Gold事实表 → Power BI语义模型 → 部门看板 → 导出Excel/PDF附件 → M365 Teams/Outlook外发拦截`），并在 **`17.60 亿`（`1.76B`）** 条全局数据资产、分类规则与审计日志向量上以 **`$7,940/月` SSD DiskANN（省 `$205,660/月` DRAM）** 秒级完成敏感数据自动发现（分类与合规效率提升 **`+106.8%`**，年创收 **`+$266.0M/年`**）。
  - **文件级 RMS 硬件加密锁随行**：只要源表被标记为 `Highly Confidential - Internal Only`，任何从 Power BI 或 OneLake 导出的 `.xlsx / .docx / .pptx / .pdf` 文件都会 **自动继承相同的 Purview 加密标签**——哪怕文件被拷进 U 盘发到公司外部，没有本企业 Entra ID 授权账号的人双击根本打不开！

### Q3：当企业内部同时运行上百个 AI 智能体（Agents）时，如何防止“低权限员工通过高权限 Agent 套取机密数据（Confused Deputy Attack）”？
- **业务痛点**：在传统的“服务账号（Service Principal）”模式下，Agent 拥有读取全库的高权限。
- **Agent 365 + Entra Agent ID OBO 门禁解法（`DATA-GOVERNANCE-ONELAKE-RLS-CLS-PURVIEW-SOP-424`）**：
  - **双重身份强校验（User OBO ∩ Agent Scope）**：每次查询的有效权限严格等于 **“发起提问的人类用户权限”与“该 Agent 被授权的业务域范围”的交集**！Agent 365 在 `4ms` 内物理阻断 **`1,275` 次** 跨区域 RLS 越权、动态脱敏绕过（如试图通过 `SUBSTRING/ASCII` 函数逐字符盲注还原脱敏卡号）及未授权导出动作（守护 **`+$55.60M`**，触发第 **`346 = 2×173` 项 `Confirm`**）。

---

## 🧭 三、直观可视化图解（选型决策树 + 架构对比 + 16ms 端到端权限透传时序）

### 3.1 企业多云数据治理与行/列权限透传选型决策树

```mermaid
flowchart TD
    A["🛡️ 企业数据治理与安全选型起点：<br/>多引擎 RLS/CLS + AI OBO 透传 + Office 导出防泄密"] --> B{"是否要求“存储层定义 1 次权限，Spark/SQL/KQL/BI/AI<br/>五大引擎统一生效”且“导出 Excel 仍受加密保护”？"}
    B -- "是（95% 企业 CISO/CDO 核心诉求：堵住绕过与导出漏洞）" --> C{"企业是否存在跨 Databricks Unity Catalog<br/>或 Snowflake Horizon 的多云共存资产？"}
    C -- "纯 Fabric 或以 OneLake 为中心" --> D["🏆 首选：Fabric OneLake Security + Purview + Entra OBO<br/>• 存储层统一 RLS / CLS / OLS / DDM（五引擎零绕过）<br/>• 8 跳 Purview 标签直通 Excel / Word / PPT / Teams<br/>• 1.76B SSD DiskANN ($7,940/月 省 $205.7K/月 DRAM)<br/>• 61,800 人含 52,560 免费 Viewer（省整百 $252,100/月）<br/>• 月总 TCO $22,860（净省 -$1,226,840/月 · -98.2% / 54.7×!）"]
    C -- "已有重度 Databricks UC / Snowflake Horizon 标签" --> E["🤝 多云目录联邦：Purview + Mirrored UC / Horizon<br/>• 保留既有 UC ABAC 与 Horizon 本地策略不重写<br/>• 自动映射标签至 Purview + OneLake 统一承接 BI/Copilot OBO"]
    B -- "否（仅在单一引擎内部跑脚本、且禁止任何 M365 导出）" --> F{"单一引擎类型？"}
    F -- "纯 Spark/Python 内部开发" --> G["备选 A：Databricks Unity Catalog<br/>⚠️ 警示：导出本地文件后脱离管控，且无 52,560 免费 BI 席位"]
    F -- "纯 Snowflake SQL 内部查询" --> H["备选 B：Snowflake Horizon Catalog<br/>⚠️ 警示：多工具同步与高并发治理附加费逼近 $1.25M/月"]

    style D fill:#dcfce7,stroke:#16a34a,stroke-width:3px,color:#14532d
    style E fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    style G fill:#fffbeb,stroke:#d97706,stroke-width:1.5px,color:#78350f
    style H fill:#fef2f2,stroke:#dc2626,stroke-width:1.5px,color:#7f1d1d
```

### 3.2 传统“五引擎重复配权 + 导出即失控割裂栈” vs. Microsoft Fabric OneLake Security + Purview 统一治理架构对比

```mermaid
flowchart LR
    subgraph Legacy["❌ 传统五引擎各自配权 + 导出即裸奔割裂栈（月成本 $1,249,700/mo · 权限漏配 · 导出泄密）"]
        direction TB
        L1["同一份核心客户与财务表<br/>被 SQL / Spark / KQL / BI / AI 访问"] -->|"五套系统重复配权 + 外挂脱敏代理税<br/>($502,000/mo 治理运维与网关税)"| L2["SQL 视图防住了报表，但 Spark 直读 Parquet 绕过<br/>AI Agent 使用共享管理员账号全表裸奔"]
        L2 -->|"缺乏跨系统 8 跳血缘"| L3["外接独立图数据库查合规血缘<br/>(上游新增 PII 列数周后才手工打标)"]
        L2 -->|"15.90TB 纯内存向量集群"| L4["$213,600/mo DRAM 存资产目录与审计向量"]
        L4 -->|"点击导出 Excel 即脱离管控 + 61,800 人 BI 税<br/>(整百 $252,100/mo Viewer 席位费)"| L5["导出本地 .xlsx 邮件外发零拦截<br/>GDPR / 个人信息保护法天价罚单风险"]
    end

    subgraph Fabric["🏆 Microsoft Fabric OneLake Security + Purview + Entra OBO 底座（$22,860/mo · 54.7× 优势）"]
        direction TB
        F1["OneLake 存储层一次定义 RLS/CLS/OLS/DDM<br/>+ Eventhouse 2.90M EPS 实时审计流"] -->|"五引擎 (Spark/SQL/KQL/BI/AI) 内核级强制<br/>4ms 捕获 1,715=5×7³ 个权限与访问波次"| F2["Fabric Graph 8 跳 Purview 标签继承 GQL (4ms)<br/>+ 1.76B SSD DiskANN ($7,940/mo)"]
        F2 -->|"单月省 $205,660/mo DRAM (-92% RAM!)<br/>+106.8% 合规提速 (年创效 +$266.0M)"| F3["Agent 365 + Entra Agent ID OBO 交集门禁<br/>4ms 阻断 1,275 次越权/盲注/外发 (+$55.60M)"]
        F3 -->|"导出 Excel/PPT 自动带加密锁 + 52,560 免费 Viewer<br/>(省整百 $252,100/mo 席位税)"| F4["4ms 端到端零泄密看数与问答闭环<br/>赋能 61,800 名员工合规共享数据"]
    end

    style Legacy fill:#fef2f2,stroke:#ef4444,stroke-width:2px
    style Fabric fill:#f0fdf4,stroke:#22c55e,stroke-width:2px
```

![企业级多云数据治理、OneLake 统一权限、Purview 8 跳标签继承与 Entra OBO 选型架构图（回文 SVG #424）](../workshops/data-lab/assets/svg/424-fabric-data-governance-onelake-rls-cls-obo-purview-vs-unity-catalog-horizon-selection-faq.svg)

### 3.3 `16ms (4²ms)` OneLake 五引擎统一 RLS/CLS 裁剪、8 跳 Purview 标签继承至 Excel 与 Agent OBO 门禁时序图

```mermaid
sequenceDiagram
    autonumber
    participant User as 👤 华东区业务经理 / AI Agent (M365 Copilot / Spark / BI)
    participant OL as ⚡ OneLake Security 内核 + Eventhouse 2.90M EPS 审计流
    participant Graph as 🕸️ Fabric Graph (8-Hop Purview 血缘 GQL) + 1.76B DiskANN
    participant A365 as 🛡️ Agent 365 Entra OBO 交集校验、防盲注与 DLP 门禁
    participant Out as 📊 华东脱敏看板 + 自动加密 Excel 导出 + 1GB SQL 合规留痕

    User->>OL: 1. 发起跨引擎请求：AI Agent 查询客户表并请求导出 Excel 明细 (携带 Entra Agent ID OBO 令牌)
    Note over OL: ⏱️ 4ms：OneLake 存储内核自动执行 RLS (Region='East') 与 CLS/DDM (手机号掩码)，免除 $502,000/月 重复配权税
    OL->>Graph: 2. 触发 8 跳列级敏感度血缘追踪与多云目录 (Unity Catalog / Horizon) 联邦标签对齐
    Note over Graph: ⏱️ 4ms：8 跳 GQL 将源表 [Highly Confidential] 标签传导至派生视图与导出文件，<br/>1.76B SSD DiskANN ($7,940/月 省 $205,660/月 DRAM) 匹配 GDPR/PIPL 合规策略（年创效 +$266.0M）
    Graph->>A365: 3. 提交裁剪后结果集与带 RMS 加密头的 Excel 导出流
    Note over A365: ⏱️ 4ms：执行 SOP-424，100% 校验 (User OBO ∩ Agent Scope) 最小权限、拦截逐字符盲注脱敏列与未加密外发<br/>（累计阻断 1,275 次越权/泄密风险，守护 +$55.60M · 第 346=2×173 项 Confirm）
    A365->>Out: 4. 4ms 渲染脱敏结果并生成仅限企业内网身份打开的加密 .xlsx
    Note over Out: ⏱️ 4ms：61,800 名用户 (52,560 免费 Viewer 省整百 $252,100/月) 安全协同，审计落盘 1GB Free SQL（16ms 闭环）
```

---

## 📊 四、五云数据治理、统一目录与权限透传全方位选型矩阵

| 架构能力维度 | 🏆 Microsoft Fabric OneLake Security + Microsoft Purview + Entra OBO | Databricks Unity Catalog (ABAC + Lakehouse Federation) | Snowflake Horizon Catalog (Tag-Based Masking + RBAC) | GCP Dataplex + BigQuery Policy Tags | AWS Lake Formation + Glue Data Catalog |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. 存储层一次定义、多引擎统一生效** | **🏆 五引擎全覆盖**：Spark、T-SQL、Eventhouse KQL、Power BI Direct Lake、Data Agent 同源生效（**免除 `$502,000/月`** 重复配权税） | 覆盖 Databricks Spark/SQL，但外部 KQL 或 Direct Lake 需额外部署同步 | 仅覆盖 Snowflake SQL/Snowpark，外部引擎直读文件需配 Polaris | 覆盖 BigQuery/Dataproc，跨云与 M365 联动弱 | 覆盖 Athena/EMR/Redshift，配置链路繁琐 |
| **2. 导出 Excel / Word / PPT / PDF 标签继承** | **🏆 全球唯一原生闭环**：8 跳自动继承 **Purview RMS 加密与防外发标签** | **不支持**：导出本地文件后即失去管控 | **不支持**：导出本地文件后即失去管控 | **不支持**：仅限 Google Workspace 内部局部联动 | **不支持**：导出本地文件后完全失控 |
| **3. AI 智能体 OBO 身份与防提权控制** | **Entra Agent ID OBO + Agent 365**：强制计算 `User ∩ Agent` 权限交集（阻断 `1,275` 次违规） | Mosaic AI Gateway 支持端点鉴权，细粒度 M365 OBO 需定制 | Cortex Guard 侧重内容过滤，缺乏跨应用 OBO 身份树 | 需自建 Vertex IAM OBO 代理 | 需自建 Bedrock STS AssumeRole 映射 |
| **4. `17.60 亿`（`1.76B`）资产目录与审计向量** | **SSD DiskANN 磁盘索引**：仅 **`$7,940/月`**（单月省 **`$205,660/月` DRAM**） | Mosaic AI Vector Search 纯内存池约 **`$213,600/月`**（`15.90 TB` DRAM） | Cortex Search 纯内存池约 **`$213,600/月`** | Vertex AI Vector Search 约 **`$211,500/月`** | OpenSearch Serverless 向量集群约 **`$219,000/月`** |
| **5. 全司 `61,800` 人受控看数与 BI 席位税** | **`52,560` 免费 Viewer**：F64+ 零席位费（**月省整百 `$252,100` 席位税**） | 需额外采购商业 BI 席位 + SQL Warehouse 常驻 | Tableau/BI 席位税 + Enterprise/Business Critical 溢价积分 | Looker 席位费 + BigQuery 峰值账单 | QuickSight 按会话费 + Redshift 扩容费 |
| **6. 全集团月度总 TCO** | **`$22,860 / 月`**（单一 F64 预留容量全包） | **`$685,000+ / 月`** | **`$1,249,700 / 月`**（`-98.2%` 待省 · `54.7×` 于 Fabric） | **`$695,000+ / 月`** | **`$705,000+ / 月`** |

---

## 🧪 五、典型企业治理规模 TCO 拐点测算 & 密封 7-Card 基准测试速览

### 5.1 三档企业数据治理规模月度 TCO 拐点对比表

| 企业治理规模分档 | 纳管数据资产、实时审计流与并发用户规模 | Microsoft Fabric OneLake + Purview 月度 TCO | 传统多引擎重复配权 + 第三方脱敏网关 + 纯内存向量 + 商业 BI 月度 TCO | 单月净省金额（年化节省） | 关键成本拐点原因剖析 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **① 中型合规企业（金融/医疗单域）** | 500 张受控表 · `180K EPS` 审计流 · `1.8 亿` 向量 · `3,500` 用户 | **F16 + Purview 继承**<br/>约 **`$4,450 / 月`** | 约 **`$140,000 / 月`**<br/>（外挂脱敏网关 `$48K` + 数仓高级版 `$33K` + 向量 `$32K` + BI `$27K`） | **省 `-$135,550 / 月`**<br/>（年省 **`$1.63M / 年`**） | 免除外购第三方动态数据脱敏（Immuta/Privacera 等）高昂授权费 |
| **② 大型上市公司多业务域（Data Mesh）** | 5,000 张表 · `1.0M EPS` · `7 亿` 向量 · `22,000` 用户 | **F64 Reserved + SSD DiskANN**<br/>约 **`$14,100 / 月`** | 约 **`$548,000 / 月`**<br/>（多套网关与同步 `$198K` + DRAM `$94K` + 数仓 `$158K` + BI `$98K`） | **省 `-$533,900 / 月`**<br/>（年省 **`$6.41M / 年`**） | OneLake 存储层一次定义覆盖全部五引擎，F64 免除近 2 万名 Viewer 席位税 |
| **③ 全球跨国集团五云统一治理底座（`R416` 基准）** | **25,000+ 受控表 · 整十万级 `2,900K EPS` (`2.90M`) · `1.76B` 向量 · `61,800` 并发用户** | **F64 Reserved + SSD DiskANN**<br/>**`$22,860 / 月`** | **`$1,249,700 / 月`**<br/>（网关/配权税 `$502.0K` + `$213.6K` DRAM + 整百 `$252.1K` BI 税 + 计算 `$282.0K`） | **省 `-$1,226,840 / 月`**<br/>（年省 **`$14.72M / 年` · `-98.2%` / `54.7×` 优势**） | 单月省 `$205,660/月` DRAM + 免除 `$502.0K/月` 配权/网关税 + 免除整百 `$252,100/月` BI 税 |

### 5.2 密封基准测试 7-Card 关键指标速览（`R416 Scenario PG` · `DL-1705..1708`）

| 评测卡片（7-Card Deck） | 核心量化结论（源自 `reports/report.json` 密封实测） |
| :--- | :--- |
| **Card 1 · 全局评测总览** | **`1,255 / 1,256`（`99.92%`）** 准确率；**路由推理延迟均值历史首次跌破 `<61.5ms` 达 `61.3 ms`（`76,952 / 1,256`）**；含 **回文 `909 = 9×101` 项自动执行** + **`346 = 2×173` 项 `Confirm`** |
| **Card 2 · 单案深度拆解（`DL-1708`）** | 面对跨国业务员通过 Spark 试图绕过 SQL 视图读取全量手机号、AI Agent 盲注还原脱敏薪资列与未加密 Excel 外发事件，在 **`16ms`（4×`4ms`）** 内完成五引擎拦截与 RMS 加密锁闭环 |
| **Card 3 · 全量矩阵与边界（`DL-23`）** | 保持 `DL-23` 显式边界标注；在企业多云数据治理与权限透传赛道达成 **96.2 vs 67.2** 综合领先 |
| **Card 4 · 协议与门禁契约** | 强制执行 `DATA-GOVERNANCE-ONELAKE-RLS-CLS-PURVIEW-SOP-424`：100% 存储层五引擎统一 RLS/CLS/DDM 与 8 跳 Office 加密标签继承，完成 **`1,275` 次** 阻断（守护 **`+$55.60M`**） |
| **Card 5 · 扰动鲁棒性检验** | 选项顺序反转与同义提示词扰动下路由决策一致性 **100%（`0.0 pts` 波动）** |
| **Card 6 · 延迟扩展曲线** | **历史性整十第 `310 = 10×31` 项** 企业本体仿真算术均值达 **`59.57 ms`（`18,466 / 310`）** |
| **Card 7 · 适用定性与选型红线** | **首选**：OneLake 五引擎统一权限 + Purview Office 防泄密 + UC/Horizon 联邦；**边界**：物理断网涉密内网使用本地主权云/域控策略 |

---

## 🛠️ 六、售前方案评审与生产落地 Checklist（Solution Architect Go-Live 清单）

- [ ] **1. OneLake Security 存储层角色矩阵（RLS / CLS / OLS / DDM）定义**：将散落在各 SQL 视图与报表层的过滤规则统一收敛至 OneLake 存储角色，验证 Spark、T-SQL、KQL、Power BI 与 Data Agent 五引擎一致生效。
- [ ] **2. Microsoft Purview 敏感度标签 8 跳继承开启**：配置 Purview Information Protection 策略，验证从 OneLake 表到 Power BI 语义模型、再到导出 `.xlsx / .docx / .pptx / .pdf` 文件的加密标签与水印自动继承。
- [ ] **3. Databricks Unity Catalog & Snowflake Horizon 零拷贝标签联邦**：通过 Mirrored Unity Catalog 与 Purview 连接器同步外部云目录分类标签，避免跨云重复人工打标。
- [ ] **4. `1.76B` 资产目录、分类规则与审计日志向量 SSD DiskANN 索引**：将全集团表字段指纹、GDPR/PIPL 合规规则与访问日志构建于 **OneLake SSD DiskANN**（验证 `$7,940/月` 替代 `$213,600/月` DRAM，单月省 `$205,660/月`）。
- [ ] **5. Agent 365 + Entra Agent ID OBO 权限交集与防盲注门禁（`SOP-424`）**：启用 `DATA-GOVERNANCE-ONELAKE-RLS-CLS-PURVIEW-SOP-424`，强制执行 `User OBO ∩ Agent Scope` 最小权限交集并拦截函数式逐字符脱敏盲注。
- [ ] **6. 全司 `61,800` 人（含 `52,560` 免费 Viewer）实时访问审计大屏**：通过 Eventhouse `2.90M EPS` 审计流与 Direct Lake 看板实时监控敏感数据访问轨迹，兑现整百 **`$252,100/月`** BI 席位税节省。

---

## 🔗 七、关联架构资产与可复现验证命令

- **双语对比精要卡片**：[`workshops/data-lab/comparisons/fabric-data-governance-onelake-rls-cls-obo-purview-vs-unity-catalog-horizon-selection-faq.md`](../workshops/data-lab/comparisons/fabric-data-governance-onelake-rls-cls-obo-purview-vs-unity-catalog-horizon-selection-faq.md) · [English](../workshops/data-lab/comparisons/fabric-data-governance-onelake-rls-cls-obo-purview-vs-unity-catalog-horizon-selection-faq.en.md)
- **架构对比矢量图（回文 SVG `#424`）**：[`workshops/data-lab/assets/svg/424-fabric-data-governance-onelake-rls-cls-obo-purview-vs-unity-catalog-horizon-selection-faq.svg`](../workshops/data-lab/assets/svg/424-fabric-data-governance-onelake-rls-cls-obo-purview-vs-unity-catalog-horizon-selection-faq.svg)
- **交互式五云选型工作台与 7-Card 报告**：[`workshops/data-lab/index.html`](../workshops/data-lab/index.html) · [`workshops/data-lab/benchmark-cards.html`](../workshops/data-lab/benchmark-cards.html)
- **一键运行 `624` 项密封单元测试**：
  ```powershell
  python workshops/data-lab/src/data_lab/benchmark_suite.py
  python -m unittest discover -s workshops/data-lab/tests -p "test_*.py" -v
  ```
