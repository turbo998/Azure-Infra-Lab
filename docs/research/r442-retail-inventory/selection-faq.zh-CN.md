# R442 — 零售库存承诺与需求预测：五平台架构选型 FAQ

[English](selection-faq.en.md) · [库存快照与 TCO 工作台](workbench.zh-CN.html) · [七卡报告](cards.zh-CN.html) · [高清架构图](architecture.svg)

面向 POS、仓储、电商与计划数据协同的全渠道零售参考架构。核对时间为北京时间 2026-12-07。**仅合成示例，没有履约、预测准确率或云性能实测。**AI 辅助编写，实际实施需商品、履约、安全与采购负责人批准。

## 1. 核心结论：分析平台不能预留最后一件库存

必须分开事务预留权威、分析库存视图与需求预测。两个渠道可能同时读取同一份新鲜快照，并同时出售最后一件商品；分析更快不能解决这个竞争。必须由权威预留服务仲裁并返回预留 ID [S1]。

Fabric、Databricks、Snowflake 与 AWS/GCP 分析组合是库存对账、异常分析与预测流水线的候选；根据 BI/工程技能、数据位置、运维模型与完整 TCO 选型。本轮不将其中任意分析平台批准为订单预留权威。

示例仅计算**单快照指示量**，不是按日期的 ATP。即使显示充足，也只返回 `reservation-api-check-required`，绝不表示订单已接受。预测是计划信号，不是可实际交付库存。

## 2. 什么业务契约可防止库存重复计算？

明确批准粒度：`sku × location × inventory_status × unit_of_measure × source_revision`。为现货、硬预留、软预留与分配指定唯一所有者；不能叠加 POS 与仓库对同一件商品的副本，也不能将软预留和转化后的硬预留重复扣减。

保留事件 ID、修订、源提交时间与采集水位；定义乱序处理、重放幂等、过期占用、取消与退货处置。质检隔离或破损商品不能通过 BI 筛选自动变为可售。安全库存与渠道配额由政策制定，不能由模型虚构。

生产 ATP 还需按日期建模供需。Microsoft Inventory Visibility 将 ATP 定义为所选日期至计划周期末的最小预计可用量，并非只用今天现货减预留 [S2]。实际入库与计划冲销必须避免重复计入同一笔到货。

## 3. 五条分析路径如何共享预留事务边界？

![五条分析路径形成审核后的计划，独立预留 API 仲裁销售](architecture.svg)

| 候选 | 建议分析路径 | 适用与边界 |
| --- | --- | --- |
| Microsoft Fabric | 库存事件 → 可选 Eventhouse 分析 → 受治理库存表 → Power BI/预测流程 | Power BI 主导运营的候选。Eventhouse 是事件分析引擎 [S3]，其快照不是事务预留。 |
| Azure Databricks | 受治理库存表 → 数据工程/预测训练 → SQL/选定 BI | 工程/ML 主导体系的候选；预测流水线不替代 OMS。 |
| Snowflake | 已对账库存表 → SQL/选定预测流程 → BI | 数仓中心库存报表候选；需包含各特性独立计算费用 [S4]。 |
| AWS 组合 | 受治理采集/存储 → 选定数仓/预测组件 → BI | 身份、数据与运营以 AWS 为中心的候选；计价整个组合。 |
| GCP 组合 | 受治理采集 → 选定数仓/预测组件 → BI | GCP 为中心的候选；独立验证服务与计划组件。 |

这是架构建议，不是已验证的特性等价或模型质量排名。跨云箭头代表建议集成，不保证零拷贝或原生连接器；SVG 使用文字组件，不绘制替代厂商图标。

结账时，向现有 OMS/ERP 权威提交已授权且带幂等保护的预留请求，保留返回 ID，并明确释放/过期规则。湖仓写入、预测输出或 AI 解释均不能直接产生订单承诺。

## 4. 工作台到底算什么，以及如何计算 TCO？

[工作台](workbench.zh-CN.html)采用整数件的**合成快照**输入：

```text
net = 已确认现货 − 已承诺数量 − 安全库存
indicative = max(0, net)；deficit = max(0, −net)
快照年龄 > 批准的新鲜度政策 → 需要刷新
订单量 > indicative → 需要复核
其他情况 → 仍须预留 API 检查，不是批准
```

到货计划、未来需求、预测、批次保质期与跨仓替代均明确排除，UI 显著披露此边界。负净库存保留缺口，不将零伪装为正常库存。示例 60 秒新鲜度政策可修改，**不是**厂商 SLA。

逐分析候选填写计算、存储、采集、网络、BI、AI、运维七项月度报价；纳入重放/对账、预测重训、事件保留、灾备与人力。迁移/验证与额外双轨月数采用 [R440 TCO 公式](../r440-revenue-close/selection-faq.zh-CN.md)。空白表示未知而非零。简化工具币种为 USD，不计算税、汇率、贴现与增长。

## 5. 什么试点能证明正确性，而非只证明速度？

测试跨渠道同时购买最后一件、预留过期、重复事件、软转硬、入库/计划冲销、破损库存、陈旧事件与迟到退货。按批准粒度验证库存，并验证预留权威的拒绝、幂等与重放行为。

预测采用 rolling-origin 评估，覆盖季节性/促销、缺货截断与未来数据泄漏；在相同 SKU/地点范围比较批准的预测指标与服务结果。本轮不宣称任何百分比改善。

源到查询新鲜度与预留 API 时延应分别计量。声明地区、拓扑、规模、订单/查询并发、冷/热状态与重复运行 p50/p95，记录限流、故障转移与账单。**本轮没有这些云实测。**延迟卡明确保留 null。

## 6. 如何复现并治理本轮？

在仓库根目录执行：

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r442-retail-inventory\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r441-support-rag\readiness.test.cjs .\docs\research\r442-retail-inventory\snapshot.test.cjs
git diff --check
```

生成器先验证四个独立预期输出，再封存 `report.json`；每张 900×1125 卡包含摘要。共享渲染器将已测试算术与样式嵌入离线 HTML。没有调用租户 API，没有预留库存或提交订单。

**来源：**[S1：Inventory Visibility reservations](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/inventory-visibility-reservations) 与 [S2：库存计划/ATP](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/inventory-visibility-available-to-promise)，北京时间 2026-12-07 抓取全文；[S3：Eventhouse overview](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse)，同日抓取全文；[S4：Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall)，2026-12-06 抓取。

已抓取的预留/ATP 区别可信度高。五平台适配是待租户试点的工程判断，不是产品认证。采购前在 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与对应厂商计算器核对地区、许可和最新报价。
