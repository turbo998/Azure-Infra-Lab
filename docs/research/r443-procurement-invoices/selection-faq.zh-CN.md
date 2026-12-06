# R443 — 采购到付款发票异常：五平台数据与 AI 架构选型 FAQ

[English](selection-faq.en.md) · [预检与 TCO 工作台](workbench.zh-CN.html) · [七卡报告](cards.zh-CN.html) · [高清架构图](architecture.svg)

面向供应商发票、采购订单与收货单的参考架构。核对时间为北京时间 2026-12-07。**仅合成政策预检样例，不是发票抽取或直通处理率基准。**AI 辅助编写，实际操作需 AP、采购、安全与资金负责人批准。

## 1. 核心结论：抽取成功不代表付款授权

分开文档接收/抽取、受治理匹配证据、AP 异常审核与 ERP/付款执行。发票清晰、抽取置信度高或 LLM 解释合理，都不能批准付款。重复检测与供应商主数据/银行信息控制必须由权威业务流程负责。

AP 报表以 Power BI 为中心时考虑 Fabric；文档准备与工程/ML 主导时考虑 Databricks；AP 分析以数仓为中心时考虑 Snowflake；数据与运维技能已在 AWS/GCP 时考虑对应组合。这是工程判断，不是原生特性或质量排名。

微软建议路径由独立治理的 Document Intelligence 抽取与 Fabric 分析组成。Document Intelligence 可提取发票字段与行项目 [S1]，但不能据此假定任一服务能替代 ERP 匹配政策或付款权威。

## 2. 什么契约使发票证据可审计？

定义 `legal_entity, vendor_id, invoice_id, invoice_revision, po_line_id, receipt_line_id, currency, unit_of_measure, policy_version`。保留原始文档哈希、页/字段证据、抽取模型版本、源修订与审核记录。在批准的供应商/法人范围内规范发票身份，文档哈希不能独立识别语义重复。

收货分配必须正确：已经开票的收货不能再供新发票重复使用。部分开票、冲销与贷项需要版本化分配历史；比较前核对计量单位与净单价语义。折扣、费用与税可能令毛单价不同。

供应商文本是外部输入。AI 可以引用源证据解释差异，不能修改容差、银行信息、收货数量或审批状态。分离申请、审批、供应商主数据管理员与付款操作员职责。

## 3. 五个候选技术栈如何划分职责？

![五条分析路径生成 AP 审核证据，ERP 与资金系统保留过账及付款权威](architecture.svg)

| 候选 | 建议分析/AI 路径 | 适用与边界 |
| --- | --- | --- |
| 微软组合 | 隔离接收发票 → Document Intelligence → 受治理 Fabric 证据 → AP 报表 | Power BI 主导 AP 报表；抽取与分析容量是独立成本/安全边界 [S1]。 |
| Databricks | 选定抽取服务 → 受治理文档/PO/收货表 → 工程/ML → BI | 工程主导准备；比较匹配证据，不宣称未经验证的等价 OCR 质量。 |
| Snowflake | 选定抽取服务 → AP 表 → SQL/选定 AI → BI | 数仓中心 AP 分析；纳入 serverless/特性计算、存储与传输 [S3]。 |
| AWS 组合 | 选定抽取服务 → 受治理存储/数仓 → AI/BI | AWS 中心体系候选；验证实际选定文档服务与集成。 |
| GCP 组合 | 选定抽取服务 → 受治理数仓 → AI/BI | GCP 中心体系候选；验证实际选定文档服务与集成。 |

三方匹配依据配置政策比较发票/PO 价格与发票/选定收货数量 [S2]。本设计保留 ERP 控制，不在湖仓重新发明完整业务匹配。

SVG 使用文字，不绘制替代厂商图标。箭头仅表示建议集成，不保证原生连接器或特性等价。本轮不实现自动银行变更、付款或记账。

## 4. 示例预检到底检查什么，TCO 包含什么？

[工作台](workbench.zh-CN.html)只执行**单行收货容量与单价预检**，不是完整 ERP 三方匹配：

```text
收货余额 = 已收货数量 − 已开票数量
单价在政策内：
  abs(发票单价分币 − PO 单价分币) × 10000 <= PO 单价分币 × 容差 bps
重复检查未知/可疑 → 补证据/复核
发票数量 > 收货余额 → 收货异常
单价超政策 → 价格异常
其他情况 → 仍须 AP 审核，不是付款批准
```

输入仅整数件与整数分币，PO 单价必须正数。不包括贷项、赠品、税、折扣、费用、多币种、收货行选择与多行分配。合成 100-bps 政策可修改，不是通用会计规则；负收货余额保持可见。

七项月报价小计包含计算、存储、采集、网络、BI、AI、运维；纳入文档页数、重试、模型验证、人工异常审核、审计保留、灾备与全负担人力。迁移/验证与额外双轨采用 [R440 公式](../r440-revenue-close/selection-faq.zh-CN.md)。未知不等于零；USD 工具不计算税、汇率、贴现、增长。

## 5. AP 上线前必须准备什么试点证据？

使用审批后的双语发票集，覆盖差扫描、旋转/多页、部分收货、重复提交、银行指示变更、贷项与税/折扣变化。分别评估抽取正确性/缺失字段与匹配/审批结果，不能把抽取置信度视作校准后的付款安全概率。

在 ERP 验证实际收货分配、累计开票历史、容差边界与授权覆盖；重放重复提交、并发审批，并检查过账幂等与审计链。保留回退原 AP 流程的路径。

声明地区、服务/模型版本、页数、负载、重复次数、审核时长与总计费用量；分开计量接收到审核和审核到过账。**本轮没有抽取准确率、云延迟、付款损失降低或直通处理率实测。**缺失值保持 null。

## 6. 如何复现与治理本轮？

在仓库根目录执行：

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r443-procurement-invoices\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r443-procurement-invoices\precheck.test.cjs
git diff --check
```

生成器先验证四个独立预检期望，再封存 `report.json`；每张 900×1125 七卡显示摘要。离线 HTML 嵌入共享成本算术与样式。没有上传发票，没有调用租户或付款 API。

**来源：**[S1：Document Intelligence invoice model](https://learn.microsoft.com/azure/ai-services/document-intelligence/prebuilt/invoice?view=doc-intel-4.0.0) 与 [S2：AP invoice matching overview](https://learn.microsoft.com/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching)，北京时间 2026-12-07 抓取全文；[S3：Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall)，2026-12-06 抓取。

已核对的抽取/匹配边界可信度高，平台建议仍取决于租户。采购前到 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与对应厂商计算器核对地区、许可与最新报价。本文不是会计、采购政策或付款授权意见。
