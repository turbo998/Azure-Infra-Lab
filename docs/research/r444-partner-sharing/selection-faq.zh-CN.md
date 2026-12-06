# R444 — B2B 合作方数据分析共享：范围、聚合与撤权 FAQ

[English](selection-faq.en.md) · [发布/TCO 工作台](workbench.zh-CN.html) · [七卡报告](cards.zh-CN.html) · [架构图](architecture.svg)

面向零售商/供应商 sell-through、联合营销衡量与合作方绩效报表。核对时间为北京时间 2026-12-07。**仅合成证据状态样例，不保证匿名化、法律合规或撤权时延。**AI 辅助编写，实际发布须数据所有者、安全、隐私/法务与采购审核。

## 1. 核心结论：数据共享不等于 clean room 协作

先选择经过整理的合作方数据集，还是受控协同计算。共享存储对象的访问范围可能超过受邀人的岗位；clean room 可限制批准的计算，但输出政策、用途与下游副本仍须审核。

Fabric external data sharing 不能直接等价替代 clean room。官方机制是跨租户只读共享；消费侧治理独立，提供方不能控制消费租户内哪些用户获得访问 [S1]。若合同要求提供方控制具名用户或行权限，应重设计发布边界，不能假定提供方 RLS 自动随共享生效。

最小聚合单元政策只是一个控制，不是匿名化证明。本地规划器只能要求抑制或继续审核，不能批准披露。

## 2. 需要什么数据流与授权契约？

明确用途、双方、批准字段/粒度、身份/连接键保管、地区、输出接收方、保留与撤权责任。共享前最小化数据，不能默认将假名 ID 称为匿名数据；示例与发布不包含真实客户标识。

绘制源 → 批准数据集/计算 → 输出 → 缓存/导出 → 保留/删除链。明确消费者能否保存、转发或与其他数据结合；不能假定撤销源访问会抹掉已经导出的结果。

跨组织共享、敏感信息或画像可能需要更深入的隐私/法务评估。本指南仅准备审核，不是正式 DPIA 或法律解释。记录决策负责人、证据、政策版本与合同限制。

## 3. 五个候选协作模式的边界是什么？

![五条协作候选路径保留用途、接收方与输出审核边界](architecture.svg)

| 候选 | 已核对模式/建议组合 | 选型边界 |
| --- | --- | --- |
| Microsoft Fabric | 跨租户 OneLake shortcut 只读共享；消费治理不自动继承提供方控制 [S1] | 仅在接收租户更广访问模型符合合同时发布整理后的数据集；不能假定等价受控 clean-room 计算。 |
| Databricks | Clean Rooms 使用批准后的 notebook 与治理资产；资料要求所有协作者具备适用 Databricks 工作区 [S2] | 全部合作方满足平台要求时的工程协作候选；本次资料为 AWS 版，不认证 Azure 地区。 |
| Snowflake | Data Clean Rooms 明确提供方、分析运行方、模板与政策；提供方版本要求与运行方不同 [S3] | 数仓中心协作候选；逐方核对 edition 与 activation/输出政策。 |
| AWS | Clean Rooms 提供可配置 analysis rules/输出限制与审计支持 [S4] | AWS 合作生态候选；另行验证允许查询、身份与结果处理。 |
| GCP 组合 | 选定数仓 + 批准查询网关/输出控制 | 明确的参考组合，不是已验证的原生 clean-room 等价物；服务与身份/输出保证需补证据。 |

这是候选短名单，不是特性认证。SVG 使用文字，不绘制替代厂商图标；箭头只表示建议流程。不宣称任何服务自动保证法律合规。

## 4. 工作台测试什么，完整 TCO 包含什么？

[工作台](workbench.zh-CN.html)记录用途审批、接收范围、撤权证据与合成最小单元政策：

```text
接收范围为整个租户 → 重设计范围
用途/撤权证据失败 → 阻止发布评审
任意证据未知 → 不完整
聚合单元人数 < 已审核最小值 → 抑制审核
其他情况 → 仍须发布审核，不是披露批准
```

示例最小值 10 可修改，不是法律门槛。工具不执行连接、不抑制实际查询输出、不防护重复/差分查询，也不执行授权。单元很大也不能覆盖未知用途或失败撤权证据。

逐候选报价计算、存储、采集、网络、BI、AI、运维；纳入合作方接入/版本费用、跨区计算、结果保存、政策审核、审计与全负担人力。迁移/验证与额外双轨采用 [R440 公式](../r440-revenue-close/selection-faq.zh-CN.md)。未知不等于零；USD 模型不计算税、汇率、贴现与增长。

## 5. 什么试点能证明共享边界可执行？

测试允许/禁止接收者、未经批准查询/notebook、行列暴露、允许输出与导出路径。验证实际租户边界与双方责任；成功发送邀请不能证明下游访问受限。

审核连接、重叠群组与重复查询的披露风险，由隐私专家选取控制，不能只靠最小单元。分别测试源撤权、运行中任务、消费 shortcut、缓存输出与导出副本，按批准合同期限验收。

声明负载与重复次数，测量查询时延、计算地区、出口流量、政策审核工作量与账单。**本轮没有云行为或隐私结果实测。**所有此类值保留 null，不虚构 SLA 或隐私风险百分比。

## 6. 如何复现并治理本轮？

在仓库根目录执行：

```powershell
node .\docs\research\r440-revenue-close\build.cjs
node .\docs\research\r444-partner-sharing\build.cjs
node --test .\docs\research\r440-revenue-close\calculator.test.cjs .\docs\research\r444-partner-sharing\release.test.cjs
git diff --check
```

生成器先验证四个独立合成状态，再封存 `report.json`；每张 900×1125 卡包含摘要。离线工作台不共享、查询、导出、读取身份或修改权限。

**来源，北京时间 2026-12-07 抓取：**[S1：Fabric external sharing](https://learn.microsoft.com/fabric/governance/external-data-sharing-overview) 全文；[S2：Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms) 要求与代码审批段；[S3：Snowflake Data Clean Rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/overview) 要求与角色段；[S4：AWS Clean Rooms](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html) 概览与控制段。

上述架构边界可信度高，GCP 组合没有服务认证。使用 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与选定厂商工具核对地区、版本、计费和合同。隐私/法务批准独立于平台选型。
