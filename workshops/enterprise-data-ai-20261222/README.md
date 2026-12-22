# 企业 Data+AI 工作坊：先固定业务合同，再比较平台

> [English](README.en.md) · 夜班：2026-12-22 · 公开资料核验：2026-12-22/23

[Data Lab 双语主包与完整专题目录](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261222)
维护六段 FAQ、Mermaid、官方图标 SVG、交互 H5 与七卡架构报告。
本仓只维护工作坊编排，不复制实现，不继承历史模拟性能或节省宣称。

## 按客户问题选择入口

| 客户问题 | 学习入口 | 必须说清的边界 |
| --- | --- | --- |
| 促销关联后，200 美元销售额为什么变成 300？ | [零售订单与触点粒度](https://github.com/turbo998/data-lab/blob/main/docs/retail-order-grain-fanout-selection-faq.md) | 金额 DISTINCT 不是交易去重；重叠成员不可直接相加 |
| 库存表加一列，为什么可能全量重灌？ | [制造 CDC schema 与恢复](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-cdc-schema-reseed-selection-faq.md) | 来源/连接器合同不同；Reset、re-sync 和 restart 不等价 |
| 分析师调岗后，旧摘要和引用还能看吗？ | [投研混合检索与撤权](https://github.com/turbo998/data-lab/blob/main/docs/financial-research-retrieval-revocation-selection-faq.md) | SQL 权限、检索 ACL 与保存产物受众分别验收 |
| 同叫 serverless，为何账单单位不同？ | [SaaS 扫描与容量计费](https://github.com/turbo998/data-lab/blob/main/docs/saas-analytics-scan-capacity-pricing-selection-faq.md) | 引擎/模式/区域明确；公开率不代表等价负载 TCO |
| 门店改属大区，过去销售额要跟着搬吗？ | [业务有效与当时已知历史](https://github.com/turbo998/data-lab/blob/main/docs/retail-territory-history-bitemporal-selection-faq.md) | 当前重述、SCD2、双时态与存储时间旅行不同 |
| HTTP 200、SQL 成功，就能显示全量总额吗？ | [原生结果与分页完整性](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-data-agent-result-completeness-selection-faq.md) | 执行、取全结果与业务范围分别验收 |
| ERP 零复制联邦为什么还要源预算？ | [联邦、只读拓扑与分析副本](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-erp-federation-source-budget-selection-faq.md) | 零复制不是零源负载；CPU 秒不是响应时延 |
| 把欧元显示成美元，就是换汇吗？ | [金融 FX 粒度与政策版本](https://github.com/turbo998/data-lab/blob/main/docs/finance-fx-rate-grain-reporting-policy-selection-faq.md) | 数值、汇率合同、舍入与格式分层；财务签字独立 |
| 开放表能让五平台应用零成本搬家吗？ | [五平台画像与迁移期限](https://github.com/turbo998/data-lab/blob/main/docs/retail-five-platform-open-table-migration-selection-faq.md) | 数据、catalog/身份、指标和 Agent 分开；月费下降不是期限回本 |
| 财务问数该选原生 Agent 还是自建？ | [语义与执行合同](https://github.com/turbo998/data-lab/blob/main/docs/finance-data-agent-semantic-execution-selection-selection-faq.md) | 模板、VQR、ontology 与生成/执行/取全不是一个机制 |
| Mirror 能替代运营事件总线吗？ | [分析副本与 CDC 事件交付](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-cdc-replica-event-bus-selection-selection-faq.md) | 当前表、变更、领域意图、consumer 副作用分别验 |
| 向量检索少于 top-k 就是没有答案吗？ | [混合检索与候选预算](https://github.com/turbo998/data-lab/blob/main/docs/retail-hybrid-retrieval-filter-budget-selection-faq.md) | 词法/语义/过滤/版本与权限不因召回不足被放宽 |
| RLS 隔离后，为何仍被其他客户查询拖慢？ | [SaaS 数据与计算隔离](https://github.com/turbo998/data-lab/blob/main/docs/saas-embedded-analytics-workload-isolation-selection-faq.md) | 数据、计算、成本三轴；本合成模型没有非负省钱交点 |

后续独立主题通过主包目录进入；上表是精选教学顺序，不代表最终轮数。

## 90 分钟方案评审练习

1. **业务合同**：固定业务对象、粒度、币种、时间、水位、受众和允许动作。
2. **端到端架构**：区分 OLTP、Bronze/Silver/Gold、原生语义、文档检索、身份控制面与业务执行。
3. **五平台选择**：以相同业务合同比较 Fabric、Databricks、Snowflake、GCP 与 AWS；必要时评估 pgvector、Milvus 或 Qdrant。
4. **失效与恢复**：讨论重复金额、schema 重灌、撤权失败、旧产物、排队和账单最低量。
5. **PoC 合同**：列出要实测的值/权限/召回/P95/并发/恢复证据，明确未测不等于零。

## 离线合成练习

在 Data Lab checkout 中执行：

```powershell
node --test docs\enterprise-data-ai-20261222\order-grain.test.cjs docs\enterprise-data-ai-20261222\reseed-budget.test.cjs docs\enterprise-data-ai-20261222\territory-history.test.cjs docs\enterprise-data-ai-20261222\result-coverage.test.cjs docs\enterprise-data-ai-20261222\source-budget.test.cjs docs\enterprise-data-ai-20261222\fx-translation.test.cjs
```

订单练习保留 tenant/order 与币种边界，展示朴素关联和金额 DISTINCT 的不同错误。
恢复练习用**净处理余量**计算积压追平；处理率不高于到达率时不伪造有限追平时间。
历史练习区分业务生效与系统获知、半开边界、冲突和未知。
结果练习区分成功、首部分结果、截断、未知总行数与精确大整数计数；只检查归一化声明元数据，不解析真实 provider 响应。
源预算练习只算显式假设下的逻辑请求与 CPU 秒，缓存失效可使假设余量为负，不推断交易 SLO。
FX 练习按给定 rate key 做受限整数换算，缺率/歧义阻断总额；不选择会计政策或批准行情。
全部练习不执行云查询、生产授权、CDC 或模型调用。

## 本班值得核验的新能力

基础 Fabric Data Agent GA 与 Ontology Agent、语义 source 模板/配置等 Preview 子能力分开核验；
F0/分类按需计费按实际状态与工作负载另核。
Azure Search 部分原生 ACL 在指定 API 已 GA，不能推广到所有源与功能；
Databricks 一对多指标聚合、Openflow 有效复制键变更、Athena DuckDB Preview
均应按当前官方原文与具体运行环境验收。对应来源、日期和限制在各 FAQ 中，不冒称全部同日发布。

## 交付门禁

- [ ] 来源、粒度、语义、水位、权限和版本均有 owner
- [ ] 查询、复制、索引成功不被当作业务或生产批准
- [ ] 冷暖、排队、删除、未知、部分结果与回退有明确行为
- [ ] 同数据/受众/负载比较，不换算所谓等价 CU/DBU/credit/slot/DPU
- [ ] 合成预算、公开价格观察和真实云端测量分开
- [ ] 不公开内部课件、客户数据、机器路径或凭据
