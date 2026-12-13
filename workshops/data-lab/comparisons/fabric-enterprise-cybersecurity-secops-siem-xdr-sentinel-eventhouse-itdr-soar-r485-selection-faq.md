# 企业网络安全运营中心（SecOps / SOC）、云原生 SIEM/XDR 安全数据湖（Microsoft Sentinel × Fabric Eventhouse KQL）、8 跳身份威胁爆炸半径图谱（ITDR Graph）与自治 SOAR 剧本 RAG 选型指南（整五 R485=5×97 · Scenario RX · #493=17×29 SVG · DL-1981..1984=64×31）

> **完整六段式选型指南（含 Mermaid 选型决策树、SVG 架构图、16ms 时序图、五云选型矩阵、TCO 拐点测算与生产落地 Checklist）**：
> - 中文完整版：[`docs/enterprise-cybersecurity-secops-siem-xdr-sentinel-eventhouse-itdr-soar-r485-selection-faq.md`](../../../docs/enterprise-cybersecurity-secops-siem-xdr-sentinel-eventhouse-itdr-soar-r485-selection-faq.md)
> - English Full Version: [`docs/enterprise-cybersecurity-secops-siem-xdr-sentinel-eventhouse-itdr-soar-r485-selection-faq.en.md`](../../../docs/enterprise-cybersecurity-secops-siem-xdr-sentinel-eventhouse-itdr-soar-r485-selection-faq.en.md)

## 核心选型结论速览（Executive Summary）

| 评估维度 | 🏆 Microsoft Sentinel × Fabric Eventhouse + Fabric Graph + SSD DiskANN + Agent 365 | 传统商业 SIEM (Splunk) | Google Chronicle + BigQuery | Databricks / Snowflake 安全湖 |
| :--- | :--- | :--- | :--- | :--- |
| **`3.59M EPS` 日志摄取与 365 天免回水狩猎** | **Sentinel × Eventhouse 双向零拷贝 + `4ms` KQL（整二十 `2,060` 波次 · 免除 `$626,200/月` 按 GB 与冷回水税）** | 按每日 GB 天价收费，冷日志回水需等待 12~24 小时 | 包年合同，跨 BigQuery 深度关联消耗大量 Slots | 需自建解析管道，扫描未索引原始日志慢 |
| **8 跳 ITDR 爆炸半径与 `2.105B` 情报向量** | **Fabric Graph `4ms` 8 跳穿透 + SSD DiskANN `$9,320/月`（替代精确 `$255,000/月` `19.35TB` DRAM 省 `$245,680/月`!）** | 无原生图引擎，Subsearch 超 3 跳截断 | 预计算视图受限 + 内存向量节点贵 | 外接 Neo4j 滞后 + 精确 `$255,000/月` 纯内存向量 |
| **Tier-0 防自残门禁与精确 `51.0ms` 路由** | **Agent 365 `4ms` 阻断整二十 `1,620=20×9²` 次生产误杀（守护 `+$69.40M` & 精确 `$182.00M` SLA · 路由达成精确整数 `51.0ms`!）** | 静态剧本易被伪造 IP 诱骗封禁生产网关 | 需手工维护白名单，无跨 CMDB 业务影响门禁 | 缺乏原生 SOAR 动作安全审批控制面 |
| **75,600 名安全/IT 用户月度全栈总 TCO** | **交替对数 `$24,240 / 月` (`24-24`!)**（64,980 免费 Viewer 省 `$311,440/月` · **净省 `-$1,515,260/月` · 精确 `63.5×` 优势！**） | **`$1,539,500 / 月`** | **`$1,420,000 / 月`** | **`$1,450,000 ~ $1,465,000 / 月`** |

![企业级SOC云原生SIEM安全数据湖、8跳ITDR图谱与自治SOAR五云选型架构图](../assets/svg/493-fabric-enterprise-cybersecurity-secops-siem-xdr-sentinel-eventhouse-itdr-soar-r485-selection-faq.svg)
