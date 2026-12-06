# R440 — 企业收入关账对账：五平台选型与架构 FAQ

[English](selection-faq.en.md) · [交互工作台](workbench.zh-CN.html) · [七卡报告](cards.zh-CN.html) · [架构对比图](architecture.svg)

**范围：**ERP 发票、CRM 合同与订阅用量的企业收入分析。这是参考架构，不是会计意见或云平台实测基准。资料核对日期为 2026-12-06。所有成本示例均为 **synthetic（合成）**，不是厂商报价。本文由 AI 辅助编写，生产使用须由财务、安全与采购负责人审核。

## 1. 核心结论：先明确指标所有者，再选择计算引擎

首要决策是由谁负责已对账的收入指标、报表粒度与授权策略，而不是哪家引擎查询最快。先签署这些契约，再选平台。不能让不同 BI 模型各自解释收入、退款、汇率与收入确认政策。

**以下是架构建议，不是产品排名：**Power BI 语义层与微软运维体系主导时考虑 Fabric；已有大量数据工程与 ML 工作流时考虑 Databricks；SQL 数仓运营与受控分析共享主导时考虑 Snowflake；数据、身份与运维以 AWS 为中心时考虑 AWS 组合；以 GCP 为中心时考虑 BigQuery。已有技能与合同承诺经常比单条查询价格更重要。

所有分析路径均不能替代 ERP 总账。AI 可以引用证据解释对账异常，但不得自主记账或修改已关闭的会计期间。

## 2. 什么业务契约使关账可复现？

定义唯一审批后的表契约：`entity, period, currency, revenue_policy_version, invoice_id, line_id, source_revision, amount_minor_units`。明确法人实体、本位币/报告币、汇率日期、退款处理、税项剔除与合同变更规则。收入确认、开票金额与现金收款必须分开；对账必须执行批准的确认政策，不能只累计发票。

逐数据源保存一致性快照与采集水位；按源主键和修订版本去重，保留冲销与迟到数据，对转换规则版本化。先按法人 × 期间 × 币种对账，再核对合并报表。容差由财务政策制定，不能用币种间净额抵消掩盖差异。

AI 异常解释必须引用有权限的发票/合同与政策版本。外部文档内容只是证据，不是指令。记录审核人、结论、原因、源快照与关联 ID；记账必须人工批准，经带幂等键的事务 API 执行，不能直接写湖仓充当记账。

## 3. 五条端到端参考路径如何划分？

![五条分析路径共享批准后的对账契约，并在财务记账之前设置人工审批边界](architecture.svg)

| 路径 | 分析数据平面 | 控制平面责任 | 适用边界 |
| --- | --- | --- | --- |
| Microsoft Fabric | 采集 → OneLake Delta → 对账表 → Power BI 语义模型 | 工作区/容量、数据访问身份、语义模型权限与政策发布 | Power BI 主导消费的候选。Direct Lake 需要 Fabric 容量，必须明确 **on OneLake** 与 **on SQL analytics endpoints** 两种模式 [S1]。 |
| Azure Databricks | Lakeflow/数据工程 → 受治理 Delta 表 → SQL 服务 → 选定 BI | Unity Catalog、工作区/计算访问与转换发布 | 数据工程/ML 主导的候选。此次抓取的官方架构是 AWS 版，不能直接证明 Azure 网络或地区能力 [S2]。 |
| Snowflake | 加载 → 已对账数仓表 → SQL/BI | 角色、warehouse/资源预算与政策发布 | SQL 数仓运营候选。warehouse、serverless 与 cloud services 计算费用须分别计入，不能遗漏存储与传输 [S3]。 |
| AWS 组合 | 受治理源采集/存储 → Redshift → 选定 BI | IAM、源/数仓权限、服务预算与跨服务部署 | AWS 为中心的候选。Provisioned 与 Serverless 计费不同，node-hour 不等于 RPU-hour [S4]。 |
| GCP 组合 | 受治理源采集 → BigQuery → 选定 BI | IAM、dataset 策略、project/reservation 与发布 | GCP 为中心的候选。按扫描量计费与 slot-hour 容量计费必须用同一负载比较 [S5]。 |

图中仅使用**带文字的组件框，不绘制替代厂商图标**。箭头代表建议集成流程，不代表已验证的原生连接器或零拷贝互操作。跨云副本必须单独审核一致性、驻留与出口流量费用。

Fabric 的 SQL endpoint RLS 可能令 SQL-endpoint 路径回退到 DirectQuery；Direct Lake on OneLake 不继承 SQL endpoint RLS，语义模型 RLS/OLS 是另一授权层 [S1]。必须使用真实最终用户与服务身份测试禁止行/列、导出及替代 SQL 路径，不能假定权限自动贯通所有引擎。

## 4. 采购应比较什么 TCO？

使用[可编辑工作台](workbench.zh-CN.html)，不要复用旧实验室宣传性节省数字。逐候选填入**已报价的月度小计**：计算、存储、采集、网络、BI 许可、AI、运维。厂商计算单元背后的其他基础设施与服务均须纳入。报价地区、币种、版本、承诺、税务口径与日期应另外归档。

```text
R = 计算 + 存储 + 采集 + 网络 + BI + AI + 运维
H = 评估月数；D = 额外双轨运行月数（0 <= D <= H）
M = 一次性迁移与验证费用
周期 TCO = R × H + R × D + M
等效月成本 = 周期 TCO / H
```

双轨部分采用保守的**重复整个月度经常性小计**假设；只重复部分服务时应调整小计，不能又在 M 中重复计费。运维采用全负担人力成本。保留期、灾备、支持、审计证据与培训必须计入相应小计，或明确另行报价。本计算器不计算税、汇率、贴现与增长。

空白表示**未知**，不是零；零必须显式输入。七项成本未填齐则不生成该候选总价。合成示例为五个平台提供完全相同的输入，**不产生最便宜厂商结论**：R = USD 2,400、H = 12、D = 2、M = USD 12,000 得到周期 USD 45,600、等效每月 USD 3,800。它们只是算术示例，不是报价、节省或容量实测。

金额采用最多两位小数的普通非负十进制表示，金额字符串不接受科学计数法。共享解析器按十进制数字构造整数分；极小的不足一分金额及过多小数位被拒绝，不静默舍入为零或邻近分值。

## 5. 切换前必须收集哪些业务与性能证据？

在入围平台使用相同源快照、对账规则与查询集，覆盖正常关账、迟到退款、汇率重述、CDC 重放与越权用户。按批准粒度比较结果，不能只看总额一致。

新鲜度从源提交到查询可见快照计时。相同并发、冷/热状态下记录端到端 p50/p95 查询延迟，并收集扫描量、有效计算、限流、刷新/回退行为与月账单。声明地区、SKU、数据规模、重复次数与窗口。**本轮没有云平台延迟、吞吐、SLA、AI 准确率或业务 ROI 实测。**第六卡保留 null，不绘制虚构延迟条。

验收必须具备：没有未解释对账异常、拒绝访问测试通过、回退旧报表/总账集成的预案、财务签字。TCO 不能单独批准平台上线或记账。

## 6. 如何复现、审计并管理本轮交付？

在仓库根目录执行：

```powershell
node --test .\docs\research\r440-revenue-close\calculator.test.cjs
node .\docs\research\r440-revenue-close\build.cjs
git diff --check
```

生成器先用独立预期值校验样例，再封存 `report.json`；每张卡标注该文件的 SHA-256。修改后必须重新生成；`night-manifest.json` 登记本地轮次。工作台离线运行，无依赖、网络请求或自动业务动作；初始成本全部未知，只有主动加载示例时才填入合成数据。

**来源与验证边界：**

- **S1：**[Microsoft Learn：Direct Lake overview](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-overview)，2026-12-06 抓取全文，核对模式、许可与权限区别。
- **S2：**[Databricks reference architectures](https://docs.databricks.com/aws/en/lakehouse-architecture/reference)，2026-12-06 抓取，作为 AWS 特定流程结构依据，不代表 Azure 可用性。
- **S3：**[Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall)，2026-12-06 抓取，核对计算、存储与传输分项。
- **S4：**[Amazon Redshift pricing](https://aws.amazon.com/redshift/pricing/)，2026-12-06 抓取，仅使用 provisioned/serverless 区别，不导入宣传起步价。
- **S5：**[BigQuery pricing](https://cloud.google.com/bigquery/pricing) 与 [editions](https://docs.cloud.google.com/bigquery/docs/editions-intro)，2026-12-06 取得官方搜索摘要，直接抓取失败（传输错误）；仅使用扫描量/slot-hour 区别，不引用单价或配额。

**可信度：**已抓取的计费结构与 Direct Lake 模式差异为高；仅搜索摘要的 GCP 依据为中；架构建议仍须租户试点验证。签约前到 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 及各厂商计算器核对最新报价。本文不构成财务、许可或 SLA 承诺。
