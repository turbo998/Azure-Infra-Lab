# Azure Infra Lab — 企业级 AI 与数据基础设施架构师实战仓库 (`turbo998/Azure-Infra-Lab`)

## 企业 Data+AI 本班工作坊（2026-12-25）

[企业场景、五平台架构与完整报价工作表](workshops/enterprise-data-ai-20261225/README.md) · [English](workshops/enterprise-data-ai-20261225/README.en.md)。
专题主包在 Data Lab；本仓维护学习与方案评审路径，不复制历史模拟指标或内部课件。

## 企业 Data+AI 工作坊归档（2026-12-22）

[业务粒度、CDC 变更、检索权限与计费路径](workshops/enterprise-data-ai-20261222/README.md) · [English](workshops/enterprise-data-ai-20261222/README.en.md)。
专题主实现在 Data Lab；本仓维护工作坊编排，不复制旧版模拟性能与节省宣称。

> 🌐 **语言切换 / Language**: **🇨🇳 中文主页 (`README.md`)** | **[🇬🇧 English (`README.en.md`)](README.en.md)**  
> ⚡ **核心快捷入口 / Quick Access**: **[💎 Diamond 企业级实战演示中心](workshops/data-lab/demos/diamond-hub.html)** · **[📺 TCL × Fabric 6幕渠道指挥舱](workshops/data-lab/demos/tcl-fabric/index.html)** · **[🛒 Zava × Databricks & Fabric 共生沙盘](workshops/data-lab/demos/databricks-fabric/index.html)** · **[⚔️ Databricks vs Fabric 10维战卡](workshops/data-lab/demos/databricks-fabric/battlecard.html)** · **[🔬 Data Lab 五云选型工作台](workshops/data-lab/index.html)** · **[🤖 Azure Agent Infra (`AKSClaw × E2B`)](workshops/azure-agent-infra/index.html)** · **[🎬 FabCon 2026 视频简报](workshops/fabcon-sqlcon-2026/index.html)**

面向 **AI Solution Architect (SA)**、售前技术专家与云基础设施工程团队的公开实战架构库。仓库聚焦高价值企业云原生与 Data+AI 落地场景，提供**可直接演示的脱敏高管沙盘**、**多云架构选型指南**、**容量/TCO 计算器**与**密封可复现评测报告**。

---

## 本地夜班研究：企业业务应用与架构选型

[R440：收入关账对账、五平台架构与双轨 TCO](docs/research/r440-revenue-close/selection-faq.zh-CN.md) · [交互工作台](docs/research/r440-revenue-close/workbench.zh-CN.html) · [七卡架构报告](docs/research/r440-revenue-close/cards.zh-CN.html) · [高清 SVG](docs/research/r440-revenue-close/architecture.svg) · [夜班 manifest](docs/research/night-manifest.json)。仅使用合成算术示例，不宣称厂商性能、报价或节省。

[R441：客服知识 RAG、权限与删除证据选型](docs/research/r441-support-rag/selection-faq.zh-CN.md) · [证据与 TCO 工作台](docs/research/r441-support-rag/workbench.zh-CN.html) · [七卡架构报告](docs/research/r441-support-rag/cards.zh-CN.html) · [高清 SVG](docs/research/r441-support-rag/architecture.svg)。仅规划填报证据，不执行真实授权或批准生产。

[R442：零售库存承诺、预测与预留事务边界](docs/research/r442-retail-inventory/selection-faq.zh-CN.md) · [库存与 TCO 工作台](docs/research/r442-retail-inventory/workbench.zh-CN.html) · [七卡架构报告](docs/research/r442-retail-inventory/cards.zh-CN.html) · [高清 SVG](docs/research/r442-retail-inventory/architecture.svg)。单快照指示量不是完整 ATP，也不批准订单。

[R443：采购发票异常与付款审批分离](docs/research/r443-procurement-invoices/selection-faq.zh-CN.md) · [预检与 TCO 工作台](docs/research/r443-procurement-invoices/workbench.zh-CN.html) · [七卡报告](docs/research/r443-procurement-invoices/cards.zh-CN.html) · [高清 SVG](docs/research/r443-procurement-invoices/architecture.svg)。抽取或预检通过不构成付款批准。

[R444：跨企业伙伴共享与输出审核边界](docs/research/r444-partner-sharing/selection-faq.zh-CN.md) · [发布证据与 TCO 工作台](docs/research/r444-partner-sharing/workbench.zh-CN.html) · [七卡报告](docs/research/r444-partner-sharing/cards.zh-CN.html) · [高清 SVG](docs/research/r444-partner-sharing/architecture.svg)。最小群组阈值不证明匿名化，证据齐全也不批准披露。

[R445：企业 BI 分发、F64 阅读资格与 PPU 容量边界](docs/research/r445-bi-distribution/selection-faq.zh-CN.md) · [受众与 TCO 工作台](docs/research/r445-bi-distribution/workbench.zh-CN.html) · [七卡报告](docs/research/r445-bi-distribution/cards.zh-CN.html) · [高清 SVG](docs/research/r445-bi-distribution/architecture.svg)。许可资格不是容量选型或数据授权，不宣称报价与节省。

[R446：项目组合经济性、基线版本与预测审核](docs/research/r446-project-economics/selection-faq.zh-CN.md) · [预测与 TCO 工作台](docs/research/r446-project-economics/workbench.zh-CN.html) · [七卡报告](docs/research/r446-project-economics/cards.zh-CN.html) · [高清 SVG](docs/research/r446-project-economics/architecture.svg)。一分钱可改变精确政策门控；预测不修订预算、不确认会计收入。

[R447：营销实验、描述性转化与同意边界](docs/research/r447-campaign-experiments/selection-faq.zh-CN.md) · [双臂证据与 TCO 工作台](docs/research/r447-campaign-experiments/workbench.zh-CN.html) · [七卡报告](docs/research/r447-campaign-experiments/cards.zh-CN.html) · [高清 SVG](docs/research/r447-campaign-experiments/architecture.svg)。观测差异不是因果效果，不确定赢家、不授权触达。

[R448：企业记录保留、法律保全与逐副本处置证据](docs/research/r448-records-retention/selection-faq.zh-CN.md) · [保留审核与 TCO 工作台](docs/research/r448-records-retention/workbench.zh-CN.html) · [七卡报告](docs/research/r448-records-retention/cards.zh-CN.html) · [高清 SVG](docs/research/r448-records-retention/architecture.svg)。技术期限到期不是删除授权，历史查询不是不可变归档或法律认证。

[R449：客服 SLA、业务分钟与原生 KPI/日历版本](docs/research/r449-service-sla/selection-faq.zh-CN.md) · [分钟证据与 TCO 工作台](docs/research/r449-service-sla/workbench.zh-CN.html) · [七卡报告](docs/research/r449-service-sla/cards.zh-CN.html) · [高清 SVG](docs/research/r449-service-sla/architecture.svg)。自然时钟年龄不是原生 SLA 失败，Elapsed Time 暂停字段不等于活跃时长。

[R450：供应商交付、OT/IF 交集与订单行群组](docs/research/r450-supplier-delivery/selection-faq.zh-CN.md) · [群组证据与 TCO 工作台](docs/research/r450-supplier-delivery/workbench.zh-CN.html) · [七卡报告](docs/research/r450-supplier-delivery/cards.zh-CN.html) · [高清 SVG](docs/research/r450-supplier-delivery/architecture.svg)。相同 80% OT/IF 可有 60% 或 80% 联合 OTIF；数学可行边界不是置信区间或未来风险。

[R451：订阅留存、GRR/NRR 与新客户排除](docs/research/r451-subscription-retention/selection-faq.zh-CN.md) · [精确分币与 TCO 工作台](docs/research/r451-subscription-retention/workbench.zh-CN.html) · [七卡报告](docs/research/r451-subscription-retention/cards.zh-CN.html) · [高清 SVG](docs/research/r451-subscription-retention/architecture.svg)。110% NRR 可与 80% GRR 同时出现；经常性群组不是会计收入或个体流失预测。

[R452：Customer 360 身份、字段/键来源与 CRM 合并边界](docs/research/r452-customer-identity/selection-faq.zh-CN.md) · [管家审核与 TCO 工作台](docs/research/r452-customer-identity/workbench.zh-CN.html) · [七卡报告](docs/research/r452-customer-identity/cards.zh-CN.html) · [高清 SVG](docs/research/r452-customer-identity/architecture.svg)。单候选不是身份或合并授权；分析档案、依赖刷新与原生子记录/访问后果不同。

[R453：业务报表连续性、RPO/RTO 与原生 DR 覆盖](docs/research/r453-reporting-continuity/selection-faq.zh-CN.md) · [演练预算与 TCO 工作台](docs/research/r453-reporting-continuity/workbench.zh-CN.html) · [七卡报告](docs/research/r453-reporting-continuity/cards.zh-CN.html) · [高清 SVG](docs/research/r453-reporting-continuity/architecture.svg)。数据恢复不等于授权新鲜报表恢复；托管 DR 资格、版本和外部数据边界必须单独验收。

[R454：人力容量、去重人数与资金/在岗 FTE](docs/research/r454-workforce-capacity/selection-faq.zh-CN.md) · [汇总容量与 TCO 工作台](docs/research/r454-workforce-capacity/workbench.zh-CN.html) · [七卡报告](docs/research/r454-workforce-capacity/cards.zh-CN.html) · [高清 SVG](docs/research/r454-workforce-capacity/architecture.svg)。三名人员不是三份 FTE；保留负容量缺口和超 100% 资金占比，不作人事决定。

[R455：退货处置、仅贷记与已收款退款上限](docs/research/r455-returns-refunds/selection-faq.zh-CN.md) · [精确分币与 TCO 工作台](docs/research/r455-returns-refunds/workbench.zh-CN.html) · [七卡报告](docs/research/r455-returns-refunds/cards.zh-CN.html) · [高清 SVG](docs/research/r455-returns-refunds/architecture.svg)。仅贷记不要求实物收货；原生提前贷记和支付后果不同，分析不执行或预留退款。

[R456：销售情景、原生预测与受保护预测列](docs/research/r456-sales-scenarios/selection-faq.zh-CN.md) · [情景与 TCO 工作台](docs/research/r456-sales-scenarios/workbench.zh-CN.html) · [七卡报告](docs/research/r456-sales-scenarios/cards.zh-CN.html) · [高清 SVG](docs/research/r456-sales-scenarios/architecture.svg)。统一 60% 开放总体权重不是预测置信度；有符号目标缺口、调整血缘与源范围独立于会计和人员行动。

[R457：应收账龄、余额截至与原生结算边界](docs/research/r457-receivables-aging/selection-faq.zh-CN.md) · [账龄与 TCO 工作台](docs/research/r457-receivables-aging/workbench.zh-CN.html) · [七卡报告](docs/research/r457-receivables-aging/cards.zh-CN.html) · [高清 SVG](docs/research/r457-receivables-aging/architecture.svg)。账龄日期可改变分桶而不改变申报余额；截至纳入不复原结算，也不授权催收。

[R458：零售折扣、价格基准与原生并发/资格](docs/research/r458-retail-discounts/selection-faq.zh-CN.md) · [价格情景与 TCO 工作台](docs/research/r458-retail-discounts/workbench.zh-CN.html) · [七卡报告](docs/research/r458-retail-discounts/cards.zh-CN.html) · [高清 SVG](docs/research/r458-retail-discounts/architecture.svg)。相同折扣在不同假设下得到 $72 或 $70，阶段分币舍入可依赖顺序；分析价格不批准结账报价。

[R459：分析成本归因、原生账单范围与明确剩余](docs/research/r459-cost-attribution/selection-faq.zh-CN.md) · [分摊与 TCO 工作台](docs/research/r459-cost-attribution/workbench.zh-CN.html) · [七卡报告](docs/research/r459-cost-attribution/cards.zh-CN.html) · [高清 SVG](docs/research/r459-cost-attribution/architecture.svg)。查询归因不是完整净账单；精确向下分摊守恒分币、保留剩余，不授权内部收费。

[R460：审批请求群体、最终决策与待办分母](docs/research/r460-approval-cohorts/selection-faq.zh-CN.md) · [群体与 TCO 工作台](docs/research/r460-approval-cohorts/workbench.zh-CN.html) · [七卡报告](docs/research/r460-approval-cohorts/cards.zh-CN.html) · [高清 SVG](docs/research/r460-approval-cohorts/architecture.svg)。已决请求 100% 及时可以与 60% 完成率并存；待决不自动等于迟到或拒绝，流超时不是最终决策。

[R461：BI 刷新层与有效数据新鲜度](docs/research/r461-data-freshness/selection-faq.zh-CN.md) · [水位与 TCO 工作台](docs/research/r461-data-freshness/workbench.zh-CN.html) · [七卡报告](docs/research/r461-data-freshness/cards.zh-CN.html) · [高清 SVG](docs/research/r461-data-freshness/architecture.svg)。零流水线延迟可以与来源数据旧 30 分钟并存；刷新成功、视觉/文件同步不能认证来源完整性或业务新鲜度。

主页导出：`node docs\research\build-night-site.cjs <隔离基线目录>` 验证报告封存哈希与固定提交的导航文件，仅导出清单所有的公开资产，并追加双语项目/文章入口，不复制主检出。公开清单排除本地执行状态；静态导出不是云基准。

收官传输：`publish-night.cjs prepare|publish <会话文件目录>` 在 Git HTTPS 不可用时使用 GitHub Git Data。远程写入硬限制为 2026-12-07 05:15–05:45 BJT；树/提交对象哈希验证后，每个 `main` 只作一次非强制更新。保留独立主页基线、合并原生导航、不把私有并发修改复制到公开页面；记录不确定回执并映射 API 提交序列化差异，不访问或同步主检出。

## 💎 快捷直达：Diamond 企业级数据与 AI 实战演示套件（Diamond Enterprise Demo Suite）

专为客户高管汇报、架构工作坊与售前验证打造的 **100% 租户脱敏交互式演示环境**（支持中英双语切换、离线/在线即开即演）：

| 旗舰演示样板 | 核心技术栈 | 解决的真实业务痛点与量化收益 | 交互沙盘与配套讲稿 |
| :--- | :--- | :--- | :--- |
| **📺 Demo 01 · TCL 海外多级渠道智能 (Global Channel IQ)** | **Microsoft Fabric 端到端闭环**<br>OneLake Shortcuts · Eventhouse KQL · Fabric IQ Ontology · Data & Operations Agents · Direct Lake | 破除 3.23 周平均库存假象：48h 法→德跨国调拨护航 **`$629.7K`** 黑五营收；声霸捆绑方案规避价保赔付净省 **`$582.1K`** 毛利；实时拦截越南渠道季度末压货返利套利 **`$162.5K`** | [🚀 启动 6 幕指挥舱](workshops/data-lab/demos/tcl-fabric/index.html) · [📖 双屏逐字稿剧本](workshops/data-lab/demos/tcl-fabric/playbook.html) · [EN](workshops/data-lab/demos/tcl-fabric/index.en.html) |
| **🛒 Demo 02 · Zava 全渠道生鲜零售 (Better Together)** | **Azure Databricks × Microsoft Fabric**<br>Lakeflow · Unity Catalog CLS & Metric Views · AI/BI Genie · Mirrored UC · Power BI Direct Lake | Lakeflow 自动拦截脏数据 + `mask_cn_phone()` 动态脱敏；Genie 5 轮追问定位华东毛利暴跌 **`-3.1pp`** 根因（昆山冷库 **`17.3h`** 出库瓶颈）并调度嘉兴仓 **`1,460 箱`**补货；零拷贝同步 Power BI | [🚀 启动 4 幕沙盘](workshops/data-lab/demos/databricks-fabric/index.html) · [⚔️ 10维选型战卡](workshops/data-lab/demos/databricks-fabric/battlecard.html) · [EN](workshops/data-lab/demos/databricks-fabric/index.en.html) |

👉 **[进入 Diamond 企业级演示总中心 (`workshops/data-lab/demos/diamond-hub.html`)](workshops/data-lab/demos/diamond-hub.html)**

---

## 📚 四大核心技术专题总览（Workshops & Playbooks）

| 专题模块 | 架构师核心覆盖范围 | 交互式工作台与视觉报告 | 验证与代码基线 |
| :--- | :--- | :--- | :--- |
| **1. [Data Lab — 企业级五云数据与 AI 选型实验室](workshops/data-lab/README.md)** · [EN](workshops/data-lab/README.en.md) | 对标 **Microsoft Fabric × Azure Databricks / Snowflake / GCP BigQuery / AWS**；收录 **60 篇双语企业架构选型 FAQ**（零拷贝、实时流、CDC 镜像、向量检索、OBO 治理、零售/金融/制造/医疗/SAP 融合）及 **Diamond 双旗舰沙盘** | [交互选型与 TCO 工作台](workshops/data-lab/index.html) · [7-Card 评测卡组](workshops/data-lab/benchmark-cards.html) · [Diamond 演示中心](workshops/data-lab/demos/diamond-hub.html) | `279 / 280 (99.64%)` 路由评估 · `136 / 136` 单测全绿 ([`tests/`](workshops/data-lab/tests)) |
| **2. [Azure AI Agent Infra 全栈架构手册 (`AKSClaw × E2B`)](workshops/azure-agent-infra/README.md)** · [EN](workshops/azure-agent-infra/README.en.md) | 6 层生产级智能体基础设施（`Build · Run · Ground · Govern`）；实测 `Standard_D96as_v7` 上 **Firecracker MicroVM `80ms` 冷启动 / `108ms` UFFD 恢复**，261 节点承载 **10 万并发沙箱**；含 **34 套 Bicep 蓝图**与 **34 项容量测算器** | [全景工作台](workshops/azure-agent-infra/index.html) · [双轨实时仿真](workshops/azure-agent-infra/demo.html) · [10万沙箱计算器](workshops/azure-agent-infra/selector.html) · [7-Card 报告](workshops/azure-agent-infra/cards.html) | `30 / 30` 单测全绿 ([`simulator/`](workshops/azure-agent-infra/simulator)) · [`blueprints/`](workshops/azure-agent-infra/blueprints) |
| **3. [FabCon & SQLCon Barcelona 2026 创新简报](workshops/fabcon-sqlcon-2026/README.md)** · [EN](workshops/fabcon-sqlcon-2026/README.en.md) | 系统拆解微软企业数据底座六大战略支柱：Fabric IQ、Power BI 智能体建站、OneLake IQ 语义共享、Osmos 自主数据工程与 Azure SQL Hyperscale DiskANN 向量索引（含 18 项 GA/Preview 矩阵） | [双语视频交互展厅 (`index.html`)](workshops/fabcon-sqlcon-2026/index.html) · [English Hub](workshops/fabcon-sqlcon-2026/index.html?lang=en) | 5 支官方实机演示视频与多码率字幕归档 |
| **4. [Azure VM 现代化评估与 FinOps 伙伴工作坊](workshops/azure-vm-modernization/README.md)** | 面向 Sales / Presales / Service 的同页三语（简/繁/英）7 模块课程、6 个合成评估案例与纯浏览器本地 CSV/XLSX TCO 及约束分析器 | [自动演示 (`demo.html`)](workshops/azure-vm-modernization/demo.html) · [课程 (`workshop.html`)](workshops/azure-vm-modernization/workshop.html) · [计算器 (`calculator.html`)](workshops/azure-vm-modernization/calculator.html) | 纯静态离线可用 · 客户价格护栏校验 |

---

## 🖼️ 核心参考架构图速览（Core Reference Diagrams）

![Azure AI Agent Infra 六层全栈参考架构图](workshops/azure-agent-infra/assets/svg/01-six-layer-architecture.svg)

![100K 并发沙箱生产拓扑与五步落地工作流](workshops/azure-agent-infra/assets/svg/08-100k-sandbox-topology.svg)

---

## ✅ 本地一键验证（Repository Verification）

```bash
# 1. 验证 Data Lab 基准评测与 136 项单元测试
python -m unittest discover -s workshops/data-lab/tests -p "test_*.py"

# 2. 验证 Azure Agent Infra 容量测算器与 30 项单元测试
python -m unittest discover -s workshops/azure-agent-infra/simulator -p "test_*.py"
python workshops/azure-agent-infra/simulator/agent_infra_sizer.py --check
```
