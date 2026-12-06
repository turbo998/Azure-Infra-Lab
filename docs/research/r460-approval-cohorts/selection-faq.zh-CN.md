# R460 — 企业审批分析：已决请求 100% 及时可以与 60% 完成率并存

## 1. 支持哪类业务决策？

发票、工单、销售报价审批负责人需要受治理的待办视图，不是能批准交易的分析捷径。必须区分一个合格请求、每个审批人的响应事件、最终决策和云流运行。本参考比较 Microsoft Fabric、Azure Databricks、Snowflake、AWS、GCP 在权威审批工作流之上的分析路径，不替代工作流、不授予审批权、不评价个人员工。

## 2. 哪些原生语义改变架构？

Power Automate **Start and wait for an approval** 创建 Dataverse 记录与通知，并阻塞直到满足标准或动作超时。**Create an approval** 创建记录和通知但不阻塞；响应输出须经 **Wait for an approval** 收集 [S1]。创建请求不等于已有最终决策。

**Approve/Reject - Everyone must approve** 在所有人批准，或任一人拒绝时完成；**First to respond** 在任一人作出决定时完成。**Custom responses - Wait for all responses** 才要求全部响应 [S2]。不能把响应行当成已决请求，也不能认为所有审批类型都等待全部人员。Microsoft 对超过 30 天的审批给出 Dataverse/双流设计 [S3]；原流超时不能静默等同于拒绝或审批记录截止时间，必须对齐真实来源状态。

## 3. 端到端参考架构是什么？

控制面：流程负责人 → 审批类型/版本、合格群体、快照时间、目标日历、取消/超时排除、请求身份、授权、发布。数据面：SharePoint/Dynamics/来源请求 → Power Automate/Dataverse 权威审批 → 请求与响应事实 → 去重后的请求最终状态 → 授权 BI。响应事件键与请求 ID 分开，保留决策、取消和流超时血缘。

Fabric 适合评估 Microsoft 治理与 OneLake/Power BI 集成为主的路径；Databricks 适合已有工程主导事件/质量流水线；Snowflake 适合受治理 SQL 分析与共享；AWS/Redshift、GCP/BigQuery 适合企业已掌握相应摄入、IAM、运维与账单路径的环境。这是架构适配假设，不是实测排名、自动审批连接器或许可保证。逐项验证连接器、区域、权益、身份路径与批准导出。

## 4. 离线工作台实际计算什么？

申报一个快照群体，只包含合格活动请求和合格最终批准/拒绝请求；取消、撤回、超时等其他状态须负责人在汇总前独立分类/排除。`requested=R`、`decided=D`、`timely=T` 是请求数，不是审批人响应数；`0 <= T <= D <= R`。及时表示**最终批准或拒绝**符合负责人申报的目标/日历，不表示交易获批。

`pending=R-D`；完成率 `D/R`；已决及时率 `T/D`；全部请求中的及时已决占比 `T/R`。显示百分比经过舍入。R=10、D=6、T=5 时，待决=4、完成率=60%、已决及时率≈83.33%、全部请求及时已决占比=50%。T=6 时，已决 100% 及时仍只有 60% 完成。待决不自动等于迟到、拒绝或规则未达标：这里没有账龄/截止证据。分母为零返回 `null`，不编造 0% 或 100%；空白、缺失、小数、不一致计数阻止输入。

## 5. 五平台 TCO 与适用边界怎样审核？

分别申报每月计算、存储、摄入、网络、BI、AI、运维报价小计。共享合成情景为 `TCO=sum(月度)×(H+D)+M`，H=1–120 个整数月，D=0–H 个双跑月，M=一次迁移。显式零有效，缺报价阻止；金额须普通十进制分币。工作流许可、批准连接器、身份、保留、支持须归入适当分类且不重复计费。D 期间重复完整经常性小计，不是云报价、预测、成本最优或原生 SKU 对比。

群体/发布证据失败阻止审核，未知是不完整；即便零计数或零 TCO 也不绕过。其他输出仅为**负责人审核**。低成本或及时率不能授权批准、拒绝请求或修改访问权限。

## 6. 证据与就绪边界是什么？

六个封存合成样例与计数缩放检查仅复现本地算术；没有实测工作流、原生生命周期复现、云时延、吞吐、节省或模型分数。`independently_reproduced=false`。保留群体/版本和排除项；发布前对齐来源审批类型与最终状态。

- [工作台](workbench.zh-CN.html) · [七卡](cards.zh-CN.html) · [2400×1500 架构图](architecture.svg) · [封存报告](report.json)
- S1：[审批动作差异](https://learn.microsoft.com/troubleshoot/power-platform/power-automate/approvals/differences-between-flow-approval-actions)
- S2：[Everyone must approve：任一拒绝语义与类型表](https://learn.microsoft.com/power-automate/all-assigned-must-approve)
- S3：[Modern approvals：长期 Dataverse/双流设计与取消](https://learn.microsoft.com/power-automate/modern-approvals)

官方来源于 2026-12-07 搜索并全文抓取；承诺前重查原生行为和当前报价。五条候选分析路径是设计假设，不是来源认证集成。
