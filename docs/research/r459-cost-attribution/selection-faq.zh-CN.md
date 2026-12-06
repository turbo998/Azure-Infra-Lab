# R459 — 分析 FinOps：归因活动不等于完整账单

**范围：**企业分析产品负责人、财务与 FinOps。资料于 2026-12-07 核对；Google 仅搜索证据，全文抓取发生传输失败。示例均为 **synthetic（合成）**，不是实际账单、合同价格、节省或实测。AI 辅助架构指南，生产使用须财务、平台与安全负责人验收。

## 1. 支持什么业务决策？

区分**厂商计费、活动归因、负责人分摊政策、内部收费过账**。查询/工作区用量指标并不自动等于完整净账单。比较 Fabric、Databricks、Snowflake、Redshift、BigQuery 前，统一账期、币种、地区、meter/SKU、预留/承诺处理、更正与费用类别。

Fabric 账单有计算及独立存储 meter，预留容量有独立 meter，相关性分析需对齐账期 [S1]；计算报告区分可计费/不可计费用量及 CU(s)/运行时长 [S2]。CU 份额图不授权用同一分母分摊存储、AI、网络、许可和全部运维。

## 2. 最小成本归因契约是什么？

保留 `billing_period, currency, service, region, meter_or_sku, pricing_mode, contract_version, invoice_revision, usage_revision, correction_type, workload_owner, tag_revision, eligible_usage_definition, normalization_quantum, allocation_policy_version, residual_owner, release_scope`。分别对账总额、折扣、贷记、税与净计费；本地正成本桶不直接接收负贷记或原始有符号更正记录。

Azure Databricks 用量更正含负 **RETRACTION** 与正确 **RESTATEMENT**；过滤掉非 ORIGINAL 会丢失更正 [S3]。当前 **Beta** 归因成本表覆盖 SQL warehouse 查询，具有地区范围，估计活跃用量并排除未归因时间；list-cost 字段不是完整合同净账单 [S4]。其范围不能等同全局路由的可计费用量表。

## 3. 五条参考架构的证据范围如何不同？

![五条原生账单/用量路径进入治理成本台账，明确保留剩余成本和过账审批](architecture.svg)

| 路径 | 原生证据与建议数据平面 | 选型/验收边界 |
| --- | --- | --- |
| Microsoft Fabric | Cost Management meter + Capacity Metrics → 版本化成本/用量事实 → 授权 FinOps BI | 既有 Power BI 体系候选，分离计算、存储、预留及可计费用量 [S1–S2]。 |
| Azure Databricks | `billing.usage` + 更正 + 可选 Beta `attributed_cost` → 负责人/tag 事实 → SQL/BI | 工程密集候选；查询归因为地区性估计，保留未归因成本 [S3–S4]。 |
| Snowflake | warehouse/account meter + `QUERY_ATTRIBUTION_HISTORY` → 治理成本事实 → SQL/BI | SQL 候选；对账 idle、存储、cloud services 等排除项；Adaptive Warehouse 使用另一视图 [S5]。 |
| AWS / Redshift | Serverless 账单/存储 + 用量事件 → 成本/负责人事实 → SQL/BI | AWS 候选；交易结束影响计量，存储/传输单列 [S6]。 |
| GCP / BigQuery | 批准计费数据 + JOBS 用量字段 → 成本/负责人事实 → SQL/BI | GCP 候选；搜索仅核对 billed-byte/slot-ms 字段，采用前须验证计费模式解释 [S7]。 |

这是候选架构，不是已部署价格/性能排名。账单身份与标签须分析授权；AI 可解释授权差异，不可过账分摊或购买容量。

## 4. 采购应如何比较完整 TCO？

[离线工作台](workbench.zh-CN.html)把分摊与已报价月度计算、存储、采集、网络、BI、AI、运维分开。`TCO = 月度小计之和 × (H + D) + M`；H 为 1–120 整月，D 为 0–H 额外双轨月，M 为迁移/验证。双轨重复整个月度经常性小计，不在 M 重复同一过渡费用。

纳入账单导出保留、更正重放、负责人/tag 维护、未分配成本、许可服务、审计与负责人审核。使用实际合同/报价，不用 list-price 估计或查询小计替代。空白未知、显式零有效；金额为最多两位小数的普通非负十进制、整数分。税、汇率、贴现、增长不在简化 TCO 范围；不虚构厂商价格、节省、容量或实测时延。

## 5. 本地分摊计算器证明什么？

针对**一个批准非负已计费成本桶**，申报总体合格用量及两个不重叠工作负载的整数标准化单位。原始小数 CU/DBU/slot 指标需先遵循批准标准化契约；这些单位不是美元或跨厂商性能尺度。缺失、小数、重叠用量被拒绝。本地政策为各负载 `floor(已计费分 × 负载单位 / 总单位)`，**所有剩余分由明确负责人保留**；乘积用 BigInt，防止大值损失分币精度。

剩余含未分配用量和舍入，不自动等于全部 idle。1 分分到两个等份负载时，各分摊 0 分、剩余 1 分，不生成 2 分账单。显式零合格用量保留全部正账单为剩余，覆盖率为 null，不抹掉正账单。账单/覆盖证据失败阻止审核，未知为不完整；零 TCO 不批准内部收费。

这是透明本地分摊政策，不是厂商原生查询归因、公平份额认证、会计过账或人员/团队绩效指标。重分配剩余需另行批准，工具不静默摊开。

## 6. 上线前需要哪些验收与来源证据？

重放账期边界、地区/meter 变化、预留、贷记、retraction/restatement、tag 缺失/变化、父子负载、idle、不可计费活动、最小分币与拒绝用户。比较分类账单、原生活动、分摊及明确剩余；分摊总额相等不能证明负责人正确。

Snowflake 查询归因排除 warehouse idle 及多类非计算成本，有数据延迟、部分短查询缺失，并排除 Adaptive Warehouse 作业 [S5]。Redshift Serverless 在交易完成/回滚/停止后记录用量，取消/系统/连接健康查询仍可能计费，存储/传输单列 [S6]。不得为让遥测类似账单而盲改生产连接或优化设置。

**来源——2026-12-07 核对：**

- **S1：**[Fabric Azure billing](https://learn.microsoft.com/fabric/enterprise/azure-billing)，抓取 meter、存储、预留与账期关联。
- **S2：**[Fabric compute metrics](https://learn.microsoft.com/fabric/enterprise/metrics-app-compute-page)，抓取 billable/nonbillable、CU(s)、时长与 carryforward。
- **S3：**[Databricks billable usage](https://learn.microsoft.com/azure/databricks/admin/system-tables/billing)，抓取用量范围与更正字段，搜索核对 retraction/restatement 语义。
- **S4：**[Databricks attributed cost](https://learn.microsoft.com/azure/databricks/admin/system-tables/attributed-cost)，抓取 Beta、SQL 限定、地区性、活跃/未归因范围。
- **S5：**[Snowflake query attribution](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)，全文核对计算排除项、延迟/覆盖与 Adaptive Warehouse 边界。
- **S6：**[Redshift Serverless billing](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-billing.html)，抓取交易、存储/传输与连接健康计费。
- **S7：**[BigQuery JOBS view](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)，官方搜索字段证据；全文传输失败，不宣称生产计费模式等价。

**置信度：**已抓取 Microsoft/Snowflake/AWS 边界为高；Google 字段与未验收生产适用性为中。价格/版本/能力会变，承诺前核对文档、合同与 Azure Pricing Calculator。
