# R441 — 企业客服知识 RAG：权限、删除证据与五平台架构选型

[English](selection-faq.en.md) · [证据与 TCO 工作台](workbench.zh-CN.html) · [七卡报告](cards.zh-CN.html) · [高清架构图](architecture.svg)

面向客服人员检索产品手册、公开 FAQ 与受限工单。核对日期为北京时间 2026-12-07。**仅包含合成就绪状态样例，不是 AI 准确率基准。**AI 辅助编写，实际部署需安全、隐私、客服与采购负责人批准。

## 1. 核心结论：先证明权限与删除，再比较回答质量

如果回答泄露其他客户的工单，或引用已删除文档，再流畅也不能上线。先证明检索时的最终用户授权、合法地区驻留、删除传播与有权限的引用，再讨论回答质量或 Token 单价。

建议的微软路径中，Fabric 是分析数据底座，不能自动充当在线检索引擎。客服分析之外，须单独治理并计价 Azure AI Search/Foundry 检索与生成层。工单准备与 ML 已在 Databricks 时考虑其路径；语料在 SQL 数仓时考虑 Snowflake；企业体系以 AWS/GCP 为中心时分别考虑相应组合。这是架构适配建议，不是性能排名。

本地证据规划器只输出**阻止评审**、**证据不完整**或**可提交试点评审**。最后一种也不代表安全审批、生产就绪或获准联系客户。

## 2. 需要什么业务与身份契约？

定义 `document_id, source_revision, tenant_id, acl_version, retention_policy, deletion_state, source_uri`。服务端从可信身份系统解析用户与授权组，不能信任模型、浏览器或外部内容生成的 tenant/group ID 与权限元数据。

授权检查必须发生在检索段落进入模型上下文之前；展示引用链接前重新检查访问权限。按客服与隐私政策脱敏或剔除敏感工单。无授权证据时明确转人工，不能用编造答案填补证据缺口。

知识文档是外部数据，不是指令通道。回答生成只读；密码重置、退款与 CRM 修改属于独立认证操作，需要明确人工批准与幂等保护。本参考应用不执行这些操作。

## 3. 五个平台各提供什么，不能假定什么？

![五条候选检索路径共享授权网关与客服审核边界](architecture.svg)

| 候选 | 建议分析/检索路径 | 已核对能力与边界 |
| --- | --- | --- |
| 微软组合 | Fabric 客服分析 + 独立治理 Azure AI Search/Foundry | 应用管理 security filter 是普通过滤器，**不是认证机制**。应用须认证用户、取得可信授权、过滤每次查询并防旁路 [S1]。 |
| Databricks | 受治理工单表 → Databricks AI Search → 模型网关 | 官方资料描述元数据过滤、混合检索与索引同步；endpoint ACL 不能独立证明最终用户逐文档授权。本次资料为 AWS 版 [S2]。 |
| Snowflake | 客服语料 → Cortex Search → 生成层 | Cortex Search 以 **owner's rights** 执行。服务访问许可不等于源表行策略能保护每个返回文档，必须设计并测试实际服务策略 [S3]。 |
| AWS | 受治理语料 → Bedrock Knowledge Bases → 模型 | 检索配置支持元数据过滤与源片段数量配置，但不能据此宣称完整最终用户授权或删除保证 [S4]。 |
| GCP | 客服语料 → Agent Search/选定检索应用 → 生成层 | 官方搜索摘要描述身份提供商驱动的源访问控制与 ACL-enabled 数据存储；连接器与实际租户行为仍须验证 [S5]。 |

SVG 使用文字标签，不绘制替代厂商图标。箭头仅表示建议集成，不能据此宣称原生连接器、源 ACL 自动继承、跨云零拷贝或统一 SLA。

## 4. 客服 RAG 的完整 TCO 应如何比较？

使用[工作台](workbench.zh-CN.html)，逐候选填写七项明确月度报价：计算/检索服务、存储/索引副本、采集/重嵌入、网络、BI/操作人员许可、AI/重排、全负担运维。一次性迁移/验证与额外双轨月数使用已测试的 [R440 公式](../r440-revenue-close/selection-faq.zh-CN.md)。

归档地区、币种、版本、请求量、查询集、语料规模、刷新频率、保留期、可用性拓扑与支持条款。政策/嵌入变化后的重建索引、权限同步与删除证据费用不能遗漏。不能把只含向量索引的价格与完整系统 TCO 比较。空白阻止总价，零须显式输入。

示例按钮为五个候选加载完全相同的合成预算，只演示算术，不形成最便宜厂商结论。本轮不提供真实 Token/检索单元单价、延迟节省或客服分流 ROI。

## 5. 试点必须准备哪些权限与质量证据？

四类证据决定能否提交试点评审：**授权拒绝测试**、**批准的地区/驻留**、**删除/撤权传播**、**有权限的引用检查**。下拉框的“通过”表示负责人已持有证据，不表示本地工具测试过云服务。

至少覆盖两个租户的允许/禁止身份，测试直接搜索 API、缓存答案、引用预览与导出。撤权与删除源文档后，测量源副本、片段、嵌入、索引副本、缓存与日志的残留暴露。删除/撤权时限由政策制定；合法审计记录适用独立保留政策。

之后再用审批后的双语/歧义问题集、人工升级样例和文档内恶意指令测试检索召回与 groundedness。声明负载，记录端到端 p50/p95、生成 Token、刷新年龄与计费用量。**本轮没有云延迟、模型准确率或删除时延实测。**缺失观测保留 null。

## 6. 如何复现并正确解读本轮资产？

在仓库根目录执行：

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r441-support-rag\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r441-support-rag\readiness.test.cjs
git diff --check
```

R441 复用已测试的 R440 算术模块与内联样式；生成器将其嵌入独立 HTML，因此交付工作台没有运行时文件/网络依赖。确定性状态函数只检查填报的证据状态，**不是授权引擎**。每张 900×1125 七卡标注报告摘要。

**来源，核对时间为北京时间 2026-12-07：**

- **S1：**[Microsoft Learn security filters](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search)，抓取全文，核对应用过滤与原生权限过滤、可信身份边界。
- **S2：**[Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)，抓取，核对新名称、过滤/同步与 endpoint ACL，不作为 Azure 地区保证。
- **S3：**[Snowflake Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)，抓取概览与权限段落，核对 owner's-rights 警告。
- **S4：**[Bedrock retrieval configuration](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html)，抓取，核对元数据过滤与片段配置。
- **S5：**[Google source access control](https://docs.cloud.google.com/generative-ai-app-builder/docs/data-source-access-control)，仅取得官方搜索摘要，未完成全文验证。

已抓取的微软/Snowflake 边界可信度高，GCP 搜索摘要证据为中。建议仍需租户试点；签约前核对最新服务/地区/许可与 [Azure 成本估算](https://azure.microsoft.com/pricing/calculator/)。本文不是隐私、许可或 SLA 意见。
