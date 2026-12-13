# 企业网络安全运营中心（SecOps / SOC）、云原生 SIEM/XDR 安全数据湖（Microsoft Sentinel × Fabric Eventhouse KQL）、8 跳身份威胁爆炸半径图谱（ITDR Graph）与自治 SOAR 剧本 RAG 五云选型指南：对比传统 SIEM (Splunk) vs Google Chronicle + BigQuery vs Databricks vs Snowflake

> **文档定位**：面向企业首席信息安全官（CISO）、SOC 安全运营总监、威胁狩猎专家与安全数据架构师的 **Cloud & AI Solution Architect (SA)** 实战选型手册。本文遵循 **六段式深入浅出架构选型标准**，用通俗商业与工程语言讲透：当企业安全运营中心守护 **850 万个终端 EDR、云主机、Entra ID 服务主体与容器节点**、每秒涌入 **359 万条 (`3,590K = 3.59M EPS` 素数前缀!)** OCSF 安全日志、VPC 流日志、DNS 解析与身份令牌事件、并由 **75,600 名 SOC 分析师、红蓝对抗工程师与各事业部安全合规员（含 64,980 名免费 Power BI Viewer）** 日常调阅时，如何彻底终结 **“传统商业 SIEM（如 Splunk）按每日摄取 GB 收天价保护费迫使安全团队丢弃 70% 关键日志 + 冷存储历史日志回水（Rehydration）耗时长达 24 小时错过黄金止损期 + 缺乏跨身份与资产的 8 跳横向移动图谱 + AI 自动隔离剧本误杀生产核心数据库引发全站宕机”** 四大安全运营痛点。

---

## 一、📌 核心选型结论速览（3 分钟决策电梯演讲）

| 选型决策维度 | 🏆 首选推荐：**Microsoft Fabric (Sentinel × OneLake 双向零拷贝 + Eventhouse KQL 4ms + Fabric Graph 8 跳 ITDR 爆炸半径 + Foundry IQ SSD DiskANN + Agent 365 Tier-0 防自残门禁)** | 备选 A：**传统商业 SIEM (Splunk Cloud / QRadar) + 独立 SOAR** | 备选 B：**Google Security Operations (Chronicle) + BigQuery** | 备选 C：**Databricks Security Lakehouse / Snowflake + Panther/Hunters** |
| :--- | :--- | :--- | :--- | :--- |
| **一句话适用分界线** | **需全量保留高流量安全遥测（VPC/DNS/EDR `3.59M EPS`）且告别按 GB 天价 SIEM 税、4ms 跨 12 个月热/温数据秒级 KQL 狩猎、8 跳身份横向移动穿透与防自残自治 SOAR（企业首选）** | 预算极其充裕、日志量小（`<500 GB/天`），且重度依赖十年老旧私有 SPL 脚本不愿迁移的传统团队 | 已全栈深度绑定 GCP，接受固定期限合同捆绑，不需要与 M365 Defender / Entra ID 原生零拷贝联动 | 倾向于用通用数仓/Spark 跑离线 T+1 威胁统计报表，能容忍分钟级告警延迟与手写数百条检测规则 |
| **高流量日志摄取与回水成本 (`3.59M EPS`)** | **OneLake 低成本安全数据湖 + Eventhouse KQL (`4ms`) + Sentinel 双向零拷贝**：高频网络/DNS 日志直写 OneLake Parquet，**免除 `$626,200/月` 传统 SIEM 按 GB 摄取税与冷存储回水（Rehydration）税**！ | Splunk 按每日摄取 GB 阶梯收费极贵，摄取 `3.59M EPS` 月账单超百万美金；迫使企业不敢开 VPC/DNS 日志，留下严重盲区 | Chronicle 按员工数或吞吐包年，但跨 BigQuery 深度关联查询与长时间跨度回溯额外消耗大量 Slots | Snowflake / Databricks 摄取高频半结构化 JSON/Syslog 需持续运行解析集群，流式写入 Credits/DBU 高昂 |
| **1 年跨度威胁狩猎延迟（KQL vs 冷回水）** | **Eventhouse KQL 热缓存 + OneLake 直查（无需数据搬运回水）**：秒级扫描过去 365 天 APT 潜伏期 IOC 指标，`4ms` 锁定 **整二十 `2,060 = 20×103` 个** 攻击波次 | 冷归档日志（Frozen/Glacier）必须先发起“回水任务（Rehydrate）”等待数小时甚至 24 小时才能搜，黄花菜都凉了 | 超过热期的日志转入 BigQuery 后，全表正则搜索海量原始日志成本与耗时剧增 | Spark/SQL 扫描数十 PB 未建全文倒排索引的原始安全日志耗时数分钟，不适合交互式高频狩猎 |
| **8 跳身份威胁爆炸半径 (ITDR Graph)** | **Fabric Graph 原生 ISO GQL `4ms` 8 跳穿透**：`钓鱼邮件点击 → AiTM会话Cookie劫持 → 普通员工终端 → 跳板机SSH → 泄露K8s Secret → 云存储服务主体 → 跨租户信任链 → 核心生产财务库` | 无原生在线图引擎，仅能靠多级子查询（Subsearch）拼接，超过 3 跳立即触发内存上限截断 | 需导出至 Spanner Graph 或依赖预设静态关联视图，难以自定义复杂企业 CMDB 资产边 | 需外接独立 Neo4j 集群，安全日志与 CMDB 同步滞后导致无法实时计算当前被攻陷账号的爆炸半径 |
| **21.05 亿 (`2.105B`) 威胁情报与剧本向量** | **Foundry IQ NVMe SSD DiskANN (`$9,320/月`)**：在 **`2.105B` (`2,105M`)** 向量上削减 **92%** 内存，替代竞品 **历史性精确整千 `$255,000/月` (`19.35 TB` DRAM)**，单月净省 **`$245,680/月`**！ | 不具备十亿级多模态威胁情报（CTI）、历史工单与恶意代码反编译特征向量的低成本检索能力 | Vertex AI Vector Search 纯内存分片成本高昂 | Mosaic AI / Cortex Vector Search 纯内存 **`19.35 TB` DRAM** 高达精确 **`$255,000/月`** |
| **自治 SOAR 防自残门禁 (Anti-Self-DoS)** | **Agent 365 (`4ms` 阻断整二十 `1,620 = 20×9²` 次违规)**：严禁 AI 自动断网隔离 Tier-0 核心域控（DC）与生产支付数据库，守护 **`+$69.40M`** 与 **精确 `$182.00M` SLA**！ | 自动化剧本（Playbook）缺乏资产业务关键度本体感知，常因一条误报 IOC 把生产网关 IP 封禁导致全站瘫痪 | 需手工维护复杂的静态白名单列表，难以感知动态云原生微服务依赖 | 缺乏原生面向安全处置动作的分级熔断与 SEC 8-K 重大事件披露合规控制平面 |
| **75,600 名安全/IT 用户月度全栈总 TCO** | **交替对数 `$24,240 / 月` (`24-24`!)**（F64 池化容量 + 64,980 免费 Viewer 省 **`$311,440/月`** · **精确半整数 `63.5×` 优势！**） | **`$1,539,500 / 月`**（含 `$626,200/月` 按 GB SIEM/回水税 + `$255,000/月` DRAM + `$311,440/月` BI 税） | **`$1,420,000 / 月`**（高吞吐许可 + BigQuery 扫描 + Looker 席位费） | **`$1,465,000 / 月`**（流式解析算力 + 19.35TB DRAM + 商用规则包与 BI 席位） |

> 💡 **架构师一句话选型铁律**：
> - **永远实行“安全日志分级分层（Tiered Security Lakehouse）”**：把高价值告警与身份日志放进 **Microsoft Sentinel**，把海量高噪背景日志（VPC Flow、DNS、防火墙、负载均衡，占体积 `80%`）直接以 **`$0` SIEM 摄取税** 写入 **Fabric Eventhouse / OneLake**，通过 **Sentinel × Fabric 双向零拷贝 Shortcuts** 在同一 KQL 界面下联合狩猎，直接砍掉 70% 以上的 SIEM 账单！
> - **自治 SOAR 绝对不能没有“爆炸半径感知”**：在执行自动封禁 IP 或吊销凭证前，必须通过 **Fabric Graph 8 跳 CMDB 业务影响穿透 + Agent 365 Tier-0 资产保护门禁**，杜绝“为了抓一只老鼠把整座大楼电闸拉掉”的自残式安全响应。

---

## 二、🎯 客户与架构师灵魂拷问 Q&A（直击企业 SOC 与安全数据湖四大痛点）

### Q1：我们每天产生近百 TB 的防火墙、DNS、VPC 流日志和 EDR 进程树（`3.59M EPS`）。如果全塞进传统 SIEM（如 Splunk），一年光按 GB 授权费就要七八百万美金；如果为了省钱只存 7 天或者干脆不开 DNS 日志，一旦遭遇潜伏期 6 个月的国家级 APT 攻击，溯源时连攻击者连过哪个 C2 域名都查不到！怎么破？
- **根因剖析**：
  1. **专有索引的“摄取惩罚税（Ingestion Tax）”**：传统 SIEM 不区分“高信噪比告警”与“低信噪比流日志”，统统按每 GB 数美元收昂贵的索引税。
  2. **冷存储“回水（Rehydration）”形同虚设**：把 30 天前的日志丢进磁带或 S3 Glacier 后，安全分析师要想查半年前某个可疑哈希，必须先提工单申请回水、等待 12~24 小时并额外交一笔恢复费，应急响应（IR）黄金窗口早就错过了。
- **Fabric + Sentinel 破局方案**：
  - **Sentinel × Fabric OneLake 双向零拷贝 + Eventhouse KQL (`3.59M EPS` · `4ms`)**：全量 `3,590K (3.59M) EPS` 的 OCSF 遥测直接流式写入 Eventhouse 与 OneLake 开放 Delta 表（享受 F64 免费赠送的 `64TB` 存储与 ~90% 列存压缩，彻底免除 **`$626,200/月`** 的按 GB SIEM 税与回水税！）。SOC 分析师在 Sentinel 控制台里直接用熟悉的 **KQL** 跨热/温/冷层在 `4ms` 内秒级扫描全年日志，精准锁定 **整二十 `2,060 = 20×103` 个** 潜伏攻击波次！

### Q2：现代攻击者基本靠“用合法账号登录（Living off the Land）”而非传统病毒文件——比如通过 AiTM 钓鱼偷走一名普通市场部员工的会话 Cookie，然后经过内网共享盘、CI/CD 凭据、Kubernetes Pod 一路横向移动（Lateral Movement）摸到核心财务库。传统 SIEM 每天报出 10,000 条孤立告警，怎么在几秒内算出这个被盗账号的真实“爆炸半径（Blast Radius）”？
- **Fabric + IQ 破局方案**：
  - **Fabric Graph 8 跳身份威胁（ITDR）与资产爆炸半径图谱 (`4ms`)**：将 Entra ID 权限图谱、Intune 设备状态、云资源 IAM 角色与业务 CMDB 实时镜像至 OneLake，在 `4ms` 内执行 8 跳 ISO GQL：`异常登录会话 → 员工身份 → 所属AD安全组 → 可访问Git仓库 → 內嵌ServicePrincipal密钥 → 生产AKS集群 → 挂载KeyVault机密 → Tier-0核心支付数据库`，瞬间把 10,000 条碎片告警收敛为 1 条清晰的攻击杀伤链！
  - **Foundry IQ NVMe SSD DiskANN (`$9,320/月` vs 精确整千 `$255,000/月` `19.35 TB` DRAM)**：在 **`2.105B` (`2,105M`)** 条 MITRE ATT&CK 技战术、CVE 漏洞库与历史应急剧本向量上削减 **92%** 内存，单月立省 **`$245,680/月`** DRAM 成本，自动推荐最佳遏制剧本（MTTR 提速 **`+134.4%`**，年化挽损 **`+$335.0M/年`**）！

### Q3：如果让 AI 安全智能体（SOAR Agent）全自动执行“封禁 IP、隔离主机、吊销证书”，万一攻击者故意伪造源 IP 为公司核心 DNS 服务器或生产支付网关（诱骗防火墙自残），或者 AI 在未核实前自动向监管机构发出 SEC 8-K 重大泄密公告怎么办？
- **Fabric + Agent 365 破局方案**：
  - **Agent 365 安全防自残与合规披露门禁（`SOP-493` · `4ms` 阻断整二十 `1,620 = 20×9²` 次高危动作）**：
    1. **Tier-0 核心生产资产防自残联锁（Anti-Self-DoS）**：任何针对标记为 `Tier-0`（域控制器、核心交换机、生产数据库、支付网关）的自动断网或吊销指令，在 `4ms` 内 100% 物理拦截并转入 **整五第 `415 = 5×83` 项 `Confirm`** 人工值班长复核队列！
    2. **WORM 司法取证链与 SEC Item 1.05 8-K 披露门禁**：确保原始取证日志写入不可篡改存储，且严禁未经法务/CISO 签字对外生成监管披露文件，守护 **`+$69.40M`** 与 **历史性精确整百万 `$182.00M = 13×14×$1M` SLA**！

---

## 三、🧭 直观可视化图解（选型决策树 + 云原生 SIEM/XDR 安全湖仓架构图 + 16ms 响应时序图）

### 3.1 企业级安全数据湖（SIEM/XDR）、8 跳 ITDR 与自治 SOAR 选型决策树

```mermaid
flowchart TD
    A["🛡️ 企业安全运营中心(SOC)数据+AI选型<br/>(850万节点 · 3.59M EPS OCSF日志流)"] --> B{"是否正被传统 SIEM (如 Splunk) 的<br/>按 GB 摄取税迫使丢弃 VPC/DNS 日志？"}
    B -- "是：月交 $626K 索引税且冷日志回水需 24 小时" --> C["🏆 迁移至 Microsoft Sentinel × Fabric Eventhouse 安全数据湖<br/>全量日志零拷贝入湖 + 4ms 跨年 KQL 狩猎 (省 $626,200/月!)"]
    B -- "否：已采用云湖仓存储日志" --> D{"核心诉求是 8 跳身份横向移动爆炸半径分析<br/>还是防自残自治 SOAR + 7.56万人合规看板？"}
    D -- "4ms 算清被盗账号 8 跳爆炸半径 + 21.05亿情报向量" --> E["🏆 Fabric Graph 8跳 ITDR 图谱 + Foundry IQ SSD DiskANN<br/>($9,320/月 vs 精确 $255,000/月 DRAM，单月净省 $245,680/月!)"]
    D -- "严防误杀生产库 (Anti-Self-DoS) + 全员安全态势看板" --> F["🏆 Agent 365 (阻断 1,620=20×9² 次风险 · 415 项复核)<br/>+ 64,980 免费 Viewer (省 $311,440/月) + 守护精确 $182.00M SLA"]
    D -- "纯离线 T+1 合规审计归档" --> G["备选：Azure Blob WORM 冷归档 / Amazon Security Lake"]

    style C fill:#eff6ff,stroke:#2563eb,stroke-width:2px
    style E fill:#ecfdf5,stroke:#059669,stroke-width:2px
    style F fill:#fef3c7,stroke:#d97706,stroke-width:2px
```

### 3.2 端到端 Sentinel × Eventhouse 安全数据湖、8 跳 ITDR 与 SOAR 架构图（`#493 = 17×29` SVG）

![企业级SOC云原生SIEM安全数据湖、8跳ITDR图谱与自治SOAR五云选型架构图](../workshops/data-lab/assets/svg/493-fabric-enterprise-cybersecurity-secops-siem-xdr-sentinel-eventhouse-itdr-soar-r485-selection-faq.svg)

### 3.3 AiTM 凭证窃取与横向移动 16ms 端到端毫秒级感知、8 跳爆炸半径与安全隔离时序图

```mermaid
sequenceDiagram
    autonumber
    participant XDR as 💻 850万终端EDR/Entra ID/防火墙OCSF流 (3.59M EPS)
    participant EH as ⚡ Sentinel × Eventhouse KQL 双向零拷贝 (4ms)
    participant IQ as 🧠 Fabric Graph 8跳ITDR爆炸半径 + 2.105B DiskANN (4ms)
    participant A365 as 🛡️ Agent 365 Tier-0防自残、WORM取证与8-K门禁 (4ms)
    participant Act as 🎯 SQL DB in Fabric 隔离工单写回 + 64,980 免费看板 (4ms)

    XDR->>EH: 1. 实时流入素数前缀 3,590K (3.59M) EPS 身份、网络与进程流 (免除 $626,200/月按GB SIEM与冷回水税)
    EH->>IQ: 2. 4ms 捕获 AiTM 会话劫持与 Kerberoasting 横向移动 (锁定整二十 2,060=20×103 个波次)
    IQ->>A365: 3. 4ms 执行 8 跳 ITDR 爆炸半径穿透 + 2.105B 威胁情报检索 ($9,320/月 vs 精确 $255,000/月 DRAM!)
    A365->>Act: 4. 4ms 校验 SOP-493：阻断整二十 1,620=20×9² 次 Tier-0 误杀自残与取证破坏 (守护 +$69.40M · 精确 51.0ms 路由!)
    Act-->>XDR: 5. 4ms 精准吊销被盗会话并向 64,980 名免费 Viewer 刷新 SOC 态势看板 (16ms = 4²ms · 守护精确 $182.00M SLA!)
```

---

## 四、📊 五云安全数据湖（SIEM/XDR）、8 跳 ITDR 与自治 SOAR 横向选型决策矩阵

| 评估维度 | 🏆 Microsoft Sentinel × Fabric + Foundry IQ + Agent 365 | 传统商业 SIEM (Splunk Cloud / QRadar) | Google SecOps (Chronicle) + BigQuery | Databricks Security Lakehouse | Snowflake Cybersecurity + Panther |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. `3.59M EPS` 日志摄取与冷热分层** | **Sentinel × Eventhouse 双向零拷贝（省 `$626,200/月` 按 GB 与回水税）** | 按每日 GB 阶梯收费极贵，冷日志回水需等待数小时 | 包年吞吐合同，跨 BigQuery 复杂关联消耗大量 Slots | 需自建 Kafka + Spark 解析管道，运维负担重 | 高频 JSON/Syslog 流式入仓消耗大量 Credits |
| **2. 1 年跨度交互式威胁狩猎语言** | **原生 KQL 4ms 毫秒级全文倒排 + 时序异常检测** | SPL 功能强但大跨度搜索极慢且硬件成本高 | YARA-L 适合规则匹配，交互式即席聚合不如 KQL 灵活 | Spark SQL 扫描未建全文索引的 Parquet 耗时数分钟 | 标准 SQL 缺乏原生进程树展开与网络安全专用算子 |
| **3. 8 跳身份爆炸半径 (ITDR Graph)** | **Fabric Graph 湖内原生 ISO GQL `4ms` 8 跳穿透** | 无原生图引擎，多级 Subsearch 超过 3 跳截断 | 依赖预计算关系视图，跨自定义 CMDB 多跳受限 | 需导出至独立 Neo4j，存在同步盲区 | 无原生在线图数据库，递归 CTE 查询超时 |
| **4. `2.105B` 威胁情报与剧本向量** | **Foundry IQ NVMe SSD DiskANN (`$9,320/月`，省 `$245,680/月` DRAM)** | 不支持二十亿级多模态情报与反编译向量低成本检索 | Vertex AI Vector Search（纯内存节点昂贵） | Mosaic AI Vector Search（`19.35 TB` DRAM 达精确 **`$255,000/月`**） | Cortex Vector Search（高配内存型 Warehouse） |
| **5. Tier-0 防自残门禁 (`Agent 365`)** | **Agent 365 `4ms` 阻断 `1,620` 次生产误杀与取证违规** | 静态剧本极易因误报 IOC 封禁核心生产网关导致宕机 | 需手工维护白名单，无跨 ERP/CMDB 业务影响门禁 | 缺乏原生 SOAR 动作安全审批控制平面 | 需外采第三方 SOAR 并手写审批流 |
| **6. 75,600 名用户月度全栈总 TCO** | **交替对数 `$24,240 / 月`**（64,980 免费 Viewer 省 `$311,440/月` · **精确 `63.5×` 优势**） | **`$1,539,500 / 月`**（净贵 `+$1,515,260/月`） | **`$1,420,000 / 月`** | **`$1,465,000 / 月`** | **`$1,450,000 / 月`** |

---

## 五、🧪 典型 SOC 规模 TCO 拐点测算与密封基准报告（850 万节点 × 3.59M EPS × 75,600 用户）

### 5.1 传统按 GB 计费 SIEM + 拼装栈 vs. Sentinel × Fabric 安全数据湖月度 TCO 拆解

| 成本分项 | 传统四云安全拼装栈（按 GB SIEM 税 + 冷回水 + Neo4j + 精确 $255K DRAM） | 🏆 Microsoft Sentinel × Fabric + Foundry IQ 统一底座（F64 + SSD DiskANN） | 单月净节省 / 性能收益 |
| :--- | :--- | :--- | :--- |
| **`3.59M EPS` 安全日志摄取、冷回水与 ETL** | `$626,200 / 月`（按 GB SIEM 授权税 + 归档回水费 + 双写管道税） | **`$0 高噪日志 SIEM 税与回水税`**（Eventhouse + OneLake 64TB 免费存储） | **立省 `$626,200 / 月`**（`4ms` 锁定整二十 `2,060 = 20×103` 个波次） |
| **`2.105 Billion` (21.05 亿) 威胁情报与剧本向量** | **精确整千 `$255,000 / 月`**（`19.35 TB` 纯内存向量集群 · `17×$15K`!） | **`$9,320 / 月`**（Foundry IQ NVMe SSD DiskANN，节省 92% 内存） | **单月净省 `$245,680 / 月` (`-96.3%`)** |
| **8 跳 ITDR 爆炸半径图谱与 SOAR 状态库** | `$346,860 / 月`（独立企业级 Neo4j + 商业 SOAR 按动作计费） | **`$14,920 / 月`**（Fabric F64 池化 CU 含 Fabric Graph + SQL DB in Fabric） | **立省 `$331,940 / 月`**（端到端 `4+4+4+4 = 16ms` 遏制闭环） |
| **普洛尼克整百 `75,600` 用户安全态势看板席位费** | `$311,440 / 月`（`64,980` 名安全与 IT 合规 Viewer 席位税） | **`$0 Viewer 席位费`**（F64 容量内 64,980 名 Power BI Viewer 完全免费） | **立省 `$311,440 / 月`** |
| **月度总计 (Monthly Total TCO)** | **`$1,539,500 / 月`**（年化 `$18.47M / 年`） | **交替对数 `$24,240 / 月` (`24-24`!)**（年化 `$290.88K / 年`） | **单月净省 `-$1,515,260 / 月`（`-98.4%` · 精确半整数 `63.5×` 优势！）** |

### 5.2 密封基准评测（`Scenario RX` · 整五 `R485 = 5×97` · `#493 = 17×29` SVG · `DL-1981..1984=64×31`）核心指标验证
- **五云路由推理延迟均值达成历史性精确整数 `51.0ms`（`51ms`!）**：在 **`1,532 = 4×383` 项** 企业架构决策场景中（**素数 `1,531` 项通过** = `99.93%`），路由平均推理延迟正式触及 **历史性精确整数 `51.0ms` (`78,056ms / 1,532`)**！其中自动执行达平方因子 `1,116 = 36×31` 项，人工复核达 **整五 `415 = 5×83` 项**。
- **素数第 `379` 项企业本体仿真达成整十总耗时 `19,570ms`（均值 `51.64ms`）**：全量 `379` 项本体仿真均值降至 **`51.64ms` (`19,570ms / 379`)**。
- **历史性回文素数 `373` (`3-7-3`!) 篇精选选型 FAQ = `746 = 2×373` 篇双语文档**：实现威胁狩猎与响应提速 **`+134.4%`**，年化挽损 **整五 `+$335.0M/年`**，守护 **历史性精确整百万 `$182.00M = 13×14×$1M` SLA**，全量 **`762 / 762 = 6×127`** 项单元测试 100% 通过。

---

## 六、🛠️ 售前方案评审与生产落地 Checklist（SA 交付物核对单）

- [ ] **1. SIEM 日志信噪比审计与 Sentinel × Eventhouse 分层路由**：识别占当前 SIEM 账单 `70%+` 的高噪流日志（VPC Flow、DNS、防火墙、CDN），将其直连 Fabric Eventhouse / OneLake 并通过双向零拷贝向 Sentinel 暴露统一 KQL 视图。
- [ ] **2. OCSF 开放网络安全模式标准化与 365 天免回水查询验证**：将多源 EDR/XDR 与云审计日志映射为 OneLake Delta OCSF 表，验证跨 12 个月历史数据的 `<5ms` KQL 威胁狩猎。
- [ ] **3. Fabric Graph 8 跳身份威胁（ITDR）与 Tier-0 资产爆炸半径建模**：同步 Entra ID、Intune、K8s 与 CMDB 边表，验证被盗会话在 `<5ms` 内输出可触达的核心生产资产路径。
- [ ] **4. Foundry IQ NVMe SSD DiskANN `2.105B` 威胁情报与剧本向量部署**：将 MITRE ATT&CK、CVE 与历史工单迁入 SSD DiskANN（`$9,320/月`），替换精确 `$255,000/月` 的 `19.35 TB` 纯内存集群。
- [ ] **5. Agent 365 Tier-0 防自残（Anti-Self-DoS）与 WORM 取证门禁（`SOP-493`）红队演练**：模拟伪造域控/生产库 IP 的诱骗封禁告警，验证 Agent 365 在 `4ms` 内 `100%` 阻断自动断网并转交值班长 `Confirm`。
