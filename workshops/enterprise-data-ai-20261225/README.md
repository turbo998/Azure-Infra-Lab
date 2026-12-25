# 企业 Data+AI 场景与五平台选型工作坊 · 2026-12-25

[English](README.en.md) · [Data Lab 双语主包](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225) · [Fabric 学习路径](https://github.com/turbo998/microsoft-fabric-learning-plan/blob/main/deep-dives/enterprise-data-ai-20261225.md)

面向 Cloud & AI Solution Architect。每个专题先定义业务结果，再画数据/控制平面，最后做同口径 PoC 和完整周期报价；不从旧版模拟指标推断厂商能力。公开来源与明确合成预算分开，云端性能未实测。

| 专题 | 客户决策 | 主包 |
| --- | --- | --- |
| 零售会员分析与问数 | 复用 Power BI/OneLake、Unity Catalog 或 Snowflake 指标；推荐服务独立 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.md) |

## 零售会员分析：按这四步评审方案

1. **业务合同**：写出会员主键、订单粒度、净销售额/退货/日历和门店可见范围。区分会员身份管理、经营问数与在线推荐。
2. **端到端架构**：交易源→铜层原始数据→银层规范订单/会员映射→金层指标→语义层→只读问数。在线推荐消费获准特征，另走业务应用服务。
3. **平台候选**：已有 Power BI/OneLake 先评估 Fabric，已有 Unity Catalog 先评估 Genie，Snowflake 主栈先评估 Cortex Analyst；Google/AWS 先验证本云闭环。Ontology、Chat/Agent mode 和 BI 数据集权限不能混称同一能力。
4. **验收与成本**：逐项验证有效用户、指标/期间、水位、问数语言和峰值负载。报价包含计算、存储、采集、网络、BI、AI、运维、迁移与双跑；空白不是零，不用不同计费单位计算“平台性能比”。

### 当前公开合同中最值得讲清的三点

- Fabric Data Agent 概念文档标为 GA，但 Ontology 和部分语义模型配置/模板仍是 Preview。必须逐项核成熟度。
- Fabric Data Agent 不直接读取 PDF/DOCX/TXT，当前文档不支持非英文问数。中文学习材料不等于中文产品验收。
- Databricks 当前文档使用 Genie Agents 名称；结构化 Chat 与可接文档/工具的 Agent mode 不同。产品名称变化不表示本客户已部署。

来源与详细限制见 [主 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.md)；架构 SVG、交互 H5 与七卡均在 [专题资产](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-member-analytics-governed-questions)。

## 方案评审 Checklist

- [ ] 客户确认一套指标/订单/会员/日历合同
- [ ] 数据平面与身份、政策、版本、审计和预算控制平面分开
- [ ] 只读问数不持有 CRM 合并、营销触达或订单写回权
- [ ] 同一问题集分别验证三类有效用户与拒绝答案
- [ ] GA/Preview、地区和语言按具体入口核验
- [ ] 云端延迟、吞吐和完整周期报价由客户 PoC 补齐

本仓只编排工作坊，不复制 Data Lab 实现。未发布内部课件、客户数据或凭据；AI-assisted public-source synthesis。
