# R458 — 零售折扣分析：价格基准不等于规则资格

**范围：**零售商品运营、财务与 Commerce 架构选型；官方资料于 2026-12-07 抓取。示例均为 **synthetic（合成）**，不是真实购物车、报价、原生引擎基准或客户价格承诺。AI 辅助参考设计，生产使用须由商品、Commerce、财务与安全负责人验收。

## 1. 支持什么业务决策？

比较申报折扣假设，不把分析价格当成有效结账结果。原生 Commerce 区分公司级**并发控制模型**、公司级 **Discount compound behavior**、每条折扣的**并发模式**及优先级 [S1–S3]；这些不是同一个设置。

官方 compound-behavior 示例中，$100 商品先后应用 10%/20% 得到 $72；两者都作用于原始价格则得到 $70 [S1]。本地样例只复现算术，不复现资格、引擎排序或结账舍入。Power BI 体系候选为 Fabric，工程密集流程候选为 Databricks，SQL 报告候选为 Snowflake；AWS/Redshift 或 GCP/BigQuery 分别对应本云运维体系。这是架构建议，不是厂商排名。

## 2. 最小定价证据契约是什么？

保留 `channel, customer_scope, item_variant, quantity, uom, currency, price_group_set, effective_time, coupon_evidence, discount_ids, rule_revision, concurrency_model, compound_behavior, concurrency_mode, pricing_priority, base_price_basis, native_trace, rounding_contract, release_scope`。区分基础价、行折扣、总折扣、税、运费、费用与最终支付。

原生状态/币种/UoM 筛选候选，并发模式与优先级控制考虑/应用顺序；原生交易只考虑同币种折扣，要求优惠券时须有代码/条码证据；**Match all associated price groups** 会改变资格 [S2]。全局最低计算价格不能证明客户、渠道、商品或优惠券有资格。

## 3. 五条参考架构如何保留原生权威？

![五条分析候选路径保留 Commerce 规则与上下文追踪，授权价格情景 BI 与原生结账分离](architecture.svg)

| 路径 | 建议数据平面 | 控制平面与适用边界 |
| --- | --- | --- |
| Microsoft Fabric | 批准 Commerce/规则导出 → 情景事实 → 语义模型 → 授权商品 BI | Power BI 运维候选，Commerce 拥有可执行规则。 |
| Azure Databricks | 批准追踪/规则 → 版本化转换表 → SQL/BI | 工程密集重放候选，保留顺序与舍入血缘。 |
| Snowflake | 批准价格/规则/上下文事实 → 治理 SQL → BI | SQL 分析候选，约束范围与上下文版本。 |
| AWS / Redshift | 批准导出 → 数仓情景事实 → SQL/BI | AWS 运维候选，纳入采集与服务责任。 |
| GCP / BigQuery | 批准导出 → 分析情景事实 → SQL/BI | GCP 运维候选，保留源与资格证据。 |

这是候选路径，不是实部署或性能比较。AI 可解释授权规则追踪，但不得虚构资格、编辑折扣、提交购物车或覆盖原生结账价。

## 4. 采购应如何比较完整 TCO？

[离线工作台](workbench.zh-CN.html)逐候选接收已报价月度计算、存储、采集、网络、BI、AI、运维，加评估 H 月、额外双轨 D 月与一次性迁移/验证 M。`TCO = 月度小计之和 × (H + D) + M`；H 为 1–120 整月，D 为 0–H。双轨重复整个月度经常性小计，不在 M 重复同一过渡费用。

纳入价格/规则历史、渠道同步证据、授权追踪保留、原生购物车一致性测试、促销日历运维与负责人审核。未知价格/成本不转零，显式零有效。金额为最多两位小数的普通非负十进制，转换为整数分；税、汇率、贴现、增长不在简化 TCO 范围。不虚构厂商容量、价格、节省、时延或转化提升。

## 5. 本地计算器证明什么，遗漏什么？

输入一个批准基础金额、两个 `0..100` 整数百分比假设和明确**本地**模式：顺序 A→B、两个百分比都作用原始金额、两个单折扣情景取最低。顺序模式**每阶段**按 half-up 舍入到分；原始基准和单折扣候选在其本地计算处舍入。原始基准两百分比合计超过 100% 被拒绝，不静默截断。这些是本地契约，不宣称原生行/购物车舍入或资格。

小金额暴露阶段舍入的顺序依赖：三分先减 50% 再减 20%，本地得到两分；反向得到一分。不能静默重排，也不能认定真实 Commerce 相同。规则/上下文证据失败阻止审核，未知为不完整。零情景价或零分析 TCO 都不批准免费商品或客户报价。

原生 **Exclusive、Best price、Compounded** 行为取决于公司并发模型与优先级；当前定价参数还有可配置 exclusive-threshold 竞争及独立手工行/系统折扣与手工总折扣行为 [S1–S3]。不能假设所有 threshold 总在最后、所有 compound 都顺序叠加，或本地单折扣最低情景复现原生 Best price。数量/mix-and-match/threshold 分配、税、优惠券及渠道同步不在模型。

## 6. 上线前需要哪些验收与来源证据？

重放启用/禁用与渠道陈旧规则、币种/UoM 不匹配、price-group match-all、优惠券缺失/提供、exclusive 竞争、两种 compound 行为、两种并发模型、优先级变化、threshold 竞争、手工折扣交互与最小分币舍入。记录原生引擎/版本、上下文、源同步、已应用折扣追踪、行/购物车舍入与授权输出。对比原生购物车逐项分配及最终总额，汇总相等不足。

没有提交真实购物车、修改折扣规则或发出客户报价。原生折扣编辑/启用/同步有运营后果 [S2]，不得为匹配本地公式盲目修改生产参数。

**来源——2026-12-07 抓取：**

- **S1：**[Pricing settings](https://learn.microsoft.com/dynamics365/commerce/price-settings)，独立并发/compound 控制、$72/$70 示例、exclusive-threshold 竞争及手工折扣交互。
- **S2：**[Retail discounts](https://learn.microsoft.com/dynamics365/commerce/retail-discounts-overview)，资格筛选、币种、优惠券、价格组、状态与并发属性。
- **S3：**[Apply multiple Retail discounts](https://learn.microsoft.com/dynamics365/commerce/dev-itpro/apply-multiple-retail-discounts)，并发模型、优先级及折扣类型顺序；示例需结合当前 S1 参数条件解释。

**置信度：**引用设置区别为高；真实购物车一致性、舍入与云适用性未实测。产品规则与许可会变，承诺前核对当前文档与采购报价。
