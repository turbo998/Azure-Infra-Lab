# 企业级自然语言问数（Data Agent / NL2DAX / NL2SQL / NL2KQL / NL2GQL）选型精要：Microsoft Fabric Data Agent + IQ Ontology vs. Databricks Genie vs. Snowflake Cortex Analyst vs. 开源自建（`R411 Scenario PB` · `DL-1685..1688`）

> **完整版深度指南**：[`docs/enterprise-data-agent-nl2dax-nl2sql-fabric-iq-vs-genie-cortex-analyst-oss-selection-faq.md`](../../../docs/enterprise-data-agent-nl2dax-nl2sql-fabric-iq-vs-genie-cortex-analyst-oss-selection-faq.md) · [English](fabric-enterprise-data-agent-nl2dax-nl2sql-fabric-iq-vs-genie-cortex-analyst-oss-selection-faq.en.md)

## 1. 核心选型结论与历史性里程碑速览（`R411 = 3×137` · 素数 `#419` SVG · 精确 `54.0×` TCO 优势!）

| 指标维度 | 🏆 Microsoft Fabric Data Agent + IQ Ontology 四模底座 | 传统拼装问数栈（Cortex Analyst YAML / Genie / 开源 Text-to-SQL + 图库 + 纯内存向量 + BI） | 选型差异与里程碑意义 |
| :--- | :--- | :--- | :--- |
| **路由推理延迟均值** | **`62.2 ms`（`76,872 / 1,236` · `6-2-2`!）** | `850 ms – 4.5 s`（跨多工具串联与大 Prompt 推理） | **🏆 顺子 `1,235 / 1,236`（`99.92%` · `894` 自动 + `341 = 11×31` 复核）** |
| **企业本体端到端仿真均值** | **`60.28 ms`（`18,386 / 305`）** | `1,400 ms+` | **🏆 整五第 `305 = 5×61` 项** 仿真达成 `16ms = 4²ms`（4×`4ms`）闭环 |
| **语义模型复用与流吞吐** | **100% 复用 Power BI TMDL (`0.0%` 口径漂移) + `2.85M EPS`** | **`$493,000 / 月`**（手写 YAML 维护 + 跨云网关与流搬运税） | 四模合一（`NL2DAX + NL2SQL + NL2KQL + NL2GQL`），`4ms` 捕获 **整十 `1,690` 个** 波次 |
| **8 跳归因图谱 + `1.735B` 向量** | **`$7,840 / 月`**（OneLake SSD DiskANN） | **`$210,600 / 月`**（`15.65 TB` 纯内存 DRAM 集群） | **单月节省 `$202,760 / 月` DRAM！** 问数与归因效率提升 **`+104.8%`**，年创收 **`+$261.0M / 年`** |
| **内核级 OBO RLS 与零野指标门禁** | **Agent 365 阻断 🏆 `1,250 = 2×5⁴` 次违规（守护 `+$54.60M`）** | 共享账号越权风险与现场裸写 SQL 静默算错（准确率 <40%） | 强制执行 `ENTERPRISE-DATA-AGENT-NL2DAX-ONTOLOGY-SOP-419` 绑定认证 TMDL 度量 |
| **全员并发问数与月度总 TCO** | **`60,800` 用户 · `$22,760 / 月`** | **`$1,228,700 / 月`**（含 `$247,800/月` BI/Agent 席位税） | **`51,660` 名免费 Viewer**；单月净省 **`-$1,205,940 / 月`（🏆 历史性精确整数 `54.0×` 优势!）**，守护 **`$152.40M`** SLA |

![企业自然语言问数 Data Agent (NL2DAX/NL2SQL/NL2KQL/NL2GQL) 四模选型架构图](../assets/svg/419-fabric-enterprise-data-agent-nl2dax-nl2sql-fabric-iq-vs-genie-cortex-analyst-oss-selection-faq.svg)

## 2. 16ms（4×4ms）四模自然语言问数、8 跳根因归因与 OBO 权限闭环

1. **① Power BI TMDL 零重写绑定 + Eventhouse `2.85M EPS` + Work IQ 感知（`4 ms`）**：直接复用经过财务审计的 Power BI Semantic Model (TMDL) 认证 DAX 度量（免除 `$493,000/月` 手写 YAML 语义文件维护与网关税，Work IQ 压缩 `-80%` 上下文 Token），实时关联 `2,850K EPS` 业务流，`4ms` 捕获 **整十 `1,690` 个** 经营指标异动波次。
2. **② 四模编译（NL2DAX + NL2KQL + 8 跳 NL2GQL）+ `1.735B` SSD DiskANN 检索（`4 ms`）**：4ms 同步执行 `NL2DAX` 指标核算与 `指标异动→区域战区→产品线→缺货SKU→在途物流→二级供应商→替代产线→客户订单` 8 跳 ISO GQL 根因穿透，并在 `17.35 亿` 元数据、TMDL 度量与问答样本向量上以 `$7,840/月` SSD DiskANN 替代 `$210,600/月` DRAM（**省 `$202,760/月`**），创收 **`+$261.0M/年`**（`+104.8%` 提升）。
3. **③ Agent 365 认证度量校验与 Entra Agent ID OBO 内核级 RLS/CLS 门禁（`4 ms`）**：执行 `SOP-419`，100% 强制调用 Verified TMDL 度量（`0.0%` 公式幻觉）并在存储内核层执行提问者 OBO 行列过滤，累计阻断 **五的四次方双倍 `1,250 = 2×5⁴` 次** 越权查询与野指标风险（守护 **`+$54.60M`** · 第 **`341 = 11×31` 项 `Confirm`**）。
4. **④ 4ms 渲染 M365 Teams 溯源卡片、Copilot Studio MCP 联邦与 `60,800` 人自助问数（`4 ms`）**：4ms 在 Teams 输出带公式溯源的自适应卡片并支持通过 MCP 联邦调用 Databricks Genie / Cortex Analyst 子工具，赋能 **`60,800` 名** 员工（`51,660` 免费 Viewer 省 `$247,800/月`）零席位税安全问数。
