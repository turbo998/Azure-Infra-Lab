# Enterprise Data+AI scenarios and five-platform selection workshop · 2026-12-25

[中文](README.md) · [Canonical bilingual Data Lab package](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225) · [Fabric learning path](https://github.com/turbo998/microsoft-fabric-learning-plan/blob/main/deep-dives/enterprise-data-ai-20261225.en.md)

For Cloud & AI Solution Architects. Define the business outcome, separate data/control planes, then run same-metric PoCs and complete horizon quotations. Historical simulation claims are not vendor evidence. Public sources and explicitly synthetic budgets are separate; cloud performance is unmeasured.

| Study | Customer decision | Canonical guide |
| --- | --- | --- |
| Retail member analytics and questions | Reuse Power BI/OneLake, Unity Catalog or Snowflake metrics; keep online recommendation separate | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.en.md) |
| Manufacturing inventory CDC and batch/stream paths | Compare Mirroring, Debezium/Kafka, Fivetran/ADF; review inventory and reservation watermarks separately | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-inventory-cdc-medallion-selection-faq.en.md) |
| Financial metrics plus document RAG | Query and retrieve independently; align company/period/units/disclosure before synthesis | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/financial-earnings-mixed-rag-selection-faq.en.md) |
| SaaS multitenant embedded analytics | Design trusted tenant routing, data identity and capacity pools independently | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-embedded-tenant-analytics-selection-faq.en.md) |
| Insurance streaming investigation | Preserve leads, case evidence, qualified review and authoritative claims separately | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/insurance-streaming-investigation-selection-faq.en.md) |
| Enterprise support hybrid retrieval | Compare AI Search, pgvector, Databricks, Qdrant and Milvus; preserve codes and document rights | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/enterprise-support-hybrid-retrieval-selection-faq.en.md) |
| Five-platform TCO and migration horizon | Compare identical services and complete quotes, adding migration/old overlap rather than monthly cost alone | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/five-platform-tco-migration-selection-faq.en.md) |
| Healthcare commercial governance | Review minimum commercial data, exact service/feature contracts and derived output scope separately | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/healthcare-commercial-data-governance-selection-faq.en.md) |
| Gaming/SaaS cohort retention and attribution | Fix players/activity/calendar/cutoff; distinguish exactD7, rolling and causal advertising | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/gaming-cohort-retention-attribution-selection-faq.en.md) |
| Manufacturing maintenance loop | Separate asset/time/work evidence, PIT/online model versions and current component eligibility | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-maintenance-business-loop-selection-faq.en.md) |
| Retail partner sharing and clean rooms | Separate reads, controlled computation, questions, disclosure and activation | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-partner-sharing-cleanrooms-selection-faq.en.md) |
| Retail peak analytical cost controls | Separate budget alerts, request blocks, invoices and transaction degradation authority | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-peak-analytics-cost-controls-selection-faq.en.md) |
| Financial release retention | History, backup, approved archives and current audiences differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/financial-report-release-retention-selection-faq.en.md) |
| Retail online recommendation features | Separate training PIT, latest/historical lookup, models and product/purpose eligibility | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-recommendation-online-features-selection-faq.en.md) |
| SaaS cross-region Data+AI recovery | Lag, PIT, tenant policies, AI apps and writer switching differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-cross-region-data-ai-recovery-selection-faq.en.md) |
| Manufacturing ERP/CRM ingestion | Mirroring/ODP/CDC/APIs, deletes/checkpoints, gold reconciliation and MAR differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-erp-crm-ingestion-selection-faq.en.md) |
| Insurance Data Agents | Semantics/ontology, current reads, tool coverage and reviewed answers differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/insurance-governed-data-agents-selection-faq.en.md) |
| Manufacturing order OTIF | Timing/fullness/joint metrics, due cohorts, batch/stream/corrections differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/manufacturing-delivery-otif-selection-faq.en.md) |
| SaaS Data+AI cost attribution | Units, trusted tenants, signed refunds, unknowns and invoice residuals differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-data-ai-cost-attribution-selection-faq.en.md) |
| Retail cross-cloud query/catalog/copies | In-place, caches/temp copies, delegation, clients and compute differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-cross-cloud-federation-selection-faq.en.md) |
| Pharma commercial documents | ERP/OCR/contracts, page coverage/scores/citations and payment/legal authority differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/pharma-commercial-document-review-selection-faq.en.md) |
| SaaS subscription metric releases | Schemas, meaning/history, current identities and Agent defaults differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-semantic-schema-release-selection-faq.en.md) |
| SaaS memory/cache privacy | Current queries, native users/threads, derived stores/shares/exports/retention differ | [Six-section FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-agent-memory-cache-privacy-selection-faq.en.md) |

## Review retail analytics in four steps

1. **Business contract:** define member keys, order grain, net sales/returns/calendar and visible stores. Separate identity management, analytical questions and online recommendations.
2. **End-to-end architecture:** sources → bronze raw data → silver orders/member mapping → gold metrics → semantic layer → read-only questions. Recommendations consume approved features through independent application serving.
3. **Candidates:** evaluate Fabric first for mature Power BI/OneLake, Genie for Unity Catalog, Cortex Analyst for Snowflake, and native paths for Google/AWS. Ontology, Chat/Agent mode and BI dataset permissions are not one capability.
4. **Acceptance and cost:** test effective users, metrics/periods, freshness, language and peak load separately. Include compute, storage, ingestion, networking, BI, AI, support, migration and overlap. Blank is not zero; incompatible billing units do not establish a performance ratio.

### Three current public contracts to explain

- Fabric Data Agent concepts says GA, while ontology and selected semantic-model configurations/templates remain Preview. Qualify maturity per feature.
- Fabric Data Agent does not directly read PDF/DOCX/TXT, and its current guide states no non-English question support. Chinese learning content is not Chinese product acceptance.
- Current Databricks docs use Genie Agents; structured Chat and configured Agent-mode document/tool paths differ. A renamed product does not prove customer deployment.

Sources and limitations are in the [canonical FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-analytics-governed-questions-selection-faq.en.md); SVG, interactive H5 and seven cards are in the [study assets](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-member-analytics-governed-questions).

## Manufacturing inventory: replication freshness is not available-to-promise

Separate daily planning, minute-scale collaboration and current reservations. ERP/WMS snapshots and CDC enter bronze; silver handles keys, units, ordering, deletes and corrections. Gold publishes an analytical indicator with both inventory/reservation versions. Authoritative OLTP handles order promises.

Preflight sources: Azure SQL with CDC enabled cannot currently use Fabric Mirroring; SQL/PostgreSQL source policies do not propagate to OneLake; Cosmos TTL differs from explicit deletes; Snowflake managed-table replication differs from Iceberg metadata paths. Debezium needs log/offset/consumer operations, Fivetran logical replication and Query-Based delete behavior differ, and ordinary ADF pipelines differ from continuous CDC resources. The canonical FAQ cites the official contracts.

**Offline exercise:** stock120, reservations35, outbound10 and safety15 give an analytical60. Reservations45 seconds old under a synthetic30-second policy must HOLD. Unknown is not zero; negative availability is retained. This neither validates source completeness nor implements full ATP or reservations.

## Financial research: metric values and explanations are independent evidence

Gold metrics/semantic models provide amounts; filings are parsed into chunks carrying company, period, disclosure version, page and permission metadata. Review each branch's effective identity, then align company/period, GAAP, currency/unit, original/restated releases and freshness before synthesis. Clarify missing evidence rather than inventing numbers from similar text.

Fabric uses Data Agent plus independent Search/Foundry IQ; Genie volume analysis requires Agent mode and READ VOLUME; Cortex Agents' Analyst and Search tools have different contexts. Search uses owner's rights, not automatic caller source-RLS filtering. Google/AWS structured/document interfaces and regions also differ. Official contracts are in the canonical FAQ.

**Review exercise:** do not present a restated Q3 metric and original-filing explanation as one certain answer. Citation existence and SQL success do not resolve disclosure differences. Research does not authorize investments, trades, postings or public disclosure.

## SaaS embedding: separate routing, data identity and capacity

The trusted application backend maps authenticated membership to customers/resources and obtains scoped native identities/tokens. Shared RLS/OLS models, dedicated customer workspaces/models and pooled/dedicated compute are different decisions. Client tenant values and dedicated capacity are not data authorization.

Power BI new designs can evaluate dedicated customer principals; profiles remain optional but are not independent Entra/Fabric REST identities. Databricks publisher/shared and individual data permissions differ, and external embedding lacks Ask Genie. Snowflake owner's rights, Looker signed permissions and AWS backend session tags need separate native acceptance.

**Review exercise:** change customer identities, client filters, caches, exports/subscriptions and offboarding; inspect effective resource scope. Measure per-tenant peaks/P95 and interference. User totals or average tenant P95 are insufficient.

## Insurance investigation: anomalies are not fraud, triggers are not payments

Claims/payment events produce versioned leads after raw retention and key/time/currency normalization. The case application links documents for qualified review; authorized commands execute in the claims system. Quality warn/drop/fail, anomalies and proven fraud differ.

Fabric Activator triggers asynchronously without waiting for completion. Operations Agent documents5-minute rule queries and creator-delegated actions, not synchronous payments. Dataflow/Flink processing/state safeguards do not automatically give external notifications/payments exactly-once effects.

**Review exercise:** duplicates, corrections, late documents, rule upgrades and model outages must preserve event/case IDs, quarantine, notification idempotency, approval versions and receipts. Measure event → lead, lead → review and approval → execution separately; do not invent detection rates or savings.

## Support retrieval: product codes, versions and rights precede engines

Authoritative manuals provide product/version/ACL metadata; parse stable parent/chunk citations. Keywords retain exact SKU/error codes and vectors add semantics, with fusion/reranking inside allowed scope. Indexes are derived copies; update/move/revocation/deletion/cache paths need separate acceptance.

AI Search supports qualified native permissions or trusted app filters; pgvector needs actual Postgres-role/RLS/owner review. Databricks native sync does not prove source row-policy propagation. Qdrant/Milvus keys and collection RBAC are not document ACLs. The official Azure AI Search SVG was extracted from Microsoft's public archive with hashes preserved; other products use named blocks, not invented icons.

**Review exercise:** wrong-version manuals, forbidden customer files, stale chunks and caches cannot be rescued by high similarity. Compare exact references/ANN/hybrid, applicable citations and full P95 on the same allowed subset. Missing measurements are not scores.

## Migration TCO: lower monthly cost can raise horizon cost

Align data/access/quality/freshness/concurrency/recovery contracts before native designs and complete meter quotes. CUs/DBUs/credits/slots/RPUs are not equivalent compute. Fabric F0/on-demand preview retains separate usage/storage bills and rolling spend checks that are not hard caps.

**Synthetic exercise:** old20000/month, new16000,42000 migration and3 months old overlap. Transition102000, monthly difference4000, simple payback25.5 months;18-month old360000 versus migrated390000,30000 higher. Teaching arithmetic, not vendor savings.

The current public BigQuery Iowa query rate has separate synthetic-usage scope; other contract quotes remain unknown. Documentation examples, starting headlines and null effective_cost cannot fill a cheapest-platform ranking.

## Healthcare commerce: scope purpose, not clinical decisions

Focus on procurement/inventory, operating aggregates and pharma-channel contracts. Classify actual fields/personal linkages; operations labels, pseudonymous IDs and aggregates do not alone prove anonymity. Separate restricted source layers from approved gold/semantics and inventory prompts, results, logs, exports and caches.

US HIPAA requires role/BAA/service-feature-region/customer-control review, not blanket app certification. Databricks AWS guidance does not imply other-cloud parity; Snowflake editions, Google covered products, AWS eligibility/GA exclusions and Microsoft in-scope services differ. Other jurisdictions require separate legal advice.

**Review exercise:** use synthetic commercial data for regional/procurement/group identities, denied columns, granular outputs, logs/exports/revocation. Customers approve real-data scope before controlled PoCs. This study contains no patients/PHI, clinical decisions or legal certification.

## Gaming/SaaS: two retention definitions on one cohort

Synthetic playersp1–p4 havep1 activeD7, p2 D8, p3 D9, p4 never. ExactD7 is1/4=25%;D7 through observedD10 is3/4=75%. Duplicate events/outside players do not enlarge the numerator. This is definition, not improvement, vendor performance or ad lift.

Bronze/silver handles IDs, approved identities and late corrections; gold fixes cohort/activity/calendar/method/cutoff versions. Immature/empty/incomplete cohorts HOLD. Exact/approx scalars and mergeable states differ; daily counts are not additive cohorts. Attribution/consent/causal experiments are separate.

**Offline exercise:** switch exact-day, rolling, immature, empty and incomplete declarations. Counts/rates/null reflect supplied scope only, not real identity/timezone/source completeness or marketing authority.

## Manufacturing maintenance: candidates, work orders and field control differ

Normalize assets/time/status from events and work orders, version labels/features, and review rule/model leads. Authorized CMMS/EAM records work/outcomes and feeds labels back. Field-safety/control systems remain separate; analytics has no equipment authority.

**Lifecycle check:** Fabric Detector creation stopped;after2027-01-01 events stop and items are removed, without deleting Eventhouse data/KQL functions. Lookout for Equipment support ended and Model Monitor excludes new customers. Old integration descriptions cannot override these notices.

**Review exercise:** qualify PIT training, Delta Time Travel, online latest and historical lookup separately. Future repairs must not enter label-time features. Missing labels, untested models or unknown receipts cannot become failure probabilities/RUL/downtime benefits.

## Retail partners: less copying does not remove disclosure ownership

Decide whether partners may directly read approved products. Restricted joint analysis needs template/join/output controls, not a share renamed clean room. Language UX does not enlarge permitted disclosure.

Fabric provider/consumer policies and delegated/user identities differ. Snowflake same-region direct shares differ from replicas. Databricks native/open/standard/Genie models and AWS aggregation/list/custom outputs differ. Prompt limits constrain frequency;disabled downloads do not prevent reading/copying.

**Review exercise:** partner roles, unapproved templates, granular outputs, updates/Agent sync, revocation and exports need scoped checks. Matching/pseudonyms/cohort thresholds do not certify anonymity;CRM/ad activation requires separate approval.

## Peak costs: protect transactions, then qualify analytical controls

Azure budgets do not stop consumption;Databricks All/Gateway scopes differ;Snowflake monitors exclude serverless/AI. BigQuery bytes and AWS RPU hours are not whole-invoice caps.

**Offline exercise:** thirty independently minimum-billed twenty-second resumes yield0.5 Standard XS or18 Interactive XS Platform credits. Not thirty queries, equivalent performance or customer dollars. Review cache/fallback and consumed smoothing separately.

Isolate checkout/reservations;freeze priority, freshness, warm/cold, rejection/recovery, and approve degradation separately.

## Financial review: preserve approved releases, not just timestamps

Period/cutoff, source versions/completeness, SQL/schema/metrics/models and approvals/corrections differ. Fabric UTC history does not prove close;Databricks log30/data7 differ;Snowflake editions/object types differ.

BigQuery snapshot metadata/expiry can change;Redshift24-hour recovery is not long reporting retention/exact close.WORM protects writes/deletes, not current reads or application certification.

**Exercise:** separate old explanations, latest questions, corrections and restore drills.HOLD unknown versions/approvals.Twelve months is a sample customer requirement, not law.

## Recommendations: features are not saleability/order authority

Hourly/daily candidates may suffice.Real-time paths separate offline/PIT, online sync/lookup, models, current stock/purpose, and RAG explanations.

Databricks latest/exact history differ;Snowflake GA Postgres differs from hybrid defaults/region/continuous cost;AzureMLRedis migration needs qualification.AWS delayedTTL is not immediate revocation;FeastFeatureService objects do not deploy endpoints.

**Review:** missing/stale features, stock/purpose, HA/CMK/regions/store changes.Do not zero-fill/order automatically or treat productP50 as full P95.

## SaaS DR: replicas do not restore tenants/AI applications

OneLakeasync files aren't guaranteedPIT;home/items/BI differ.Databricks managed DR is gated with RLS/masks/ABACPrivate Preview and AI/secrets exclusions.Keep tenant protections.

Snowflake groups/privileges, BigQueryEnterprise Pluspairedslots/data and AWSbackup copy+restore differ.Quota isn'tcapacity;writer/routing/failback need approval.

**Declaration exercise:** target15 minutes is synthetic;lag3 with missing metadata/policy/routing/fencing HOLDs.Unknown isn't zero, RTO=null, no failover authority.

## Manufacturing orders: define business grain before connectors

Orders/lines/delivery/invoices/payments and cutoffs differ. Green ingestion does not establish reconciliation or inherited RLS; do not disable existing CDC for mirrors.

Datasphere differs from ODP; checkpoints/renames/debug/SaaS deletes need review. Scoped monthly MAR differs from rows/updates. Current AWS zero-ETL includes selected apps and databases.

**Exercise:** initial/replay/delete/schema/reduced access/history exhaustion/gold completeness. Separate order/payment authority; no unknown-zero or free-total assumptions.

## Insurance questions: separate semantics, access and full answers

Fabric GA does not include every companion/language/file capability. Read/config Write, regions, chat limits and optional ontology graph differ.

Genie benchmarks are not context;Chat/Agent/files/Inspect differ. Cortex accept/discovery/late failures do not prove every source queried. BigQuery selected scope and AWS dataset RLS need regressions.

**Exercise:** periods/denominators/current regions, missing sources, templates/default versions. No partial/general-knowledge amounts;filing/individual decisions require review. No native model evaluation conducted.

## OTIF: joint outcomes in the same cohort, not on-time alone

Five synthetic orders have four on-time, four full, three both:60% OTIF versus80% timing. Unknown rows do not shrink denominators;empty/immature/incomplete HOLD. No real shipments/quantities/contracts verified.

Separate closed batch gold and provisional streams. Historical/static joins, target lag/boundaries and watermarks do not establish completeness;changed rules need corrections/recompute.

**Exercise:** due/grain/dates, splits/quantities/cancellations, late data/versions. Read-only BI/Agents;separate penalties/claims review.

## SaaS allocation: tags aren't identity and residual isn't idle

Synthetic USD 100 has45assigned/55unclassified,15known-unmapped/oneunpriced;keeprefund-5 andtenant-a25. Unknown prices aren't free or customer invoices.

CU, Usage/Cost Beta, querycredits, bytes/slots andRPUs differ. Reconcile add-ons/corrections/parents/transactions/visibility.

**Exercise:** trusted server mapping, exclusive/shared/unknown pools, price periods/disputes. Review showback before separately authorized billing.

## Cross-cloud retail: fewer copies are not zero egress or automatic access

Use query federation for ad-hoc, then qualify catalog/object reads or gold copies. Databricks remote/local/fallback, OneLake caches/owner delegation and Google temporary/cached data differ.

Managed/external Iceberg protection and exact Horizon/client routes differ. Athena new Glue versus custom/other Lambda paths must be scoped.

**Review:** actual routes, OLTP pressure, current user/owner, caches/revocation, schema/fallback/regions. Catalog creation/SELECT success is not production interoperability.

## Pharma documents: extraction is not payment/compliance

Keep commercial no-PHI purpose/minimum current audiences. ERP, OCR, contracts and human conclusions differ;commercial data still can contain sensitive information.

Qualify versions/pages/regions/scores/errors across parsers. Preserve protection, no unprotected substitute copies.

**Review:** missing pages/versions/currency/ERP conflicts/access/partial errors. U.S.HIPAA/BAA/redaction/citations do not certify applications;separate payment/legal review.

## SaaS releases: compatible fields are not compatible meaning

Separate nullable additions and subscription/period/refund definitions. Retain old/new gold/contracts;NULL isn't zero. Canary canonical queries/current tenants.

Fabric metadata/data/roles/binding differ;Databricks schema changes stop streams/history isn't rerun;Snowflake onlyVERSION$1 unversioned traffic can use LIVE. Config snapshots don't freeze data/RLS.

**Review:** defaults/aliases, gateway/roles/history/cache/exports/backfill, single writer and separate rollback approval. No zero-downtime claim.

## SaaS memory: source RLS does not certify every old answer/cache/export

Use trusted server tenant/user/thread mappings, current-access rechecks and invalidation. Native user ownership doesn't isolate tenants sharing a principal.

Fabric/PBI caches, Genie managers/shares/PDF, Cortex summaries/retention, BQ no-log answers andQuick incognito/device/own logs differ.

**Review:** roles, caches/revocation, branches/summaries, log readers, exports/offboarding. NIST is engineering guidance, not law/anonymity;keep source protections.

## Retail membership: purpose, access, logical deletion and copies differ

[Canonical FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-member-revocation-lifecycle-selection-faq.en.md) · [SVG/H5/cards](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-member-revocation-lifecycle).

Verify request identity/purpose/current activation and reads;inventory raw/gold/features/index/chat/cache/export/backups.One opt-out doesn't define all-order deletion.

Cosmos explicit/TTL andSearch initial-policy/key/one-to-many differ.Logical drops/absent results aren't complete erasure ofhistory/Fail-safe/protected versions.

**Review:** approved scope, receipts, residuals/restoration andHOLD.Keep holds/locks andqualified privacy/legal review, no automaticdeletes/anonymity/deadline certification.

## Global SaaS: planned regions are not whole-tenant moves or DR

[Canonical FAQ](https://github.com/turbo998/data-lab/blob/main/docs/saas-planned-region-migration-selection-faq.en.md) · [SVG/H5/cards and synthetic migration](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/saas-planned-region-migration).

Freeze approved region/data/metadata/AI/log/copy/identity scope.Fabric home/nonPBI/largeformat/Agent regions andregionalUC/accounts/datasets/buckets neednative qualification, not one-parameter residency.

**Synthetic exercise:** old18000, new14000, migration24000, two oldoverlapmonths:transition60000, payback15 months;12-month228000 versus216000,12000 higher.Not vendor benefits.

**Review:** separate copy/current tenant/canonical/AI/consumer tests andwriter/routes/rollback.Oldcopies/holds needreceipts/HOLD;no bypass, automaticmoves, promotion/legal/zero-downtime claims.

## Financial streams: candidates, recovery and payment authority differ

[Canonical FAQ](https://github.com/turbo998/data-lab/blob/main/docs/financial-stream-fraud-review-selection-faq.en.md) · [SVG/H5/cards](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/financial-stream-fraud-review).

Separate online payments andpost-event review, currentrights/IDs/time/updates, case receipts/outcomes/labels/PIT andreadonlyAI.Dashboards/LLMs aren'tpayment SLAs.

DirectRTisn'tDelta/foreachBatch;DT60s isbest-efforttarget, notclock;CQhas somestateful;Flink statecheckpoints aren'tallbusinessonce.

**Review:** duplicate/late/reversal/replay/current tenant/case authority.No measuredP95/FPR/recall, real financial data/actions orvendorfraud scores.

## Retail masters: catalogs, business meaning and SKU authority differ

[Canonical FAQ](https://github.com/turbo998/data-lab/blob/main/docs/retail-product-master-catalog-selection-faq.en.md) · [SVG/H5/cards](https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261225/retail-product-master-catalog).

Identify ERP/MDM andattribute owners;retain keys/provenance/packs/units/channels/validity.Reviewed crosswalks feedgold/current reads.Catalogs/semantics/scores do not authorize merges/prices/orders.

Qualify domains/access, UC/Pages, Horizon context, Knowledge Catalog, Glue andER normalization/rules/ML/providers.These are not fiveequivalentMDM products.

**Review:** same names/different packs, reused keys/conflicts/late/HOLD, current roles/canonicals/caches/authority.No realproducts/PII/masterwrites ormeasuredprecision/P95.

## Solution review checklist

- [ ] Agree one metric/order/member/calendar contract
- [ ] Separate data flow from identity, policies, versions, audit and budgets
- [ ] Give read-only questions no CRM-merge, marketing or order-write authority
- [ ] Test the same questions under three effective roles and denied access
- [ ] Qualify GA/Preview, region and language per actual entry point
- [ ] Obtain cloud latency, throughput and horizon quotations from the customer PoC

This repository curates the workshop without copying Data Lab code. No internal slides, customer data or credentials are published. AI-assisted public-source synthesis.
