# 企业 Data+AI 应用与架构选型工作坊

> [English](README.en.md) · 夜班日期：2026-12-20 · 公开资料核验至：2026-12-21

本工作坊从 FabCon/Fabric IQ 的业务语义基础出发，面向零售、制造、
金融保险与 B2B SaaS 的真实方案评审。专题主包统一维护在
[`turbo998/data-lab`](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261220)，
本仓只维护工作坊编排，不复制独立演进的实验代码。

## 先读哪一篇？

| 客户问题 | 架构决策与材料 |
| --- | --- |
| 门店经理为何问数与报表不一致？ | [零售指标、门店权限与五平台问数](https://github.com/turbo998/data-lab/blob/main/docs/retail-governed-data-agents-selection-faq.md) |
| WMS 已更新，但库存看板仍会出错？ | [镜像、CDC、删除/DDL 与水位契约](https://github.com/turbo998/data-lab/blob/main/docs/inventory-cdc-contracts-selection-faq.md) |
| 财报解释与结构化指标如何组合？ | [保险投研：SQL 与授权文档双支路](https://github.com/turbo998/data-lab/blob/main/docs/insurance-financial-hybrid-rag-selection-faq.md) |
| token 已签发，为什么还要测试租户隔离？ | [SaaS 嵌入的身份、数据、容量与输出边界](https://github.com/turbo998/data-lab/blob/main/docs/saas-embedded-tenant-isolation-selection-faq.md) |
| 更低月费为何不能保证迁移首年省钱？ | [五云湖仓迁移成本与双跑期](https://github.com/turbo998/data-lab/blob/main/docs/multi-cloud-migration-economics-selection-faq.md) |
| 会员画像合并后能直接营销吗？ | [Customer 360 实体、属性与用途授权](https://github.com/turbo998/data-lab/blob/main/docs/customer360-identity-consent-selection-faq.md) |
| 监管报送有血缘图就够了吗？ | [指标、审批与不可变证据档案](https://github.com/turbo998/data-lab/blob/main/docs/regulatory-report-evidence-selection-faq.md) |
| 供应商共享链接是否意味着零费用与唯一读者？ | [明细、受控汇总与跨区域数据合同](https://github.com/turbo998/data-lab/blob/main/docs/supplier-data-sharing-contracts-selection-faq.md) |
| query tag 和用量能直接给客户开账单吗？ | [多租户 FinOps 与本地合成对账](https://github.com/turbo998/data-lab/blob/main/docs/tenant-analytics-chargeback-selection-faq.md) |
| 表恢复后，业务问答为什么还不可用？ | [五平台 Data+AI 恢复合同](https://github.com/turbo998/data-lab/blob/main/docs/multi-cloud-data-ai-recovery-contract-selection-faq.md) |
| 如何选择 Azure Search、pgvector 与专用向量库？ | [七种混合检索底座](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-hybrid-retrieval-substrates-selection-faq.md) |

以上是学习入口，不是专题总数。[完整双语目录与 H5 索引](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261220)
持续收录零售推荐、游戏留存、制造维护/预测/车联网与商业合规等独立专题。
每篇包含六段式 FAQ、Mermaid、官方图标 SVG、交互预算工作台和七卡报告。

## 方案评审顺序

1. 明确业务指标、用户与允许的执行动作；不以生成 SQL 代替正确答案。
2. 画清 OLTP 事务、分析金层、检索和业务执行的边界。
3. 对比 Fabric、Databricks、Snowflake、BigQuery 与 AWS 的实际数据驻留、
   身份路径和团队能力，不按未经验证的数字排名。
4. 在同数据、同语义、同权限、同负载下设计 PoC，再获取同区域合同报价。
5. 用专题 H5 调整透明的合成预算；七卡的云延迟保持 `null`，不是实测 SLA。

## 与 FabCon 基线的关系

[FabCon/SQLCon 2026 基线](../fabcon-sqlcon-2026/README.md)用于理解业务语义、
OneLake 与数据/AI 组合；新专题以当前公开官方文档确认功能边界。
特别区分 Fabric Data Agent 产品、Fabric IQ 与 Foundry 的接入工具：
旧 Foundry Data Agent 工具页标记弃用，不等于 Data Agent 产品弃用；
Microsoft Foundry 的 Fabric IQ 接入工具仍需按 preview、身份和来源分别评审。
它与文档检索服务 Foundry IQ（Azure AI Search）不是同一接口或权限合同。

内部 PPTX、课件作者信息、客户数据、账户标识和 credentials 均不入库。
所有数值预算明确为 `synthetic`；尚未执行云平台基准测试。

## 落地检查

- [ ] 指标与数据契约由业务/数据负责人批准
- [ ] 最终用户、服务身份、撤权和跨租户路径均有正负验收
- [ ] 查询、检索、缓存、导出与业务写入权限分别确认
- [ ] 发布状态、语言、区域与私网支持按所用路径核验
- [ ] 总成本包括许可、查询、存储、网络、人工和故障恢复
- [ ] 不将示意图、合成算术或文档限额冒充云端测量
