# R445 · 企业 BI 分发：许可证资格不是容量选型

**结论：** F64+ 可改变只读 Power BI 消费者的许可证资格，但不证明查询并发、行级授权或更低总成本。先确定受众与语义契约，再选择 Microsoft Fabric、Databricks、Snowflake、AWS 或 GCP。

来源：**synthetic** 内部受众样例；`independently_reproduced=false`。没有执行云负载、许可证分配或厂商报价。作者与读者是互斥的具名用户群；人数代表待核对资格，不是新增采购量。[工作台](workbench.zh-CN.html) · [七卡报告](cards.zh-CN.html) · [高清架构](architecture.svg) · [封存报告](report.json)。

## 1. 本轮解决什么业务选型问题？

分布式销售组织需要为各分支读者提供治理报表，并由较小作者团队发布内容。登记具名用户、职责、月度活跃情况、报表峰值同时交互、时效、导出策略、地域与支持时间。注册读者数不等于并发查询数；批量刷新、交互查询与 AI 叙述对资源的竞争不同。

本地样例使用 20 名作者和 900 名只读消费者，均为示例，不是部署实测。不覆盖来宾、试用、面向客户的嵌入、服务主体许可或混合工作区模式。既写又读的发布者只计入作者群；规划器不能检测重复身份。

## 2. 端到端参考架构如何划分？

业务系统进入整理数据产品和认证指标；候选分析引擎连接选定语义/BI 层，再向批准的内部受众分发。控制平面负责身份、工作区角色、模型策略、发布审核、预算和审计；数据平面执行采集、变换、刷新和查询。

物料清单必须区分数据平台与 BI 分发平台。通过 Power BI 展示 Databricks 或 Snowflake 数据，不会消除 Power BI 分发许可证。Fabric 免费阅读资格不证明用户应该看到某一行。用实际生产等效角色测试 RLS/OLS 和导出，不能通过授予编辑角色解决阅读问题。AI 解释须保留认证指标定义与授权证据，不能修改指标口径。

## 3. 五平台路径的适用边界是什么？

| 候选路径 | 适用条件 | 边界与独立成本 |
|---|---|---|
| Microsoft Fabric + Power BI | 已有 Microsoft 身份/BI 体系，需要集成分析 | F 容量与按用户许可不同。F64+ 和 Viewer 角色可允许 Free 消费者；作者仍需 Pro/PPU。小 F 容量的付费读者许可不代表算力达标。 |
| Azure Databricks + 选定 BI | 已有治理湖仓、工程负责人和 SQL 服务需求 | 分别报价计算与 BI。获取的 SQL 扩缩文档针对 AWS，不证明 Azure SKU/地域可用性。 |
| Snowflake + 选定 BI | 已有仓库体系，需要独立服务工作负载 | 仓库 credit、serverless/cloud-services 用量与 BI 订阅分别计费；credit 不等于 Fabric CU。 |
| AWS 分析引擎 + AWS Quick Sight 或选定 BI | 已有 AWS 数据负责人且受众模型匹配 | 官方 Quick Sight 定价区分 Authors、按用户与容量选择。核对版本、会话假设、当前地域与合同；注册人数不能直接当查询并发。 |
| GCP 分析引擎 + Looker 或选定 BI | 已有 GCP 数据产品与语义模型团队 | 平台、用户类型和底层查询引擎分别报价。Looker 依据官方搜索摘录，完整网页抓取未成功。 |

这里比较物料清单，不宣称功能等价或性能排名。Microsoft F64 阅读规则不可迁移到其他 BI 产品。

## 4. 工作台验证哪些许可边界？

三种情景分别是：F64 以下容量承载的 F 工作区、F64 或以上的 F 工作区、仅 PPU 工作区。Microsoft 文档规定，F64+ 上具有 Viewer 角色的 Free 用户可阅读 Power BI 内容；较小 F 容量需 Pro/PPU 或试用许可。本规划器排除试用。My workspace 之外的作者发布需 Pro/PPU；PPU 工作区访问需 PPU，且 **PPU 本身不提供非 Power BI Fabric 工作负载所需容量** [1]。

合成受众中，小 F 容量需核对 20 名作者和 900 名读者的付费资格；F64+ 且 Viewer 证据通过时，保留 20 名作者付费资格，900 名读者可能符合 Free 资格。Viewer 证据未知/失败输出 **null**，不将未知付费/免费读者设为零。授权证据未知或失败不会被许可资格覆盖。所有结果仍需合同、报价与访问审核；页面不分配许可或权限。

## 5. TCO 与容量验收如何统一比较？

对所有候选使用相同周期及七项月度报价小计：计算、存储、采集、网络、BI、AI、运维。`TCO = R × (H + D) + M`；H 为基础月数，D 为额外双轨月数，M 为一次性迁移/验证费。保守模型在双轨期间重复整个月度小计，不含税、汇率、贴现与增长。BI 订阅只计一次；底层查询/刷新计算、存储和导出/网络独立计量。

先盘点现有企业许可覆盖，再把资格人数称为新增采购量。用**完整报价和实测负载余量**比较“小容量加付费读者”与“F64+ 加作者”，不能只看读者席位。不宣称盈亏平衡人数或节省。Azure pricing MCP 生命周期初始化失败；匿名 Retail Prices API 可以响应，但查询的 F32/F64 精确 SKU 标识未匹配容量计费项，因此封存容量价格为 **null**，没有以工作负载 CU 单价替代购置容量报价。

生产等效刷新与峰值交互同时回放，测量排队、超时/失败率、p95 时延、容量利用及导出授权，并在角色/容量变化后重跑。本轮未进行这些实测，不绘制时延条形图。

## 6. 采购与上线之前需要哪些证据？

需签署的受众/角色清单、工作区与容量映射、认证语义定义、许可覆盖和当前地域报价，再补齐负载回放、授权负向用例、导出控制、运维支持与费用负责人。许可预检通过不是发布批准；采购、BI 所有者、身份/安全与财务共同批准路径。

**资料，访问日期 2026-12-07：** [1] [Microsoft Fabric licenses and capacity](https://learn.microsoft.com/fabric/enterprise/licenses)，Microsoft Learn 完整抓取；[2] [Databricks SQL warehouse sizing/scaling](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior)，AWS 专属摘录；[3] [Snowflake compute cost](https://docs.snowflake.com/en/user-guide/cost-understanding-compute)；[4] [AWS Quick Sight pricing](https://aws.amazon.com/quick/quicksight/pricing/)，当前官方产品名称与受众选择；[5] [Looker pricing](https://cloud.google.com/looker/pricing)，官方搜索摘录，完整抓取传输失败；[6] [Azure Retail Prices API](https://prices.azure.com/api/retail/prices)，匿名只读，未选取精确容量价格。

**信心：** Microsoft 已文档化许可区别为高；GCP 摘录和跨平台参考组合为中；容量选型与价格等价性未验证。**核验于 2026-12-07。** 功能与价格会变化，承诺前核对合同及 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/)。本文是规划证据，不是许可/法律认证。
