# 企业 Data+AI 场景与五平台选型工作坊 · 2026-12-25

[English](README.en.md) · [Data Lab 双语主包](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225) · [Fabric 学习路径](https://github.com/turbo998/microsoft-fabric-learning-plan/blob/main/deep-dives/enterprise-data-ai-20261225.md)

面向 Cloud & AI Solution Architect。每个专题先定义业务结果，再画数据/控制平面，最后做同口径 PoC 和完整周期报价；不从旧版模拟指标推断厂商能力。公开来源与明确合成预算分开，云端性能未实测。

| 专题 | 客户决策 | 主包 |
| --- | --- | --- |
| 零售会员分析与问数 | 复用 Power BI/OneLake、Unity Catalog 或 Snowflake 指标；推荐服务独立 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.md) |
| 制造库存 CDC 与批流选型 | 比较 Mirroring、Debezium/Kafka、Fivetran/ADF；库存与预留双水位独立 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-inventory-cdc-medallion-selection-faq.md) |
| 金融财报指标与文档混合 RAG | 指标查询和文档检索分别取证，组合前对齐公司/期间/单位/披露版本 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/financial-earnings-mixed-rag-selection-faq.md) |
| SaaS 多租户嵌入式分析 | 可信客户路由、数据读取身份和容量池隔离分别设计 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-embedded-tenant-analytics-selection-faq.md) |
| 保险理赔流式调查 | 异常线索、案件证据、人工复核与权威赔付流程分别保存 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/insurance-streaming-investigation-selection-faq.md) |
| 企业客服混合检索 | 比较 AI Search、pgvector、Databricks、Qdrant、Milvus；保留产品编码和源文档权限 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-support-hybrid-retrieval-selection-faq.md) |
| 五平台 TCO 与迁移期限 | 同服务合同对比完整报价，纳入迁移与旧平台重叠，不只看月费 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/five-platform-tco-migration-selection-faq.md) |
| 医疗与医药商业分析治理 | 最小必要商业数据、具体服务/feature 合同与派生输出范围分别评审 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/healthcare-commercial-data-governance-selection-faq.md) |
| 游戏/SaaS cohort 留存与归因 | 固定玩家/active/日历/观察截止，区分精确 D7、滚动留存和广告因果 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/gaming-cohort-retention-attribution-selection-faq.md) |
| 制造维护业务闭环 | 资产/时间/工单证据、PIT/online 模型版本和当前组件资格独立 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-maintenance-business-loop-selection-faq.md) |
| 零售伙伴 sharing 与 clean rooms | 区分原始读取、受控计算、问数、结果披露和 activation | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-partner-sharing-cleanrooms-selection-faq.md) |
| 零售大促分析成本控制 | 预算告警、请求阻断、账单与交易降级权不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-peak-analytics-cost-controls-selection-faq.md) |
| 金融报表 release 与保留 | 历史查询、恢复备份、获准归档和当前受众不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/financial-report-release-retention-selection-faq.md) |
| 零售实时推荐 online features | 训练PIT、latest/historical lookup、模型与商品/用途资格分开 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-recommendation-online-features-selection-faq.md) |
| 多租户SaaS跨区Data+AI恢复 | 副本lag、PIT、tenant策略、AI应用与writer切换独立 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-cross-region-data-ai-recovery-selection-faq.md) |
| 制造ERP/CRM订单采集 | Mirroring/ODP/CDC/API、删除/checkpoint、gold对账与MAR不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-erp-crm-ingestion-selection-faq.md) |
| 保险经营Data Agent | 语义/ontology、当前read、toolcoverage与受审答案不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/insurance-governed-data-agents-selection-faq.md) |
| 制造订单OTIF | 准时/足量/joint指标、duecohort、批流与更正不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-delivery-otif-selection-faq.md) |
| SaaS Data+AI成本归属 | Usage/unit、可信tenant、signed退款、unknown与invoice残差不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-data-ai-cost-attribution-selection-faq.md) |
| 零售多云query/catalog/副本 | 就地、cache/tempcopy、delegatedowner、client与真实compute不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-cross-cloud-federation-selection-faq.md) |
| 医药商业单据复核 | ERP/OCR/合同、pagecoverage/score/citation与付款/法务权不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/pharma-commercial-document-review-selection-faq.md) |
| SaaS订阅指标版本上线 | Schema/含义/历史、currentidentity与Agent默认版本不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-semantic-schema-release-selection-faq.md) |
| SaaS会话/cache隐私 | Currentquery、nativeuser/thread、派生store/share/export/retention不同 | [六段式 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-agent-memory-cache-privacy-selection-faq.md) |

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

## 制造库存：不要把复制新鲜度当可承诺库存

业务先区分日计划、分钟级协同看板和当前订单预留。ERP/WMS 经快照+CDC 进入铜层，银层处理业务键、单位、乱序、删除和更正；金层结合库存与预留版本，发布分析指示量。订单承诺仍走权威 OLTP 事务服务。

选型先核源合同：Azure SQL 已启用 CDC 时当前不能再用 Fabric Mirroring；Azure SQL/PostgreSQL 源权限不自动传播 OneLake；Cosmos TTL 与显式删除不同；Snowflake managed-table 复制和 Iceberg metadata 路径不同。Debezium 需要日志/offset/消费者运维，Fivetran 的 logical replication 与 Query-Based 删除行为不同，ADF pipeline 与连续 CDC 资源不同。详见主 FAQ 的官方来源。

**离线练习**：库存 120、预留 35、待出 10、安全库存 15 得到分析指示量 60；预留 45 秒旧，在合成 30 秒政策下必须 HOLD。预留未知不补零；负可用量不截断。这个核对不证明真实源到齐，也不实现完整 ATP 或预留命令。

## 金融投研：指标查询与文档解释独立取证

结构化指标金层/语义模型提供精确金额；财报文档解析成带公司、报告期、披露版本、页码和权限的块。两分支各自核有效身份，在答案合成前对齐公司/期间、GAAP、币种/单位、原始/重述版本与水位；缺证据就澄清，不从相似段落填数字。

Fabric 需要 Data Agent + 独立 Search/Foundry IQ；Genie volume 文件分析需 Agent mode 和 READ VOLUME；Cortex Agents 的 Analyst 与 Search 是不同工具，Search 使用 owner's rights，不能推定读者源表 RLS 自动约束检索。Google/AWS 的结构化与文档接口/地区也分别评审。详细官方合同见主 FAQ。

**评审练习**：Q3 指标为重述版、文档引用为原始版时，不发布混合“确定答案”；即使引用存在或 SQL 成功，仍需显式披露版本差异。研究答案不授权投资交易、财务过账或公开披露。

## SaaS 嵌入：客户路由、数据身份与容量分层

应用后端根据已认证成员关系确定客户和资源，再取得受限原生身份/token。共享模型 RLS/OLS、客户专有 workspace/model 与共享/专用资源池是不同决定；不能信任浏览器 tenant 参数或把专用容量当数据授权。

Power BI 新设计可评估 dedicated customer principals，profiles 仍可选但不是独立 Entra/Fabric REST 身份。Databricks publisher/shared 与 individual data permissions 不同，外部嵌入无 Ask Genie。Snowflake owner's rights、Looker signed permissions 和 AWS backend session tags 都须按各自合同验收；成功显示报表不证明租户隔离。

**评审练习**：更换客户身份、修改前端过滤、命中旧缓存、导出/订阅和租户退出，逐项检查当前有效资源范围。按每租户峰值与 P95 测资源干扰；用户总数和平均 P95 不能替代逐租户验收。

## 保险调查：异常不等于欺诈，触发不等于赔付

理赔/付款事件经原始档案和键/时间/金额规范化产生版本化线索；案件应用关联材料交人工复核，最终受控命令在权威理赔系统执行。数据质量 warn/drop/fail、流式异常和欺诈事实不是同一件事。

Fabric Activator 异步触发，不等待动作完成；Operations Agent 文档规则查询为每 5 分钟，动作使用 creator 委托权限，不能当赔付同步路径。Dataflow/Flink 的处理与状态保障也不自动保证外部通知或付款 exactly-once。

**评审练习**：重复事件、更正、迟到材料、规则升级与模型不可用时，检查案件/事件键、隔离证据、通知幂等、人工批准版本和业务回执。分别测事件→线索、线索→审阅、批准→执行；不编造检测率或客户收益。

## 客服检索：型号、版本与文档权利先于向量库

权威手册提供产品/版本/ACL，解析成稳定 parent/chunk 和可读引用；关键词保留 SKU/错误码精确词，向量补语义，在获准范围内融合/重排。索引是派生副本，更新、移动、撤权、删除和缓存分别验收。

Azure AI Search 可评估受支持 native 权限或可信应用过滤；pgvector 要核实际 Postgres role/RLS/owner；Databricks 原生索引同步不证明源行级政策已透传；Qdrant/Milvus 的 key/collection RBAC 也不等于文档 ACL。官方 Azure AI Search SVG 已从 Microsoft 公开图标包提取并保留哈希，其他组件用名称方框，不伪造图标。

**评审练习**：同错误码不同版本手册、无权客户文档、撤权后旧 chunks 和缓存，均不可因相似度高而扩大范围。用同一获准子集评估 exact 参考、ANN/hybrid、引用适用性和完整 P95；未实测不填写成绩。

## 迁移 TCO：月费下降不表示周期成本下降

统一业务数据、权限、质量、新鲜度、并发与恢复合同，再看五平台原生设计和完整 meter 报价。CU/DBU/credit/slot/RPU 不是等价算力；Fabric F0/on-demand preview 仍有独立 usage/storage 账单和非硬 cap 的滚动 spend checks。

**合成练习**：旧平台每月 20000、新平台 16000、迁移 42000、旧平台重叠 3 月。过渡 102000、月差 4000、简单回本 25.5 月；18 月旧路径 360000、迁移路径 390000，多 30000。只为教学算术，不代表厂商节省。

BigQuery Iowa 当前公开查询单价与合成用量另标范围；其他平台合同价保持未知。不能用文档示例价、starting headline 或 null effective_cost 填齐“最低成本榜”。

## 医疗商业分析：先定用途与范围，不做临床判断

聚焦医院采购/库存、服务运营汇总和医药渠道合同。按真实字段与个人关联分类；“运营数据”、匿名 ID 或汇总不能单独证明无个人风险或已匿名化。受限铜银层与获准金层/语义模型分离，prompt、tool results、日志、导出和缓存也要登记。

美国 HIPAA 场景按角色、BAA、具体服务/feature/地区和客户配置评审；BAA 不是整套应用合规证书。Databricks AWS 文档不能外推其他云，Snowflake edition、Google covered products、AWS eligible/GA 排除与 Microsoft in-scope services分别核；其他司法辖区另由法务确认。

**评审练习**：只用 synthetic 商业数据验证区域/采购/集团身份、受限列、细分输出、日志、导出和撤权。真实数据由客户隐私/法务批准后进入受控 PoC；本研究无患者/PHI、无临床决策或法律认证。

## 游戏/SaaS：同一 cohort 的两个留存定义

合成 cohort 为 p1–p4；p1 在 D7 活跃，p2 在 D8，p3 在 D9，p4 未活跃。精确 D7 为 1/4=25%，D7 到观察截止 D10 为 3/4=75%。重复 event 与 cohort 外玩家不增加分子；这不是产品改善、厂商成绩或广告效果。

铜银层处理 event ID、获准玩家映射与迟到更正；金层固定 cohort/active/日历/方法/截止版本。未到目标日、空分母、完整性未知保持 HOLD。Exact/approx distinct 和可合并 state 不同，不把每日标量相加；归因/同意/因果实验另审核。

**离线练习**：在主 H5 切换 exact-day、rolling、immature、empty 和 incomplete，观察分子/分母与 null；它只核输入声明，不验证真实身份、时区或来源完整性，也不授权触达。

## 制造维护：候选、工单与现场控制分开

业务事件与工单档案规范资产/时间/状态，获准标签与特征记录版本；模型/规则产生维护候选，由负责人审核，权威 CMMS/EAM 记录工单/结果并反馈标签。现场安全/控制系统独立，分析不持有设备控制权。

**生命周期复核**：Fabric Anomaly Detector item 已停止新建，官方说明 2027-01-01 后停止事件并删除 items，Eventhouse 数据/KQL 函数不因此消失。Lookout for Equipment 已结束支持，Model Monitor 新客户不开放。旧概览中的集成描述不能覆盖这些通知。

**评审练习**：PIT 训练、Delta Time Travel、online latest 与历史 lookup 分别核；未来维修结果不能进入标签时点的训练特征。缺标签、模型未测或工单回执未知，不填写故障概率、RUL 或停机收益。

## 零售伙伴协同：少复制不等于少披露责任

先决定伙伴可否直接读获准数据产品；仅允许指定联合计算时，评估 template/join/output 控制，而不是只把 share 改名 clean room。自然语言问数是体验层，不改变允许披露范围。

Fabric provider/consumer 政策不同，OneLake user/delegated identity 模式也不同；Snowflake同区 direct share 与跨区 replica 不同；Databricks native/open/standard/Genie 模型不同；AWS aggregation/list/custom 允许不同输出。Genie prompt limit 限频率，禁下载不防阅读/复制。

**评审练习**：更换伙伴/角色、未批准 template、输出细粒度、源更新/Agent sync、撤销与已导出结果，检查真实范围。匹配/匿名 ID/最低群组不认证匿名化，CRM/广告 activation 独立批准。

## 大促成本：先保交易，再按真实原生范围管理分析

Azure预算不停止消费；Databricks All预算与Unity Gateway阻断不同；Snowflake monitor不覆盖serverless/AI。BigQuery query bytes与AWS RPU-hour也不是整张云账单cap。

**离线练习**：30次确实独立且各触发最低费的20秒唤醒，Standard XS得0.5、Interactive XS得18 Platform credits。不是30次查询、等价性能或客户美元账单。恢复cache、fallback费用与已消费容量余量另核。

结账/库存预留与分析预算路径隔离；冻结优先级、时效、warm/cold、拒绝与恢复条件，容量暂停和降级单独批准。

## 金融复核：保存获准release，而非只保存一个timestamp

业务期间/截止、逐源版本/完整性、SQL/schema/指标/模型与审批/更正链独立。Fabricstatement-wide UTC历史查询不证明源已关账；Databricks默认log30/data7不是同一窗口；Snowflakeedition/object类型不同。

BigQuerysnapshot内容只读但metadata/expiry可变；Redshiftrecovery24小时不等于长期报表或精确关账。WORM防write/delete，不替代当前read范围或完整应用合规。

**练习**：将旧版解释、最新版问数、提议更正与恢复演练分开，显式HOLD未知版本/审批。12个月只是本篇示例客户需求，不是法规。

## 零售推荐：features不是可售或下单授权

日/小时批量候选够用时不必先买online store。实时路线分offline/PIT、online sync/lookup、model、当前SKU/库存/用途检查；RAG解释不证明资格。

Databrickslatest与historical exact-string lookup不同；SnowflakeGA Postgresonline与默认hybridtable、region/continuouscost不同；AzureMLRedis迁移需兼容验收。AWS TTL后台数日删除不等于立即撤权；FeastFeatureService对象不部署endpoint。

**评审练习**：缺特征、stale、无库存、未知用途、HA/CMK/region与更换store，不补零、不自动下单，不用产品P50代整条推荐P95。

## SaaS灾备：有副本，不等于tenant与AI应用已恢复

FabricOneLake异步filecopy不保证PIT，home/item/BI恢复不同；DatabricksmanagedDR有gated/Tier与RLS/mask/ABACPrivatePreview及model/index/secrets缺项。不能撤掉tenant保护求green。

SnowflakeReplication与Failovergroup权限/对象不同；BigQueryEnterprisePluspairedbackfill/slots与AWSsnapshotcopy+restore不同。Secondaryquota不保证capacity，routing/旧writer/failback独立批准。

**离线声明练习**：15min教学目标，lag3但metadata/policy/routing/fencing缺失仍HOLD；unknown不补0，RTO=null，所有情形不授权failover。

## 制造订单：选连接器之前，先确定业务粒度

订单/明细/交付/发票/回款和source截至时间不同。采集green不证明gold对账齐全，sourceRLS也不自动到目标；禁止为mirror直接关既有CDC。

SAPDatasphere镜像与ODP不同，ADFcheckpoint/rename/debug与SaaSdelete另核。FivetranMAR按scope内月distinctkey，不等总rows/updates。AWS现行zeroETL有selectedapps与DB，不能再写“仅DB”。

**练习**：initial/replay/delete/schema/权限缩小、sourcehistory耗尽和gold完整性；订单/付款写回独立批准，不补零、不假定全部费用免费。

## 保险问数：语义、权限与完整答案分开

FabricDataAgentGA不等于Ontology/config/templatesGA或中文/PDF支持；Read/configWrite、same-region与25行列返回范围分别核。Ontologyinstancegraph可选，旧experience退役需迁移。

Geniebenchmark不当knowledgecontext，Chat/Agent/file/Inspect不同；Cortexdefaultaccept、discovery省略与latefailures不能当全source已查。BigQueryselectedscope与AWSdatasetRLS也需actual回归。

**练习**：期间/分母/当前区域权限、缺source、template参数与默认Agentversion；不从partial/generalLLM猜经营金额，报送/个体决定独立人审。本研究没有native模型评测。

## 交付OTIF：同一cohort的joint指标，而非准时比例

合成5订单有4准时、4足量、仅3同时满足，OTIF60%而非准时80%。未知flags不能丢行缩分母，empty/immature/incompleteHOLD；不验证真实运单/数量/合同。

闭期batchgold与实时provisionalstream分开。Databricksoldrows/staticjoins、Snowflakelag/boundary与eventtime/watermark不证明source已齐；规则/维表变化需更正/重算。

**练习**：dueperiod/grain/日期、分批/数量/取消、late与版本；BI/Agent只读获准结果，处罚/索赔独立人审。

## SaaS分账：tag不是身份，残差不是自动idle

合成USD100中45已归属、55未分类；15已知未映射、1条未定价，refund -5保留，tenant-a净25。未知price不补0，不据此开客户发票。

FabricCU、DatabricksUsage/CostBeta、Snowflakequerycredits、BigQuerybytes/slots与AWSRPUscope不同；add-on/correction/parent/txn/partialvisibility须对账。

**练习**：server可信tenant/request映射、exclusive/shared/unknown池、priceperiod与异议规则；先review/showback，再独立合同收费。

## 多云零售：少复制不是零egress或权限自动透传

Adhoc可先queryfederation，高频分析另评估catalog/objectread或gold副本。Databricksremote+localquery与catalogcompute/fallback不同；OneLakefilecache/ownerdelegation、Googletemp/cache都有region与保留责任。

Snowflakemanaged/externalIcebergstorage保护不同，HorizonIRC与其他vendorcatalog路径支持矩阵不扁平合并。Athena新Glue与旧/customLambda路径不同，不沿用全Lambda假设。

**评审练习**：实际querypath、sourceOLTP压力、currentuser/owner、cache/revoke、schema/fallback与region；catalog创建或SELECT成功不认证生产互通。

## 医药商业单据：提取字段不是付款或合规结论

限定NoPHI商业purpose与最小当前audience，ERP账、OCRfields、合同RAG及人工结论分开。商业单据仍可能有PII/银行/税/合同信息。

AzureInvoiceGA/27语言与F0两页、Databricksruntime/pageRange、SnowflakeaggregateScore/crossregioncitation/perdocerror、Googleprocessor与AWSExpenseType均需具体核。保持文档保护，不复制未保护替代品。

**评审练习**：missingpage/错版本/currency/ERP冲突、currentread/error/partial；HIPAA是U.S.范围，BAA/redaction/citation不认证整个应用，付款/费用/法务独立人审。

## SaaS指标上线：compatible字段不等于compatible业务含义

区分仅新增可空schema与订阅/期间/退款语义变化；保留old/newgold与消费者合同，NULL不补0，canonicalquery/tenant负测后canary。

Fabric复制metadata非data/全部roles，binding按stageindex；Databricks变schema可停streams/旧row不重算；Snowflake仅VERSION$1时无版本请求可用LIVE，config不冻结data/RLS。

**评审练习**：实际default/alias、gateway/roles/history/cache/export与backfill，singlewriter/promote/rollback独立批准，不承诺零停机。

## SaaS会话：queryRLS不认证全部旧答案、cache或export

Server可信tenant/user/thread映射与每次currentaccess重核独立。Nativeuser拥有thread不自动隔离共用principal的SaaStenants；旧特权结果不能直接回给新role。

Fabric/PBIcache、Geniemanager/share/PDF、Cortexcompaction/180idle/365created、BQprotectedsource no-log仍answer、Quickincognito/device/ownlogs都有不同scope。

**评审练习**：role切换、cachehit/revoke、fork/summary、日志reader/exports/offboard。NIST目标是工程planningaid，不是法律/匿名化认证，不省安全policy求logginggreen。

## 零售会员：用途、撤权、逻辑删除与副本不同

[主 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-revocation-lifecycle-selection-faq.md) · [SVG/H5/七卡](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-member-revocation-lifecycle)。

先核请求身份、purpose与当前触达/read资格，逐一登记raw/gold/features/index/chat/cache/export/backup；不把退出营销自动等同所有订单删除。

Cosmosmirror的explicitdelete与TTL不同，Search初次policy/key/one-to-many另核。逻辑drop/结果不见与history/Fail-safe/锁定versions不是全清除证据。

**评审练习**：获准scope、receipt、派生残留与恢复再出现，保留HOLD；privacy/legal review独立，不绕过hold/锁定或自动执行删除，不认证匿名化/法律期限。

## 全球SaaS：计划区域迁移不是wholetenantmove或DR

[主 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-planned-region-migration-selection-faq.md) · [SVG/H5/七卡与合成迁移预算](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/saas-planned-region-migration)。

冻结获准region/data/metadata/AI/日志/副本与身份范围；Fabrichome/nonPBI/largeformat/Agent同区、regionalUC/account/dataset/bucket按native路径核，不改一个参数认证全租户驻留。

**合成练习**：旧18000/月、新14000、一次24000、旧重叠2月，过渡60000、简单回本15月；12月迁移228000对不迁216000，多12000，不是厂商收益。

**评审练习**：copy/backfill/currenttenant/canonical/AI/consumer与singlewriter/route/rollback分开；oldcopy/retention/hold保留receipt/HOLD，不绕保护、自动迁移/切主或承诺法律/零停机。

## 金融反诈：stream候选、状态恢复与付款authority不同

[主 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/financial-stream-fraud-review-selection-faq.md) · [SVG/H5/七卡](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/financial-stream-fraud-review)。

先分付款前online与事件后复核；currentrights、ID/time/update、case幂等receipt、实际结果/labels/PIT与只读解释分开，不以dashboard/LLM代付款SLA。

DatabricksdirectRT不是原Delta/foreachBatch，SnowflakeDT60秒是best-efforttarget非clock，BQ当前CQ部分stateful，AWScheckpoint非所有外部业务一次。

**评审练习**：duplicate/late/reversal/replay/currenttenant与case/authorityreceipt；未测P95/FPR/recall保持未知，无真实金融数据/动作或厂商反诈成绩。

## 零售主数据：目录、业务meaning与SKU主档不同

[主 FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-product-master-catalog-selection-faq.md) · [SVG/H5/七卡](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-product-master-catalog)。

先找ERP/MDM与属性owner；保留sourcekeys/provenance、pack/unit/channel/有效期，受审crosswalk供gold/currentread。Catalog/语义或score不自动批准merge、定价、下单。

Fabricdomains不改access，UC/Pages与Horizoncontext、KnowledgeCatalog更名、Gluebusinesscontext及AWSER的normalization/rule/ML/provider各核，不写成五种同质MDM。

**评审练习**：同名不同pack、reusedkey、冲突/late/HOLD、currentrole/canonical/cache与sourceauthority；未测precision/P95未知，无真实商品/PII或主档操作。

## 方案评审 Checklist

- [ ] 客户确认一套指标/订单/会员/日历合同
- [ ] 数据平面与身份、政策、版本、审计和预算控制平面分开
- [ ] 只读问数不持有 CRM 合并、营销触达或订单写回权
- [ ] 同一问题集分别验证三类有效用户与拒绝答案
- [ ] GA/Preview、地区和语言按具体入口核验
- [ ] 云端延迟、吞吐和完整周期报价由客户 PoC 补齐

本仓只编排工作坊，不复制 Data Lab 实现。未发布内部课件、客户数据或凭据；AI-assisted public-source synthesis。
