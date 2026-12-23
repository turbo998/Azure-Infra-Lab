# 企业 Data+AI 架构选型工作坊 · 2026-12-23

[English](README.en.md) · [Data Lab 完整双语主包](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261223)

本仓只维护工作坊编排，不复制或独立演进研究代码。每个专题的 FAQ、三类 Mermaid 图、官方图标 SVG、交互 H5、七卡和密封输入均在 Data Lab。

## 按业务问题选择学习路径

| 客户问题 | 主包 | 方案评审重点 |
| --- | --- | --- |
| 湖仓本地，AI 处理是否也本地？ | [驻留与推理路由](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-data-ai-residency-inference-routing-selection-faq.md) | 存储、处理、会话和消费者逐跳核地域、processor 与保留；未知不放行 |
| 订单补数会重复或复活取消状态吗？ | [重放与更正](https://github.com/turbo998/data-lab/blob/main/docs/retail-order-correction-idempotent-ingestion-selection-faq.md) | event、file、batch、stream offset 与业务 revision 不混称；核 12 月 23 日 Zerobus Beta 的限定范围 |
| 商品属性抽取能直接上架吗？ | [目录与 taxonomy](https://github.com/turbo998/data-lab/blob/main/docs/retail-catalog-taxonomy-review-selection-faq.md) | 单品与套装、原文证据、三版合同、逐行错误与独立 PIM 批准 |
| PRIMARY KEY 声明是否会拒绝重复供应商？ | [主数据 key enforcement](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-master-data-key-enforcement-selection-faq.md) | 按引擎、表类和约束区分信息性/执行性；RELY 不代替完整性 |
| 多层 BOM 共享零件该算几次？ | [毛需求与路径贡献](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-multilevel-bom-demand-contract-selection-faq.md) | 逐路径乘量再汇总；nested 不等于 recursive，毛需求不批准采购 |
| 门店“昨天”应按哪个日期？ | [版本化营业日](https://github.com/turbo998/data-lab/blob/main/docs/retail-business-calendar-close-selection-faq.md) | UTC、入仓日、cutoff、原生时区与批准快照分层 |
| DAU 可以直接相加成 MAU 吗？ | [可合并聚合合同](https://github.com/turbo998/data-lab/blob/main/docs/saas-active-users-merge-contract-selection-faq.md) | 精确集合、最终标量与原生状态不同；不实现 sketch 或认证真实用户 |
| 大批量 AI 提交后如何核租户与结果？ | [准入、配额与逐请求对账](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-multitenant-ai-batch-admission-budget-selection-faq.md) | Async GA/任务 Beta、队列/重试、PT overflow、逐行失败与业务 review |

## 后续方案评审

输入与证据继续读：[数字展示合同](https://github.com/turbo998/data-lab/blob/main/docs/finance-number-presentation-selection-faq.md)、[原始披露与重述发布集](https://github.com/turbo998/data-lab/blob/main/docs/financial-research-reporting-release-history-selection-faq.md)、[RAG embedding 迁移](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-rag-embedding-space-migration-selection-faq.md)。

消费与执行继续读：[多轮问数](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-data-agent-followup-selection-faq.md)、[业务写回权威](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-transactional-writeback-authority-selection-faq.md)、[零售联合分析合同](https://github.com/turbo998/data-lab/blob/main/docs/retail-clean-room-contract-selection-faq.md)。会话历史、查询权限、结果披露与业务命令不是同一门禁。

运营指标继续读：[有序漏斗](https://github.com/turbo998/data-lab/blob/main/docs/saas-onboarding-funnel-order-selection-faq.md)、[累计计数与区间量](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-counter-quantity-selection-faq.md)、[租户与请求 P95](https://github.com/turbo998/data-lab/blob/main/docs/saas-tenant-latency-percentile-aggregation-selection-faq.md)、[流窗口与业务终版](https://github.com/turbo998/data-lab/blob/main/docs/retail-stream-window-finality-selection-faq.md)。完整新增专题以主包索引为准；静态网站合集仅代表其批准快照。

## 离线练习

在 Data Lab checkout 中执行，不连接云、不使用客户数据：

```powershell
node --test docs\enterprise-data-ai-20261223\declared-route.test.cjs docs\enterprise-data-ai-20261223\order-replay.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261223\master-keys.test.cjs docs\enterprise-data-ai-20261223\bom-demand.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\batch-results.test.cjs docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\financial-number.test.cjs docs\enterprise-data-ai-20261223\production-counter.test.cjs
```

切换 H5 手写案例并解释状态，不只观察“通过”：声明驻留范围不证明真实路由；750 mL 不是套装总量；显式 UTC 区间不执行 DST 库；已知身份并集不认证源完整；批次完成不批准业务。

## 评审交付

记录业务单位、身份/用途、输入与定义版本、原生能力/阶段、未知与失败、成本假设和获准发布范围。比较 Microsoft Fabric、Databricks、Snowflake、Google BigQuery 与 AWS 时先判断方案是否满足合同，再比较完整 TCO。

所有预算与本地行集均为 **synthetic**。没有云端性能、模型准确率、真实时区/路由/约束测试或采购、计费、日结及 PIM 执行。
