# 企业 Data+AI 工作坊：从业务数据到可批准的应用结果

> [English](README.en.md) · 夜班：2026-12-21 · 公开资料核验至：2026-12-22

专题与演示主包在 [Data Lab 双语目录](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261221)。
本仓维护工作坊编排，不复制另一套实验实现；前一班成果保持独立归档。

## 按客户问题选学习入口

| 客户问题 | 方案评审材料 |
| --- | --- |
| 理赔台账与财务控制数为何对不上？ | [双时点关账与本地合成对账](https://github.com/turbo998/data-lab/blob/main/docs/insurance-claims-close-reconciliation-selection-faq.md) |
| 单价相同，为何三方匹配仍失败？ | [PO、收货、发票与 CDC 修复](https://github.com/turbo998/data-lab/blob/main/docs/procurement-invoice-receipt-matching-selection-faq.md) |
| 脱敏作业成功，客服文本就能发布吗？ | [语言、版本、失败隔离与复核](https://github.com/turbo998/data-lab/blob/main/docs/contact-center-transcript-release-gates-selection-faq.md) |
| 商品名字相似，能合并 SKU 吗？ | [包装单位、主数据对照表与语义上下文](https://github.com/turbo998/data-lab/blob/main/docs/retail-product-master-context-crosswalk-selection-faq.md) |
| 分析用量能直接给客户收费吗？ | [合同额度与计量提交账本](https://github.com/turbo998/data-lab/blob/main/docs/saas-billable-usage-submission-ledger-selection-faq.md) |
| 模型评分更高就能扩大导购流量吗？ | [分组、真实曝光与订单结果](https://github.com/turbo998/data-lab/blob/main/docs/retail-experiment-exposure-evidence-selection-faq.md) |
| 分析副本能处理订单事务吗？ | [OLTP、复制、联邦与 AI 读路径](https://github.com/turbo998/data-lab/blob/main/docs/saas-oltp-analytics-serving-boundary-selection-faq.md) |
| OCR 成功就代表合同完整吗？ | [原页证据与本地页覆盖检查](https://github.com/turbo998/data-lab/blob/main/docs/contract-document-page-evidence-ingestion-selection-faq.md) |
| Clean Room 名称能保证只出汇总吗？ | [联合计算、输出与激活合同](https://github.com/turbo998/data-lab/blob/main/docs/retail-media-clean-room-output-contracts-selection-faq.md) |
| Pipeline 绿灯是否等于日报可用？ | [质量、完整性与发布水位](https://github.com/turbo998/data-lab/blob/main/docs/supply-chain-data-product-release-readiness-selection-faq.md) |

上表是课程入口，不是专题轮数；后续专题以主包目录为准。
每篇有中英六段 FAQ、Mermaid、官方图标 SVG、交互式 H5 与七卡架构报告。

## 工作坊讨论顺序

1. 明确业务对象、粒度、用户、时间和允许的动作。
2. 画出权威来源、OLTP/OLAP、文档检索与业务执行的端到端边界。
3. 以相同数据、权限、版本和输出合同比较 Fabric、Databricks、Snowflake、GCP 与 AWS。
4. 区分产品 GA、具体功能 Preview/Beta、文档更新和真实租户启用。
5. 讨论完整 TCO 与透明假设，再定义由业务 owner 批准的 PoC。

## 五个离线练习

在 Data Lab checkout 中执行：

```powershell
node --test docs\enterprise-data-ai-20261221\close-reconciliation.test.cjs
node --test docs\enterprise-data-ai-20261221\document-page-coverage.test.cjs
node --test docs\enterprise-data-ai-20261221\release-promotion-gate.test.cjs
node --test docs\enterprise-data-ai-20261221\point-in-time-features.test.cjs
node --test docs\enterprise-data-ai-20261221\genie-response-events.test.cjs
```

第一个练习区分业务生效与信息已知时间、币种、未知金额和控制差。
第二个练习验证缺页、选页范围与原始坐标；页覆盖通过也不证明 OCR 或合同含义正确。
第三个练习对应[零售 Data+AI 发布合同](https://github.com/turbo998/data-lab/blob/main/docs/retail-data-ai-release-promotion-selection-faq.md)，
验证编译绿灯不代替数据、权限与环境证据；完整的合成证据也只进入 owner review，不会批准部署。
第四个练习对应[特征可用时间与在线/离线合同](https://github.com/turbo998/data-lab/blob/main/docs/retail-feature-availability-online-offline-selection-faq.md)，
区分事件时间、当时真正可用时间、tenant/实体/版本，以及零值、未知与缺失；不训练模型或认证线上一致性。
第五个练习对应[客户流式问数与恢复合同](https://github.com/turbo998/data-lab/blob/main/docs/saas-data-agent-stream-recovery-selection-faq.md)，
验证 snapshot 替换、失败终态与接受未知；只处理合成 Genie JSON 子集，不是实际 SSE、认证或全云 SDK 互通测试。
五个练习均不调用云服务、不使用真实客户数据或文档。

## 交付门禁

- [ ] 来源、语义、权限和版本均有业务负责人
- [ ] 模型/解析/管线状态不被误读为业务批准
- [ ] 失败、部分结果、未知值与旧版状态显式呈现
- [ ] 同 scope、同负载的 PoC 与生产恢复路径明确
- [ ] 合成预算不冒充云测性能、报价、准确率或业务收益
- [ ] 内部课件、真实标识、受保护原件和 credentials 不进入公开仓库
